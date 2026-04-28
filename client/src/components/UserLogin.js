import React, { useState } from 'react';

function UserLogin({ onLoginSuccess }) {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Always point to Localhost 5001
    const url = isRegister ? 'http://localhost:5001/api/register' : 'http://localhost:5001/api/login';

    // 🔥 THE FIX: Generate an ID and Default Avatar on the frontend
    const payload = isRegister ? {
      ...formData,
      id: Date.now().toString() + Math.random().toString(36).substring(2, 9), // Bulletproof unique ID
      avatar: "https://cdn-icons-png.flaticon.com/512/149/149071.png" // Default avatar to fix broken images
    } : formData;

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (res.ok) {
        if (isRegister) {
          alert("✅ Registered successfully! Please login.");
          setIsRegister(false);
        } else {
          // Pass the complete user object (with ID) to App.js
          onLoginSuccess(data.user);
        }
      } else {
        alert(data.error || "An error occurred");
      }
    } catch (err) {
      alert("❌ Server offline or unreachable. Is node server.js running?");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <h2 style={{ color: '#4a69bd', marginBottom: '20px' }}>
          {isRegister ? 'Create Account' : 'Welcome to ConnectPro'}
        </h2>
        
        <form onSubmit={handleSubmit} style={styles.form}>
          {isRegister && (
            <input 
              required 
              type="text" 
              placeholder="Your Name (e.g., John)" 
              style={styles.input}
              onChange={e => setFormData({...formData, name: e.target.value})} 
            />
          )}
          <input 
            required 
            type="email" 
            placeholder="Email Address" 
            style={styles.input}
            onChange={e => setFormData({...formData, email: e.target.value})} 
          />
          <input 
            required 
            type="password" 
            placeholder="Password" 
            style={styles.input}
            onChange={e => setFormData({...formData, password: e.target.value})} 
          />
          <button type="submit" disabled={isLoading} style={styles.btn}>
            {isLoading ? 'Processing...' : (isRegister ? 'Register' : 'Login')}
          </button>
        </form>

        <p style={styles.toggleText} onClick={() => setIsRegister(!isRegister)}>
          {isRegister ? 'Already have an account? Login here' : 'Need an account? Register here'}
        </p>
      </div>
    </div>
  );
}

const styles = {
  wrapper: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#000', fontFamily: 'sans-serif' },
  card: { background: '#121212', padding: '40px', borderRadius: '16px', border: '1px solid #333', width: '100%', maxWidth: '350px', textAlign: 'center' },
  form: { display: 'flex', flexDirection: 'column', gap: '15px' },
  input: { padding: '12px', borderRadius: '8px', border: '1px solid #333', background: '#1e1e1e', color: '#fff', outline: 'none' },
  btn: { padding: '12px', background: '#4a69bd', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
  toggleText: { color: '#888', marginTop: '20px', cursor: 'pointer', fontSize: '0.9rem', textDecoration: 'underline' }
};

export default UserLogin;