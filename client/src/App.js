// App.js - Final Localhost Connection Hub
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { io } from 'socket.io-client';

// Import components 
import UserLogin from './components/UserLogin'; 
import Dashboard from './components/Dashboard';
import AdminPortal from './components/AdminPortal'; // 🔥 ADDED: Admin Portal Import

// 🛠️ 1. STRICT LOCALHOST CONFIGURATION
const SOCKET_URL = "http://localhost:5001";

const socket = io(SOCKET_URL, {
  autoConnect: false, // Prevents connecting before we have identity
  transports: ["websocket"],
  reconnection: true
});

function App() {
  const [user, setUser] = useState(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // 🛠️ 2. SESSION RECOVERY (On Refresh)
  useEffect(() => {
    const savedUser = localStorage.getItem('connectpro_user');
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
        
        // RECONNECT GUARD: If user exists, connect socket and identity
        if (!socket.connected) {
          socket.connect();
          // Fixed emission sequence: ensure connect before emit
          setTimeout(() => {
             socket.emit('user-online', parsedUser.id);
             console.log(`🔌 [SESSION RESTORED] Synchronized for: ${parsedUser.name}`);
          }, 300);
        }
      } catch (e) {
        console.error("Session Restore Failed", e);
      }
    }
    setIsCheckingAuth(false);
  }, []);

  // 🛠️ 3. LOGIN SUCCESS HANDLER
  const handleLoginSuccess = (userData) => {
    setUser(userData);
    localStorage.setItem('connectpro_user', JSON.stringify(userData));
    
    // CONNECT & IDENTIFY
    socket.connect();
    socket.emit('user-online', userData.id); 
    console.log(`✅ [LOGIN] Welcome ${userData.name}. Socket identification sent.`);
  };

  // 🛠️ 4. LOGOUT HANDLER
  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('connectpro_user');
    socket.disconnect(); 
    console.log("🛑 [LOGOUT] Socket closed safely.");
  };

  if (isCheckingAuth) return (
    <div style={styles.loading}>
      <h2>🔵 KKSHOU WebRTC</h2>
      <p>Synchronizing local session...</p>
    </div>
  );

  return (
    <Router>
      <Routes>
        {/* Standard User Login */}
        <Route 
          path="/login" 
          element={!user ? <UserLogin onLoginSuccess={handleLoginSuccess} /> : <Navigate to="/dashboard" />} 
        />
        
        {/* Standard User Dashboard */}
        <Route 
          path="/dashboard" 
          element={user ? <Dashboard user={user} socket={socket} onLogout={handleLogout} /> : <Navigate to="/login" />} 
        />
        
        {/* 🔥 NEW: Admin Control Panel Route */}
        <Route 
          path="/admin" 
          element={<AdminPortal />} 
        />
        
        {/* Fallback Route */}
        <Route 
          path="*" 
          element={<Navigate to={user ? "/dashboard" : "/login"} />} 
        />
      </Routes>
    </Router>
  );
}

const styles = {
  loading: {
    textAlign: 'center', 
    marginTop: '100px', 
    fontSize: '1.2rem', 
    color: '#4a69bd',
    fontFamily: 'Segoe UI, Tahoma, sans-serif'
  }
};

export default App;