import React, { useState, useEffect } from 'react';

export default function UserDirectory({ socket, currentUser, onSelectUser }) {
  const [users, setUsers] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState(new Set());

  useEffect(() => {
    fetch('http://localhost:5001/api/users')
      .then(res => res.json())
      .then(data => setUsers(data))
      .catch(err => console.error(err));

    socket?.on('user-online', ({ userId }) => {
      setOnlineUsers(prev => new Set([...prev, userId]));
    });

    socket?.on('user-offline', ({ userId }) => {
      setOnlineUsers(prev => {
        const newSet = new Set(prev);
        newSet.delete(userId);
        return newSet;
      });
    });

    return () => {
      socket?.off('user-online');
      socket?.off('user-offline');
    };
  }, [socket]);

  return (
    <div className="directory">
      <h2>👥 User Directory</h2>
      <div className="users-list">
        {users.map(user => (
          <div key={user.id} className="user-item">
            <img src={user.avatar} alt={user.name} />
            <div className="user-details">
              <h3>{user.name}</h3>
              <p>{user.email}</p>
              <span className={`status ${onlineUsers.has(user.id) ? 'online' : 'offline'}`}>
                {onlineUsers.has(user.id) ? '🟢 Online' : '⚪ Offline'}
              </span>
            </div>
            <button onClick={() => onSelectUser(user)}>Chat</button>
          </div>
        ))}
      </div>
    </div>
  );
}