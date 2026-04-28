import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import '../styles/Chat.css';

const Chat = ({ userId, userName, userEmail }) => {
  const [socket, setSocket] = useState(null);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typingUser, setTypingUser] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('connecting');
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Initialize Socket Connection
  useEffect(() => {
    const newSocket = io('http://localhost:3001', {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5
    });

    // Connection established
    newSocket.on('connect', () => {
      console.log('✅ Connected to server');
      setConnectionStatus('connected');
      
      // Register user with server
      const userData = {
        userId: userId || 'user_' + Date.now(),
        name: userName || 'Anonymous User',
        email: userEmail || 'user@example.com',
        avatar: userName ? userName.charAt(0).toUpperCase() : '👤'
      };
      
      newSocket.emit('register_user', userData);
      console.log('📝 User registered:', userData.name);
    });

    // Connection lost
    newSocket.on('disconnect', () => {
      console.log('❌ Disconnected from server');
      setConnectionStatus('disconnected');
    });

    // Connection error
    newSocket.on('connect_error', (error) => {
      console.error('Connection error:', error);
      setConnectionStatus('error');
    });

    // Receive updated users list
    newSocket.on('users_list_update', (data) => {
      console.log(`👥 Users online: ${data.totalUsers}`);
      const filteredUsers = data.users.filter(u => u.socketId !== newSocket.id);
      setUsers(filteredUsers);
    });

    // Receive private message (SERVER RELAYED)
    newSocket.on('receive_private_message', (message) => {
      console.log(`💬 Message received from ${message.fromName}`);
      
      // Only add if it's from the selected user or we don't have a user selected
      if (!selectedUser || message.from === selectedUser.socketId) {
        setMessages(prev => [...prev, message]);
      }
    });

    // Message delivered confirmation
    newSocket.on('message_delivered', (data) => {
      console.log('✅ Message delivered:', data.messageId);
    });

    // User is typing
    newSocket.on('user_is_typing', (data) => {
      if (selectedUser && data.from === selectedUser.socketId) {
        setTypingUser(data.fromName);
        setIsTyping(true);
      }
    });

    // User stopped typing
    newSocket.on('user_stopped_typing', (data) => {
      if (selectedUser && data.from === selectedUser.socketId) {
        setIsTyping(false);
        setTypingUser(null);
      }
    });

    // Error handling
    newSocket.on('error', (error) => {
      console.error('Server error:', error.message);
      alert('Error: ' + error.message);
    });

    setSocket(newSocket);

    return () => newSocket.close();
  }, [userId, userName, userEmail]);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle user selection and load conversation history
  const handleSelectUser = (user) => {
    setSelectedUser(user);
    setMessages([]);
    setMessageInput('');
    setIsTyping(false);
    
    // Request message history from server
    if (socket) {
      socket.emit('get_message_history', { userId: user.socketId });
    }
  };

  // Send message through SERVER
  const handleSendMessage = () => {
    if (!messageInput.trim() || !selectedUser || !socket) return;

    // Send through server (server will relay to recipient)
    socket.emit('send_private_message', {
      receiverId: selectedUser.socketId,
      message: messageInput
    });

    console.log(`📤 Sending message to ${selectedUser.name}`);
    setMessageInput('');
    socket.emit('user_stopped_typing', { receiverId: selectedUser.socketId });
  };

  // Handle typing notification
  const handleTyping = () => {
    if (!selectedUser || !socket) return;

    socket.emit('user_typing', { receiverId: selectedUser.socketId });

    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('user_stopped_typing', { receiverId: selectedUser.socketId });
    }, 3000);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="chat-container">
      {/* SIDEBAR */}
      <div className="chat-sidebar">
        <div className="sidebar-header">
          <h2>💬 Messages</h2>
          <div className={`connection-status ${connectionStatus}`}>
            <span className="status-dot"></span>
            {connectionStatus === 'connected' ? 'Online' : 
             connectionStatus === 'connecting' ? 'Connecting...' : 'Offline'}
          </div>
        </div>

        <div className="users-list">
          {users.length === 0 ? (
            <div className="no-users">
              <p>No users online</p>
              <small>Waiting for users to connect...</small>
            </div>
          ) : (
            users.map(user => (
              <div
                key={user.socketId}
                className={`user-item ${selectedUser?.socketId === user.socketId ? 'active' : ''}`}
                onClick={() => handleSelectUser(user)}
              >
                <span className="avatar">{user.avatar}</span>
                <div className="user-info">
                  <div className="user-name">{user.name}</div>
                  <div className="user-status">🟢 Online</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* MAIN CHAT AREA */}
      <div className="chat-main">
        {selectedUser ? (
          <>
            {/* Chat Header */}
            <div className="chat-header">
              <div className="header-info">
                <span className="header-avatar">{selectedUser.avatar}</span>
                <div>
                  <h3>{selectedUser.name}</h3>
                  <small>{selectedUser.email}</small>
                </div>
              </div>
              <div className="call-buttons">
                <button 
                  className="btn-voice" 
                  title="Voice Call"
                  onClick={() => initiateVoiceCall(socket, selectedUser)}
                >
                  📞
                </button>
                <button 
                  className="btn-video" 
                  title="Video Call"
                  onClick={() => initiateVideoCall(socket, selectedUser)}
                >
                  📹
                </button>
              </div>
            </div>

            {/* Messages Container */}
            <div className="messages-container">
              {messages.length === 0 ? (
                <div className="no-messages">
                  <p>No messages yet</p>
                  <small>Start a conversation with {selectedUser.name}</small>
                </div>
              ) : (
                messages.map(msg => (
                  <div 
                    key={msg.messageId} 
                    className={`message ${msg.from === socket?.id ? 'sent' : 'received'}`}
                  >
                    <div className="message-content">
                      {msg.from !== socket?.id && (
                        <div className="message-sender">{msg.fromName}</div>
                      )}
                      <p className="message-text">{msg.text}</p>
                      <span className="message-time">
                        {new Date(msg.timestamp).toLocaleTimeString('en-US', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </span>
                    </div>
                  </div>
                ))
              )}

              {/* Typing Indicator */}
              {isTyping && (
                <div className="typing-indicator">
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                  <small>{typingUser} is typing...</small>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="input-area">
              <textarea
                value={messageInput}
                onChange={(e) => {
                  setMessageInput(e.target.value);
                  if (e.target.value.trim()) handleTyping();
                }}
                onKeyPress={handleKeyPress}
                placeholder="Type a message... (Press Enter to send)"
                rows="3"
              />
              <button 
                onClick={handleSendMessage}
                disabled={!messageInput.trim() || !socket}
              >
                Send
              </button>
            </div>
          </>
        ) : (
          /* No User Selected */
          <div className="no-user-selected">
            <div className="empty-state">
              <span className="empty-icon">💬</span>
              <p>Select a user to start chatting</p>
              <small>Choose from the online users list on the left</small>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Helper functions to initiate calls
const initiateVoiceCall = (socket, user) => {
  if (!socket || !user) return;
  socket.emit('initiate_voice_call', { receiverId: user.socketId });
  console.log(`📞 Initiating voice call with ${user.name}`);
};

const initiateVideoCall = (socket, user) => {
  if (!socket || !user) return;
  socket.emit('initiate_video_call', { receiverId: user.socketId });
  console.log(`📹 Initiating video call with ${user.name}`);
};

export default Chat;
