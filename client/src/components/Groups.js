import React, { useState, useEffect } from 'react';
import { FaUsers, FaPlus, FaTrash } from 'react-icons/fa';

function Groups({ user, socket }) {
  const [groups, setGroups] = useState([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    groupName: '',
    groupDescription: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchGroups();
  }, [user]);

  const fetchGroups = async () => {
    try {
      const response = await fetch(`http://localhost:5001/api/groups/${user.id}`);
      const data = await response.json();
      setGroups(data);
    } catch (err) {
      console.error('Error fetching groups:', err);
    }
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();

    if (!formData.groupName.trim()) {
      alert('Please enter group name');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:5001/api/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          groupName: formData.groupName,
          groupDescription: formData.groupDescription,
          createdBy: user.id
        })
      });

      const data = await response.json();

      if (response.ok) {
        setGroups([data.group, ...groups]);
        setFormData({ groupName: '', groupDescription: '' });
        setShowCreateForm(false);
        alert('✅ Group created successfully!');
      } else {
        alert('❌ ' + data.error);
      }
    } catch (err) {
      console.error('Error creating group:', err);
      alert('Error creating group');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteGroup = async (groupId) => {
    if (!window.confirm('Delete this group?')) return;

    try {
      const response = await fetch(`http://localhost:5001/api/groups/${groupId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setGroups(groups.filter(g => g.id !== groupId));
        alert('✅ Group deleted');
      }
    } catch (err) {
      console.error('Error deleting group:', err);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2>👥 Groups</h2>
        <button 
          onClick={() => setShowCreateForm(!showCreateForm)}
          style={styles.createBtn}
        >
          <FaPlus /> Create Group
        </button>
      </div>

      {/* Create Group Form */}
      {showCreateForm && (
        <div style={styles.formContainer}>
          <h3>Create New Group</h3>
          <form onSubmit={handleCreateGroup} style={styles.form}>
            <input
              type="text"
              placeholder="Group Name (e.g., Project Team)"
              value={formData.groupName}
              onChange={(e) => setFormData({ ...formData, groupName: e.target.value })}
              style={styles.input}
              required
            />
            <textarea
              placeholder="Group Description (optional)"
              value={formData.groupDescription}
              onChange={(e) => setFormData({ ...formData, groupDescription: e.target.value })}
              style={styles.textarea}
              rows="3"
            />
            <div style={styles.formButtons}>
              <button type="submit" style={styles.saveBtn} disabled={loading}>
                {loading ? 'Creating...' : 'Create Group'}
              </button>
              <button 
                type="button" 
                onClick={() => setShowCreateForm(false)}
                style={styles.cancelBtn}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Groups List */}
      <div style={styles.groupsList}>
        {groups.length === 0 ? (
          <div style={styles.noGroups}>
            <p>No groups yet. Create one to get started!</p>
          </div>
        ) : (
          groups.map(group => (
            <GroupCard
              key={group.id}
              group={group}
              onDelete={handleDeleteGroup}
            />
          ))
        )}
      </div>

      {/* Total Groups Count */}
      <div style={styles.footer}>
        <p>Total Groups: {groups.length}</p>
      </div>
    </div>
  );
}

function GroupCard({ group, onDelete }) {
  return (
    <div style={styles.groupCard}>
      <div style={styles.groupIcon}>
        <FaUsers />
      </div>
      <div style={styles.groupInfo}>
        <h3 style={styles.groupName}>{group.groupName}</h3>
        <p style={styles.groupDesc}>
          {group.groupDescription || 'No description'}
        </p>
        <p style={styles.memberCount}>
          👥 {group.members?.length || 1} member(s)
        </p>
      </div>
      <button
        onClick={() => onDelete(group.id)}
        style={styles.deleteBtn}
        title="Delete Group"
      >
        <FaTrash />
      </button>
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
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    paddingBottom: '15px',
    borderBottom: '2px solid #e0e7ff'
  },
  createBtn: {
    background: '#4a69bd',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '8px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '0.95rem',
    fontWeight: '600',
    transition: 'all 0.3s'
  },
  formContainer: {
    background: '#f0f4ff',
    padding: '20px',
    borderRadius: '12px',
    marginBottom: '20px',
    border: '1px solid #dde5ff'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  input: {
    padding: '10px 15px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    fontSize: '0.95rem',
    fontFamily: 'inherit'
  },
  textarea: {
    padding: '10px 15px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    fontSize: '0.95rem',
    fontFamily: 'inherit',
    resize: 'vertical'
  },
  formButtons: {
    display: 'flex',
    gap: '10px'
  },
  saveBtn: {
    flex: 1,
    padding: '10px',
    background: '#4a69bd',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    transition: 'all 0.3s'
  },
  cancelBtn: {
    flex: 1,
    padding: '10px',
    background: '#ddd',
    color: '#333',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600'
  },
  groupsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px'
  },
  noGroups: {
    textAlign: 'center',
    color: '#999',
    padding: '40px 20px',
    background: '#f9f9f9',
    borderRadius: '8px'
  },
  groupCard: {
    background: 'white',
    padding: '15px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    border: '1px solid #e0e7ff',
    transition: 'all 0.2s',
    boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
  },
  groupIcon: {
    width: '50px',
    height: '50px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #4a69bd 0%, #3d5a9e 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    fontSize: '1.5rem',
    flexShrink: 0
  },
  groupInfo: {
    flex: 1
  },
  groupName: {
    margin: '0 0 5px 0',
    fontSize: '1rem',
    fontWeight: '600',
    color: '#333'
  },
  groupDesc: {
    margin: '5px 0',
    fontSize: '0.85rem',
    color: '#666'
  },
  memberCount: {
    margin: '5px 0 0 0',
    fontSize: '0.8rem',
    color: '#999'
  },
  deleteBtn: {
    background: '#ffe8e8',
    border: 'none',
    width: '36px',
    height: '36px',
    borderRadius: '6px',
    cursor: 'pointer',
    color: '#ff6b6b',
    fontSize: '1rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s'
  },
  footer: {
    textAlign: 'center',
    padding: '15px',
    color: '#999',
    fontSize: '0.9rem',
    borderTop: '1px solid #e0e7ff',
    marginTop: '20px'
  }
};

export default Groups;