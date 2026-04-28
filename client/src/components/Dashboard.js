import React, { useState, useEffect, useRef } from 'react';
import ChatWindow from './ChatWindow';
import Peer from 'peerjs';

function Dashboard({ user, socket, onLogout }) {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  
  // Video Mesh States
  const [remoteStreams, setRemoteStreams] = useState({});
  const myVideoRef = useRef();
  const myStreamRef = useRef(null);
  const peerInstance = useRef(null);

  // 1. SYNC ONLINE USERS
  useEffect(() => {
    if (!socket) return;
    socket.on('all-users', (userList) => {
      const others = userList.filter(u => String(u.id) !== String(user.id));
      setUsers(others);
    });
    
    // Request initial list
    socket.emit('user-online', user.id);
    
    return () => socket.off('all-users');
  }, [socket, user.id]);

  // 2. BULLETPROOF MESH NETWORK (Camera is now optional!)
  useEffect(() => {
    if (!socket || !user) return;

    // 🔥 FIX: Turn on PeerJS immediately, do NOT wait for the camera!
    const peer = new Peer(`mesh-${user.id}`);
    peerInstance.current = peer;

    // Try to get the camera, but don't break if it fails
    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then((stream) => {
        myStreamRef.current = stream;
        if (myVideoRef.current) myVideoRef.current.srcObject = stream;
      })
      .catch(err => {
        console.warn("⚠️ No camera/mic found. User will be a viewer only.", err);
      })
      .finally(() => {
        // Once camera check is done (success or fail), open the mesh
        peer.on('open', (id) => {
          console.log(`🎥 PeerJS Active! ID: ${id}`);
          socket.emit('mesh-ready', { userId: user.id, peerId: id });
          socket.emit('user-online', user.id); // Force update
        });

        // Answer incoming calls
        peer.on('call', (call) => {
          console.log("📞 Answering incoming call from:", call.peer);
          // Answer with our stream (if we have one), or undefined (if we are viewer only)
          call.answer(myStreamRef.current);
          call.on('stream', (remoteStream) => {
            const callerId = call.peer.replace('mesh-', '');
            setRemoteStreams(prev => ({ ...prev, [callerId]: remoteStream }));
          });
        });
      });

    return () => {
      if (peerInstance.current) peerInstance.current.destroy();
      if (myStreamRef.current) myStreamRef.current.getTracks().forEach(t => t.stop());
    };
  }, [socket, user]);

  // 3. AGGRESSIVE DIALER (Fixes the "Syncing" Loop)
  useEffect(() => {
    if (!socket) return;

    const dialPeer = (targetUserId, targetPeerId) => {
      if (!peerInstance.current) return;
      
      console.log(`📡 Dialing ${targetUserId}...`);
      // Add a tiny delay to ensure the other side's 'answer' listener is ready
      setTimeout(() => {
        const call = peerInstance.current.call(targetPeerId, myStreamRef.current);
        if (call) {
          call.on('stream', (remoteStream) => {
            setRemoteStreams(prev => ({ ...prev, [targetUserId]: remoteStream }));
          });
        }
      }, 500);
    };

    // When a new person says they are ready, dial them
    socket.on('mesh-new-peer', (data) => {
      if (data.userId !== user.id) {
        dialPeer(data.userId, data.peerId);
      }
    });

    return () => {
      socket.off('mesh-new-peer');
    };
  }, [socket, user.id]);

  return (
    <div style={styles.dashboardContainer}>
      {/* Sidebar */}
      <div style={styles.sidebar}>
        <div style={styles.header}>
          <h2 style={styles.logo}>🔵 ConnectPro</h2>
          <div style={styles.myLiveCard}>
            <video ref={myVideoRef} autoPlay muted playsInline style={styles.myMiniVideo} />
            <div style={{ flex: 1 }}>
              <p style={styles.myName}>{user.name} (You)</p>
              <button onClick={onLogout} style={styles.logoutBtn}>Logout</button>
            </div>
          </div>
        </div>

        <div style={styles.userList}>
          <div style={styles.lobbyTab} onClick={() => setSelectedUser(null)}>
            🏠 Global Live Lobby
          </div>
          <h3 style={styles.listTitle}>Contacts</h3>
          {users.map((u) => (
            <div key={u.id} onClick={() => setSelectedUser(u)} style={{ ...styles.userCard, backgroundColor: selectedUser?.id === u.id ? '#333' : 'transparent' }}>
              <div style={styles.avatarWrapper}>
                <img src={u.avatar} style={styles.avatar} alt="user" />
                <div style={{ ...styles.statusDot, backgroundColor: u.isOnline ? '#2ecc71' : '#888' }} />
              </div>
              <div style={styles.userInfo}>
                <p style={styles.userName}>{u.name}</p>
                <p style={styles.userStatus}>{u.isOnline ? 'Online' : 'Offline'}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      <div style={styles.mainArea}>
        {selectedUser ? (
          <ChatWindow key={selectedUser.id} currentUser={user} targetUser={selectedUser} socket={socket} />
        ) : (
          <div style={styles.liveGridContainer}>
             <h2 style={styles.gridTitle}>🌐 Global Live Lobby</h2>
             
             <div style={styles.videoGrid}>
                {users.filter(u => u.isOnline).map(u => (
                  <div key={u.id} style={styles.gridCard}>
                    {remoteStreams[u.id] ? (
                      <VideoFeed stream={remoteStreams[u.id]} name={u.name} />
                    ) : (
                      <div style={styles.placeholderCard}>
                        <div style={styles.spinner}></div>
                        <p>Syncing {u.name}...</p>
                      </div>
                    )}
                  </div>
                ))}

                {users.filter(u => u.isOnline).length === 0 && (
                  <div style={styles.emptyLobby}>
                    <p>Lobby is empty. Invite others to join the mesh!</p>
                  </div>
                )}
             </div>
          </div>
        )}
      </div>
    </div>
  );
}

function VideoFeed({ stream, name }) {
  const videoRef = useRef();
  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', background: '#000' }}>
      <video ref={videoRef} autoPlay playsInline style={styles.fullVideo} />
      <div style={styles.nameOverlay}>{name}</div>
    </div>
  );
}

const styles = {
  dashboardContainer: { display: 'flex', height: '100vh', backgroundColor: '#000', color: '#fff', fontFamily: 'Segoe UI, sans-serif' },
  sidebar: { width: '300px', background: '#121212', display: 'flex', flexDirection: 'column', borderRight: '1px solid #333' },
  header: { padding: '20px', borderBottom: '1px solid #333' },
  logo: { color: '#4a69bd', fontSize: '1.4rem', marginBottom: '15px', fontWeight: 'bold' },
  myLiveCard: { display: 'flex', gap: '10px', alignItems: 'center', background: '#1e1e1e', padding: '12px', borderRadius: '12px' },
  myMiniVideo: { width: '60px', height: '45px', borderRadius: '6px', objectFit: 'cover', background: '#333' },
  userList: { flex: 1, overflowY: 'auto', padding: '15px' },
  lobbyTab: { padding: '12px', background: '#4a69bd', borderRadius: '8px', textAlign: 'center', cursor: 'pointer', fontWeight: 'bold', marginBottom: '15px' },
  listTitle: { fontSize: '1rem', color: '#888', marginBottom: '10px' },
  userCard: { display: 'flex', alignItems: 'center', padding: '10px', cursor: 'pointer', borderRadius: '10px', marginBottom: '5px' },
  avatarWrapper: { position: 'relative', marginRight: '12px' },
  avatar: { width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' },
  statusDot: { position: 'absolute', bottom: 0, right: 0, width: '12px', height: '12px', borderRadius: '50%', border: '2px solid #121212' },
  userInfo: { flex: 1 },
  userName: { margin: 0, fontSize: '0.95rem', fontWeight: 'bold' },
  userStatus: { margin: 0, fontSize: '0.75rem', color: '#888' },
  mainArea: { flex: 1, display: 'flex', background: '#050505', overflow: 'hidden' },
  liveGridContainer: { flex: 1, padding: '30px', overflowY: 'auto' },
  gridTitle: { textAlign: 'center', marginBottom: '30px', fontSize: '1.5rem' },
  videoGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' },
  gridCard: { background: '#1a1a1a', borderRadius: '16px', overflow: 'hidden', height: '220px', border: '1px solid #333', position: 'relative' },
  fullVideo: { width: '100%', height: '100%', objectFit: 'cover' },
  nameOverlay: { position: 'absolute', bottom: '15px', left: '15px', background: 'rgba(0,0,0,0.6)', padding: '5px 12px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 'bold' },
  placeholderCard: { height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#888' },
  spinner: { width: '24px', height: '24px', border: '3px solid #333', borderTop: '3px solid #4a69bd', borderRadius: '50%', marginBottom: '10px', animation: 'spin 1s linear infinite' },
  emptyLobby: { gridColumn: '1 / -1', textAlign: 'center', color: '#666', padding: '50px', fontSize: '1.1rem' },
  logoutBtn: { background: '#e74c3c', color: 'white', border: 'none', padding: '4px 10px', borderRadius: '5px', cursor: 'pointer', fontSize: '0.7rem', marginTop: '5px' },
  myName: { margin: '0', fontSize: '0.9rem', fontWeight: 'bold' }
};

export default Dashboard;