// ChatWindow.js - Final Localhost Persistent Interaction
import React, { useState, useEffect, useRef } from 'react';

function ChatWindow({ currentUser, targetUser, socket }) {
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  // 💡 STRICT LOCALHOST API
  const BACKEND_URL = "http://localhost:5001";

  // ==========================================
  // 💬 PERSISTENT INBOX & FILE LOGIC
  // ==========================================
  
  // 1. Fetch History
  useEffect(() => {
    const fetchChatHistory = async () => {
      setMessages([]); // Instant screen clear
      try {
        const response = await fetch(`${BACKEND_URL}/api/messages/${currentUser.id}/${targetUser.id}`);
        if (response.ok) {
          const pastMessages = await response.json();
          setMessages(pastMessages); 
        }
      } catch (err) { console.error("Inbox load error:", err); }
    };
    fetchChatHistory();
  }, [currentUser.id, targetUser.id]);

  // 2. Receive Messages
  useEffect(() => {
    const handleReceiveMessage = (data) => {
      // Logic Verification: Ensure it belongs to the *open chat*
      if (
        (data.fromId === targetUser.id && data.targetUserId === currentUser.id) ||
        (data.fromId === currentUser.id && data.targetUserId === targetUser.id)
      ) {
        setMessages((prev) => [...prev, data]);
      }
    };
    socket.on('receive-message', handleReceiveMessage);
    return () => socket.off('receive-message');
  }, [socket, targetUser.id, currentUser.id]);

  // 3. File Sharing
  const handleFileSharing = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      // Fixed: uses strict localhost
      const res = await fetch(`${BACKEND_URL}/api/upload`, { method: 'POST', body: formData });
      const data = await res.json();

      const fileMessage = {
        targetUserId: targetUser.id,
        fromId: currentUser.id,
        fromName: currentUser.name,
        message: `📁 Shared a file`,
        fileUrl: data.fileUrl,
        fileName: data.fileName,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      socket.emit('private-message', fileMessage);
      setMessages((prev) => [...prev, fileMessage]);
    } catch (err) { alert("File upload failed"); }
    finally { setIsUploading(false); }
  };

  // 4. Send Message
  const sendMessage = (e) => {
    e.preventDefault();
    if (!messageInput.trim()) return;
    const messageData = {
      targetUserId: targetUser.id,
      fromId: currentUser.id,
      fromName: currentUser.name,
      message: messageInput,
      fileUrl: null,
      fileName: null,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    socket.emit('private-message', messageData);
    setMessages((prev) => [...prev, messageData]);
    setMessageInput('');
  };

  // 5. Scroll sync
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <img src={targetUser.avatar} alt="avatar" style={styles.avatar} />
          <div>
            <h3 style={styles.targetName}>{targetUser.name}</h3>
            <span style={styles.statusBadge}>{targetUser.isOnline ? '🟢 Online' : '⚫ Offline'}</span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div style={styles.messagesArea}>
        {messages.map((msg, idx) => {
          const isMe = msg.fromId === currentUser.id;
          return (
            <div key={idx} style={{ ...styles.messageWrapper, justifyContent: isMe ? 'flex-end' : 'flex-start' }}>
              <div style={{ ...styles.messageBubble, background: isMe ? '#4a69bd' : '#f1f2f6', color: isMe ? 'white' : 'black' }}>
                {msg.fileUrl ? (
                  <div style={styles.fileContainer}>
                    <p style={{margin: '0 0 5px 0'}}>📄 {msg.fileName}</p>
                    {/* FIXED: Strict Localhost URL used in download */}
                    <a href={`http://localhost:5001/uploads/${path.basename(msg.fileUrl)}`} download={msg.fileName} target="_blank" rel="noreferrer" style={{...styles.downloadLink, color: isMe ? '#fff' : '#4a69bd'}}>
                      Download File
                    </a>
                  </div>
                ) : (
                  <p style={styles.messageText}>{msg.message}</p>
                )}
                <span style={{ ...styles.timestamp, color: isMe ? '#eee' : '#888' }}>{msg.timestamp}</span>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={sendMessage} style={styles.inputArea}>
        <input type="file" ref={fileInputRef} onChange={handleFileSharing} style={{ display: 'none' }} />
        <button type="button" onClick={() => fileInputRef.current.click()} style={styles.fileBtn} disabled={isUploading}>
          {isUploading ? '⏳' : '📎'}
        </button>
        <input value={messageInput} onChange={(e) => setMessageInput(e.target.value)} placeholder="Type a message or share a file..." style={styles.textInput} />
        <button type="submit" style={styles.sendBtn}>Send</button>
      </form>
    </div>
  );
}

const styles = {
  container: { display: 'flex', flexDirection: 'column', height: '100%', background: 'white', overflow: 'hidden' },
  header: { padding: '15px 25px', background: '#ffffff', borderBottom: '1px solid #eeeeee', display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 10 },
  headerLeft: { display: 'flex', alignItems: 'center', gap: '15px' },
  avatar: { width: '45px', height: '45px', borderRadius: '50%', objectFit: 'cover' },
  targetName: { margin: 0, fontSize: '1.05rem', fontWeight: '600', color: '#000' },
  statusBadge: { fontSize: '0.75rem', color: '#888' },
  messagesArea: { flex: 1, padding: '20px', overflowY: 'auto', background: '#f4f7f6', display: 'flex', flexDirection: 'column', gap: '10px' },
  messageWrapper: { display: 'flex', marginBottom: '4px' },
  messageBubble: { padding: '12px 16px', borderRadius: '18px', maxWidth: '70%', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' },
  messageText: { margin: 0, fontSize: '0.95rem' },
  fileContainer: { display: 'flex', flexDirection: 'column' },
  downloadLink: { fontSize: '0.8rem', textDecoration: 'underline', fontWeight: 'bold' },
  timestamp: { fontSize: '0.65rem', marginTop: '6px', textAlign: 'right', display: 'block' },
  inputArea: { padding: '15px 20px', display: 'flex', gap: '12px', background: 'white', borderTop: '1px solid #eee', alignItems: 'center' },
  fileBtn: { background: '#f1f2f6', border: 'none', borderRadius: '50%', width: '42px', height: '42px', cursor: 'pointer', fontSize: '1.3rem' },
  textInput: { flex: 1, padding: '12px 20px', borderRadius: '25px', border: '1px solid #e0e0e0', outline: 'none' },
  sendBtn: { background: '#4a69bd', color: 'white', border: 'none', padding: '0 25px', borderRadius: '25px', fontWeight: 'bold', cursor: 'pointer', height: '42px' },
};

// path dependency mock (prevents crash, real browser won't use this but code needs basename)
const path = { basename: (url) => url.split('/').pop() }; 

export default ChatWindow;