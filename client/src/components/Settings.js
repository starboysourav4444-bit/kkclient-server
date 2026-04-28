import React, { useState } from 'react';
import { FaCog, FaBell, FaLock, FaUser } from 'react-icons/fa';

function Settings({ user }) {
  const [settings, setSettings] = useState({
    notifications: true,
    darkMode: false,
    privateProfile: false,
    twoFactor: false
  });

  const handleToggle = (key) => {
    setSettings({ ...settings, [key]: !settings[key] });
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2>⚙️ Settings</h2>
      </div>

      {/* Account Section */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>
          <FaUser /> Account Settings
        </h3>
        <div style={styles.settingItem}>
          <div>
            <p style={styles.settingName}>Email</p>
            <p style={styles.settingValue}>{user?.email}</p>
          </div>
        </div>
        <div style={styles.settingItem}>
          <div>
            <p style={styles.settingName}>Name</p>
            <p style={styles.settingValue}>{user?.name}</p>
          </div>
          <button style={styles.editBtn}>Edit</button>
        </div>
        <div style={styles.settingItem}>
          <div>
            <p style={styles.settingName}>Phone</p>
            <p style={styles.settingValue}>{user?.phone || 'Not set'}</p>
          </div>
          <button style={styles.editBtn}>Edit</button>
        </div>
      </div>

      {/* Privacy Section */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>
          <FaLock /> Privacy & Security
        </h3>
        <ToggleSetting
          label="Private Profile"
          description="Only approved contacts can see your profile"
          checked={settings.privateProfile}
          onChange={() => handleToggle('privateProfile')}
        />
        <ToggleSetting
          label="Two-Factor Authentication"
          description="Add extra security to your account"
          checked={settings.twoFactor}
          onChange={() => handleToggle('twoFactor')}
        />
      </div>

      {/* Notifications Section */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>
          <FaBell /> Notifications
        </h3>
        <ToggleSetting
          label="Enable Notifications"
          description="Receive notifications for messages and calls"
          checked={settings.notifications}
          onChange={() => handleToggle('notifications')}
        />
        <ToggleSetting
          label="Dark Mode"
          description="Switch to dark theme"
          checked={settings.darkMode}
          onChange={() => handleToggle('darkMode')}
        />
      </div>

      {/* Danger Zone */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Danger Zone</h3>
        <button style={styles.dangerBtn}>🗑️ Delete Account</button>
      </div>
    </div>
  );
}

function ToggleSetting({ label, description, checked, onChange }) {
  return (
    <div style={styles.settingItem}>
      <div>
        <p style={styles.settingName}>{label}</p>
        <p style={styles.settingDesc}>{description}</p>
      </div>
      <label style={styles.toggle}>
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          style={{ display: 'none' }}
        />
        <span style={{ ...styles.toggleSwitch, background: checked ? '#4a69bd' : '#ddd' }} />
      </label>
    </div>
  );
}

const styles = {
  container: {
    padding: '20px',
    maxWidth: '800px',
    margin: '0 auto'
  },
  header: {
    marginBottom: '30px',
    paddingBottom: '15px',
    borderBottom: '2px solid #e0e7ff'
  },
  section: {
    background: 'white',
    padding: '20px',
    borderRadius: '12px',
    marginBottom: '20px',
    border: '1px solid #e0e7ff'
  },
  sectionTitle: {
    margin: '0 0 20px 0',
    fontSize: '1.1rem',
    fontWeight: '600',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    color: '#333'
  },
  settingItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '15px 0',
    borderBottom: '1px solid #f0f0f0'
  },
  settingName: {
    margin: '0 0 5px 0',
    fontWeight: '600',
    color: '#333'
  },
  settingValue: {
    margin: 0,
    fontSize: '0.9rem',
    color: '#666'
  },
  settingDesc: {
    margin: 0,
    fontSize: '0.85rem',
    color: '#999'
  },
  editBtn: {
    background: '#e8f0ff',
    color: '#4a69bd',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '0.9rem'
  },
  toggle: {
    display: 'flex',
    alignItems: 'center',
    cursor: 'pointer'
  },
  toggleSwitch: {
    width: '50px',
    height: '26px',
    borderRadius: '13px',
    position: 'relative',
    transition: 'all 0.3s'
  },
  dangerBtn: {
    width: '100%',
    padding: '12px',
    background: '#ff6b6b',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    marginTop: '10px'
  }
};

export default Settings;