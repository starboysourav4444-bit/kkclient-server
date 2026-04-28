import React, { useState, useEffect, useRef } from 'react';

export default function GroupCall({ socket, currentUser, selectedGroup, onBack }) {
  const [isInCall, setIsInCall] = useState(false);
  const [callParticipants, setCallParticipants] = useState([]);
  const [stream, setStream] = useState(null);
  const videoRef = useRef(null);

  useEffect(() => {
    socket?.on('group-call-initiated', ({ groupId, from, fromName }) => {
      if (groupId === selectedGroup.id) {
        if (window.confirm(`${fromName} started a group call. Join?`)) {
          joinGroupCall();
        }
      }
    });

    socket?.on('user-joined-group-call', ({ groupId, userId, userName }) => {
      if (groupId === selectedGroup.id) {
        setCallParticipants(prev => [...prev, { userId, userName }]);
      }
    });

    socket?.on('user-left-group-call', ({ groupId, userId }) => {
      if (groupId === selectedGroup.id) {
        setCallParticipants(prev => prev.filter(p => p.userId !== userId));
      }
    });

    return () => {
      socket?.off('group-call-initiated');
      socket?.off('user-joined-group-call');
      socket?.off('user-left-group-call');
    };
  }, [socket, selectedGroup]);

  const startGroupCall = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      setStream(mediaStream);
      videoRef.current.srcObject = mediaStream;

      socket?.emit('initiate-group-call', {
        groupId: selectedGroup.id,
        from: currentUser.id,
        fromName: currentUser.name,
        members: selectedGroup.members
      });

      setIsInCall(true);
      setCallParticipants([{ userId: currentUser.id, userName: currentUser.name }]);
    } catch (err) {
      alert('Error accessing camera: ' + err.message);
    }
  };

  const joinGroupCall = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      setStream(mediaStream);
      videoRef.current.srcObject = mediaStream;

      socket?.emit('join-group-call', {
        groupId: selectedGroup.id,
        userId: currentUser.id,
        userName: currentUser.name
      });

      setIsInCall(true);
    } catch (err) {
      alert('Error accessing camera: ' + err.message);
    }
  };

  const leaveGroupCall = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
    socket?.emit('leave-group-call', {
      groupId: selectedGroup.id,
      userId: currentUser.id
    });
    setIsInCall(false);
    setCallParticipants([]);
  };

  return (
    <div className="group-call-container">
      <div className="group-call-header">
        <button onClick={onBack}>← Back</button>
        <h2>Group Call: {selectedGroup.name}</h2>
      </div>

      {isInCall ? (
        <div className="group-call-video">
          <video ref={videoRef} autoPlay muted playsInline />
          <div className="participants">
            <h3>Participants:</h3>
            {callParticipants.map(p => (
              <div key={p.userId}>{p.userName}</div>
            ))}
          </div>
          <button onClick={leaveGroupCall} className="btn-end">❌ Leave Call</button>
        </div>
      ) : (
        <div className="group-call-start">
          <p>Ready to start a group call?</p>
          <button onClick={startGroupCall} className="btn-start">📞 Start Call</button>
        </div>
      )}
    </div>
  );
}