import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function AdminLogin({ setUser }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: 'admin@connectpro.com',
    password: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Get the correct server URL based on current host
      const serverURL = `http://${window.location.hostname}:5001`;
      
      console.log('🔐 Admin Login attempting...');
      console.log('Server URL:', serverURL);

      const response = await fetch(`${serverURL}/api/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok) {
        // Check if user is admin
        if (!data.user.isAdmin) {
          alert('❌ You do not have admin access');
          setLoading(false);
          return;
        }

        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        setUser(data.user);
        navigate('/admin-dashboard');
      } else {
        alert('❌ Error: ' + (data.error || 'Login failed'));
      }
    } catch (err) {
      console.error('❌ Error:', err);
      alert('❌ Connection error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.loginCard}>
        <div style={styles.loginHeader}>
          <h1 style={styles.logo}>👨‍💼 Admin Login</h1>
          <p>ConnectPro Administration Panel</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formGroup}>
            <label>Admin Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              style={styles.input}
              required
            />
          </div>

          <div style={styles.formGroup}>
            <label>Admin Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter admin password"
              style={styles.input}
              required
            />
          </div>

          <button type="submit" style={styles.loginBtn} disabled={loading}>
            {loading ? '⏳ Logging in...' : '🔐 Admin Login'}
          </button>
        </form>

        <div style={styles.footer}>
          <p style={styles.hint}>📧 Default: admin@connectpro.com</p>
          <p style={styles.hint}>🔐 Default: Admin@123</p>
          <button 
            onClick={() => navigate('/login')}
            style={styles.backBtn}
          >
            ← Back to User Login
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #2c3e50 0%, #34495e 100%)'
  },
  loginCard: {
    background: 'white',
    borderRadius: '20px',
    padding: '40px',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
    width: '100%',
    maxWidth: '400px'
  },
  loginHeader: {
    textAlign: 'center',
    marginBottom: '30px'
  },
  logo: {
    margin: 0,
    fontSize: '2rem',
    color: '#2c3e50',
    marginBottom: '10px'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column'
  },
  input: {
    padding: '12px 15px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    fontSize: '1rem',
    fontFamily: 'inherit',
    marginTop: '8px'
  },
  loginBtn: {
    padding: '12px 20px',
    background: '#2c3e50',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '10px'
  },
  footer: {
    textAlign: 'center',
    marginTop: '20px'
  },
  hint: {
    margin: '5px 0',
    fontSize: '0.85rem',
    color: '#999'
  },
  backBtn: {
    background: 'none',
    border: 'none',
    color: '#2c3e50',
    cursor: 'pointer',
    fontWeight: '600',
    marginTop: '10px',
    textDecoration: 'underline'
  }
};

export default AdminLogin;