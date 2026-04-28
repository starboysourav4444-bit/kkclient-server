import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  FaHome, 
  FaUser, 
  FaUsers, 
  FaPhone, 
  FaFolder, 
  FaCog, 
  FaSignOutAlt,
  FaBell
} from 'react-icons/fa';
// import '../styles/Sidebar.css';

function Sidebar({ user, onShowInbox, socket }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    if (socket) {
      socket.disconnect();
    }
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <h2>🔵 ConnectPro</h2>
      </div>

      {/* Navigation */}
      <nav>
        <ul className="sidebar-nav">
          <li>
            <a 
              href="/dashboard" 
              className={isActive('/dashboard') ? 'active' : ''}
            >
              <FaHome /> <span>Dashboard</span>
            </a>
          </li>
          <li>
            <a 
              href="/contacts" 
              className={isActive('/contacts') ? 'active' : ''}
            >
              <FaUser /> <span>Contacts</span>
            </a>
          </li>
          <li>
            <a 
              href="/groups" 
              className={isActive('/groups') ? 'active' : ''}
            >
              <FaUsers /> <span>Groups</span>
            </a>
          </li>
          <li>
            <a 
              href="/calls" 
              className={isActive('/calls') ? 'active' : ''}
            >
              <FaPhone /> <span>Calls</span>
            </a>
          </li>
          <li>
            <a 
              href="/files" 
              className={isActive('/files') ? 'active' : ''}
            >
              <FaFolder /> <span>Files</span>
            </a>
          </li>
          <li>
            <button 
              className="sidebar-btn"
              onClick={onShowInbox}
              style={{ marginTop: '10px' }}
            >
              <FaBell /> <span>Inbox</span>
            </button>
          </li>
          <li>
            <a 
              href="/settings" 
              className={isActive('/settings') ? 'active' : ''}
            >
              <FaCog /> <span>Settings</span>
            </a>
          </li>
        </ul>
      </nav>

      {/* User Profile & Logout */}
      <div className="sidebar-footer">
        <div className="user-profile">
          <img 
            src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name}`} 
            alt="Profile"
            className="profile-avatar"
          />
          <div className="profile-info">
            <p className="profile-name">{user?.name}</p>
            <p className="profile-email">{user?.email}</p>
          </div>
        </div>
        <button 
          className="logout-btn"
          onClick={handleLogout}
          title="Logout"
        >
          <FaSignOutAlt />
        </button>
      </div>
    </div>
  );
}

export default Sidebar;