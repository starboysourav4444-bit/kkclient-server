import React, { useState, useEffect } from 'react';
// import '../styles/VideoCallWindow.css';

export default function VideoCallWindow({ 
  socket, 
  currentUser, 
  selectedUser, 
  onBack 
}) {
  const [callDuration, setCallDuration] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="video-call-panel">
      <div style={{ padding: '15px', background: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'white' }}>
        <div>
          <button onClick={onBack} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', marginRight: '15px', fontSize: '1.2rem' }}>←</button>
          {selectedUser.name} - {formatTime(callDuration)}
        </div>
      </div>

      <div className="video-display">
        <div style={{ textAlign: 'center' }}>
          <img src={selectedUser.avatar} alt={selectedUser.name} style={{ width: '150px', height: '150px', borderRadius: '50%', marginBottom: '20px' }} />
          <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{selectedUser.name}</div>
          <div style={{ marginTop: '10px', fontSize: '0.9rem' }}>Video Call in Progress...</div>
        </div>
      </div>

      <div className="video-controls">
        <button className="video-btn mute">🎤</button>
        <button className="video-btn">📷</button>
        <button className="video-btn end">❌</button>
      </div>
    </div>
  );
}