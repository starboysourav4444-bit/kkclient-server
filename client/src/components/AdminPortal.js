import React, { useState, useEffect } from 'react';

function AdminPortal() {
  const [isAdminAuth, setIsAdminAuth] = useState(false);
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  
  const [users, setUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [files, setFiles] = useState([]);
  const [activeTab, setActiveTab] = useState('users');

  const BACKEND_URL = "http://localhost:5001";

  // Fetch Dashboard Data
  const fetchAdminData = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/admin/dashboard-data`);
      const data = await res.json();
      setUsers(data.users || []);
      setMessages(data.messages || []);
      setFiles(data.files || []);
    } catch (err) { console.error("Failed to fetch admin data"); }
  };

  useEffect(() => {
    if (isAdminAuth) fetchAdminData();
  }, [isAdminAuth]);

  // Admin Login Logic
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${BACKEND_URL}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginData)
      });
      const data = await res.json();
      if (res.ok && data.user.role === 'admin') {
        setIsAdminAuth(true);
      } else {
        alert("❌ Access Denied. Administrator privileges required.");
      }
    } catch (err) { alert("Server error"); }
  };

  // Block/Unblock Logic
  const toggleBlock = async (userId, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'blocked' : 'active';
    if(window.confirm(`Are you sure you want to ${newStatus} this user?`)) {
      await fetch(`${BACKEND_URL}/api/admin/toggle-block`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, newStatus })
      });
      fetchAdminData(); // Refresh UI
    }
  };

  // Delete Logic
  const deleteUser = async (userId) => {
    if(window.confirm("CRITICAL WARNING: This will permanently delete the user and all their messages. Continue?")) {
      await fetch(`${BACKEND_URL}/api/admin/delete-user`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
      fetchAdminData();
    }
  };

  if (!isAdminAuth) {
    return (
      <div style={styles.loginWrapper}>
        <form onSubmit={handleLogin} style={styles.loginCard}>
          <h2 style={{color: '#e74c3c'}}>🛡️ Admin Portal</h2>
          <input type="email" placeholder="Admin Email" onChange={e => setLoginData({...loginData, email: e.target.value})} style={styles.input} required />
          <input type="password" placeholder="Admin Password" onChange={e => setLoginData({...loginData, password: e.target.value})} style={styles.input} required />
          <button type="submit" style={styles.adminBtn}>Authorize Access</button>
        </form>
      </div>
    );
  }

  return (
    <div style={styles.dashboardContainer}>
      <div style={styles.sidebar}>
        <h2 style={{color: '#e74c3c', textAlign: 'center'}}>🛡️ Control Panel</h2>
        <div style={styles.stats}>
          <p>Total Users: {users.length}</p>
          <p>Total Messages: {messages.length}</p>
          <p>Files Shared: {files.length}</p>
        </div>
        <button style={activeTab === 'users' ? styles.activeTab : styles.tab} onClick={() => setActiveTab('users')}>👥 Manage Users</button>
        <button style={activeTab === 'messages' ? styles.activeTab : styles.tab} onClick={() => setActiveTab('messages')}>💬 View All Messages</button>
        <button style={activeTab === 'files' ? styles.activeTab : styles.tab} onClick={() => setActiveTab('files')}>📁 View Shared Files</button>
        <button style={{...styles.tab, marginTop: 'auto', background: '#333'}} onClick={() => setIsAdminAuth(false)}>Logout</button>
      </div>

      <div style={styles.mainArea}>
        
        {/* USERS TAB */}
        {activeTab === 'users' && (
          <div>
            <h2>👥 Registered Users</h2>
            <table style={styles.table}>
              <thead><tr><th>Name</th><th>Email</th><th>Status</th><th>Online</th><th>Actions</th></tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} style={{background: '#1a1a1a'}}>
                    <td style={styles.td}>{u.name}</td>
                    <td style={styles.td}>{u.email}</td>
                    <td style={{...styles.td, color: u.status === 'blocked' ? '#e74c3c' : '#2ecc71'}}>{u.status.toUpperCase()}</td>
                    <td style={styles.td}>{u.isOnline ? '🟢 Yes' : '⚫ No'}</td>
                    <td style={styles.td}>
                      <button onClick={() => toggleBlock(u.id, u.status)} style={styles.blockBtn}>
                        {u.status === 'active' ? 'Block User' : 'Unblock User'}
                      </button>
                      <button onClick={() => deleteUser(u.id)} style={styles.deleteBtn}>Delete Permanently</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* MESSAGES TAB */}
        {activeTab === 'messages' && (
          <div>
            <h2>💬 Global Message Log</h2>
            <div style={styles.logContainer}>
              {messages.map(m => (
                <div key={m.id} style={styles.logCard}>
                  <span style={{color: '#4a69bd'}}>{m.fromName}</span> 👉 <span style={{color: '#e67e22'}}>{m.toName}</span> 
                  <span style={{color: '#888', fontSize: '0.8rem', marginLeft: '10px'}}>({m.timestamp})</span>
                  <p style={{margin: '5px 0 0 0', color: '#fff'}}>{m.message}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FILES TAB */}
        {activeTab === 'files' && (
          <div>
            <h2>📁 Global File Log</h2>
            <div style={styles.logContainer}>
              {files.map(f => (
                <div key={f.id} style={styles.logCard}>
                  <span style={{color: '#4a69bd'}}>{f.fromName}</span> sent a file to <span style={{color: '#e67e22'}}>{f.toName}</span>
                  <br/>
                  <a href={f.fileUrl} target="_blank" rel="noreferrer" style={{color: '#2ecc71', textDecoration: 'none', fontWeight: 'bold'}}>
                    📄 {f.fileName} (Click to View)
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  loginWrapper: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#0a0a0a', fontFamily: 'sans-serif' },
  loginCard: { background: '#121212', padding: '40px', borderRadius: '12px', border: '1px solid #e74c3c', width: '350px', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '15px' },
  input: { padding: '12px', borderRadius: '8px', border: '1px solid #333', background: '#1e1e1e', color: '#fff', outline: 'none' },
  adminBtn: { padding: '12px', background: '#e74c3c', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
  dashboardContainer: { display: 'flex', height: '100vh', background: '#050505', color: '#fff', fontFamily: 'sans-serif' },
  sidebar: { width: '280px', background: '#121212', borderRight: '1px solid #333', padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' },
  stats: { background: '#1a1a1a', padding: '15px', borderRadius: '8px', border: '1px solid #333', fontSize: '0.9rem', color: '#ccc', marginBottom: '20px' },
  tab: { padding: '15px', background: 'transparent', color: '#ccc', border: 'none', textAlign: 'left', cursor: 'pointer', fontSize: '1rem', borderRadius: '8px' },
  activeTab: { padding: '15px', background: '#e74c3c', color: '#fff', border: 'none', textAlign: 'left', cursor: 'pointer', fontSize: '1rem', borderRadius: '8px', fontWeight: 'bold' },
  mainArea: { flex: 1, padding: '40px', overflowY: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse', marginTop: '20px' },
  td: { padding: '15px', borderBottom: '1px solid #333', textAlign: 'left' },
  blockBtn: { background: '#f39c12', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', marginRight: '10px' },
  deleteBtn: { background: '#c0392b', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' },
  logContainer: { display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '20px' },
  logCard: { background: '#121212', padding: '15px', borderRadius: '8px', border: '1px solid #333' }
};

export default AdminPortal;