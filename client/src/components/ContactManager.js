import React, { useState, useEffect } from 'react';
import { FaPlus, FaTrash, FaEdit, FaStar, FaRegStar, FaSearch } from 'react-icons/fa';

const getServerURL = () => {
  return `http://${window.location.hostname}:5001`;
};

function ContactManager({ user }) {
  const [contacts, setContacts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    contactName: '',
    contactEmail: '',
    contactPhone: ''
  });

  useEffect(() => {
    fetchContacts();
  }, [user]);

  const fetchContacts = async () => {
    try {
      setLoading(true);
      const serverURL = getServerURL();
      console.log('📋 Fetching contacts...');

      const response = await fetch(`${serverURL}/api/contacts/${user.id}`);
      const data = await response.json();

      console.log('✅ Contacts loaded:', data.length);
      setContacts(data);
    } catch (err) {
      console.error('❌ Error fetching contacts:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    if (!formData.contactName.trim()) {
      alert('❌ Contact name is required');
      return false;
    }

    if (!formData.contactPhone.trim()) {
      alert('❌ Phone number is required');
      return false;
    }

    // Validate email if provided
    if (formData.contactEmail.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.contactEmail)) {
        alert('❌ Please enter a valid email');
        return false;
      }
    }

    return true;
  };

  const handleSaveContact = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      const serverURL = getServerURL();

      if (editingId) {
        // Update contact
        console.log('✏️ Updating contact...');
        const response = await fetch(`${serverURL}/api/contacts/${editingId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(formData)
        });

        if (response.ok) {
          const data = await response.json();
          setContacts(contacts.map(c => c.id === editingId ? data.contact : c));
          console.log('✅ Contact updated');
        } else {
          alert('❌ Error updating contact');
        }
      } else {
        // Create new contact
        console.log('➕ Creating new contact...');
        const response = await fetch(`${serverURL}/api/contacts`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            userId: user.id,
            ...formData
          })
        });

        if (response.ok) {
          const data = await response.json();
          setContacts([data.contact, ...contacts]);
          console.log('✅ Contact saved');
        } else {
          const err = await response.json();
          alert('❌ ' + (err.error || 'Error saving contact'));
        }
      }

      // Reset form
      setFormData({ contactName: '', contactEmail: '', contactPhone: '' });
      setEditingId(null);
      setShowForm(false);
    } catch (err) {
      console.error('❌ Error:', err);
      alert('❌ Error saving contact');
    }
  };

  const handleDeleteContact = async (contactId) => {
    if (!window.confirm('Delete this contact?')) {
      return;
    }

    try {
      const serverURL = getServerURL();
      console.log('🗑️ Deleting contact...');

      const response = await fetch(`${serverURL}/api/contacts/${contactId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setContacts(contacts.filter(c => c.id !== contactId));
        console.log('✅ Contact deleted');
      } else {
        alert('❌ Error deleting contact');
      }
    } catch (err) {
      console.error('❌ Error:', err);
      alert('❌ Error deleting contact');
    }
  };

  const handleEditContact = (contact) => {
    setFormData({
      contactName: contact.contactName,
      contactEmail: contact.contactEmail,
      contactPhone: contact.contactPhone
    });
    setEditingId(contact.id);
    setShowForm(true);
  };

  const handleToggleFavorite = async (contact) => {
    try {
      const serverURL = getServerURL();
      const response = await fetch(`${serverURL}/api/contacts/${contact.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...contact,
          isFavorite: !contact.isFavorite
        })
      });

      if (response.ok) {
        setContacts(contacts.map(c => 
          c.id === contact.id ? { ...c, isFavorite: !c.isFavorite } : c
        ));
      }
    } catch (err) {
      console.error('❌ Error:', err);
    }
  };

  const filteredContacts = contacts.filter(c =>
    c.contactName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.contactEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.contactPhone.includes(searchTerm)
  );

  const favoriteContacts = filteredContacts.filter(c => c.isFavorite);
  const otherContacts = filteredContacts.filter(c => !c.isFavorite);

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loadingBox}>
          <div style={styles.spinner}></div>
          <p>Loading contacts...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2>📋 My Contacts</h2>
        <button
          style={styles.addBtn}
          onClick={() => {
            setShowForm(!showForm);
            setEditingId(null);
            setFormData({ contactName: '', contactEmail: '', contactPhone: '' });
          }}
        >
          <FaPlus /> Add Contact
        </button>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div style={styles.formContainer}>
          <h3 style={styles.formTitle}>
            {editingId ? '✏️ Edit Contact' : '➕ Add New Contact'}
          </h3>

          <form onSubmit={handleSaveContact} style={styles.form}>
            <div style={styles.formGroup}>
              <label>👤 Contact Name</label>
              <input
                type="text"
                name="contactName"
                value={formData.contactName}
                onChange={handleChange}
                placeholder="e.g., Alice Johnson"
                style={styles.input}
                required
              />
            </div>

            <div style={styles.formGroup}>
              <label>📧 Email Address</label>
              <input
                type="email"
                name="contactEmail"
                value={formData.contactEmail}
                onChange={handleChange}
                placeholder="e.g., alice@email.com (Optional)"
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label>📱 Phone Number</label>
              <input
                type="tel"
                name="contactPhone"
                value={formData.contactPhone}
                onChange={handleChange}
                placeholder="e.g., +1234567890"
                style={styles.input}
                required
              />
            </div>

            <div style={styles.formButtons}>
              <button type="submit" style={styles.saveBtn}>
                {editingId ? '💾 Update Contact' : '💾 Save Contact'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                  setFormData({ contactName: '', contactEmail: '', contactPhone: '' });
                }}
                style={styles.cancelBtn}
              >
                ❌ Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search Box */}
      <div style={styles.searchBox}>
        <FaSearch style={styles.searchIcon} />
        <input
          type="text"
          placeholder="Search contacts..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={styles.searchInput}
        />
      </div>

      {/* Favorites */}
      {favoriteContacts.length > 0 && (
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>⭐ Favorites ({favoriteContacts.length})</h3>
          <div style={styles.contactsList}>
            {favoriteContacts.map(contact => (
              <ContactCard
                key={contact.id}
                contact={contact}
                onEdit={handleEditContact}
                onDelete={handleDeleteContact}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        </div>
      )}

      {/* All Contacts */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>
          👥 All Contacts ({otherContacts.length})
        </h3>
        {otherContacts.length === 0 ? (
          <div style={styles.noContacts}>
            <p>No contacts saved yet. Click "Add Contact" to get started!</p>
          </div>
        ) : (
          <div style={styles.contactsList}>
            {otherContacts.map(contact => (
              <ContactCard
                key={contact.id}
                contact={contact}
                onEdit={handleEditContact}
                onDelete={handleDeleteContact}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ContactCard({ contact, onEdit, onDelete, onToggleFavorite }) {
  return (
    <div style={styles.contactCard}>
      <div style={styles.contactInfo}>
        <h4 style={styles.contactName}>{contact.contactName}</h4>
        {contact.contactEmail && (
          <p style={styles.contactEmail}>📧 {contact.contactEmail}</p>
        )}
        <p style={styles.contactPhone}>📱 {contact.contactPhone}</p>
      </div>

      <div style={styles.contactActions}>
        <button
          style={styles.actionBtn}
          onClick={() => onToggleFavorite(contact)}
          title={contact.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          {contact.isFavorite ? <FaStar style={{ color: '#ffc107' }} /> : <FaRegStar />}
        </button>
        <button
          style={styles.actionBtn}
          onClick={() => onEdit(contact)}
          title="Edit"
        >
          <FaEdit />
        </button>
        <button
          style={{ ...styles.actionBtn, color: '#ff6b6b' }}
          onClick={() => onDelete(contact.id)}
          title="Delete"
        >
          <FaTrash />
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: '20px',
    maxWidth: '900px',
    margin: '0 auto'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '30px',
    paddingBottom: '15px',
    borderBottom: '2px solid #e0e7ff'
  },
  addBtn: {
    background: '#4a69bd',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    transition: 'all 0.3s'
  },
  loadingBox: {
    textAlign: 'center',
    padding: '40px',
    background: 'white',
    borderRadius: '12px'
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid #e0e0e0',
    borderTop: '4px solid #4a69bd',
    borderRadius: '50%',
    margin: '0 auto 15px',
    animation: 'spin 1s linear infinite'
  },
  formContainer: {
    background: '#f0f4ff',
    padding: '20px',
    borderRadius: '12px',
    marginBottom: '20px',
    border: '1px solid #dde5ff'
  },
  formTitle: {
    margin: '0 0 20px 0',
    color: '#333',
    fontSize: '1rem'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px'
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column'
  },
  input: {
    padding: '10px 15px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    fontSize: '0.95rem',
    fontFamily: 'inherit',
    marginTop: '5px'
  },
  formButtons: {
    display: 'flex',
    gap: '10px',
    marginTop: '10px'
  },
  saveBtn: {
    flex: 1,
    padding: '10px',
    background: '#4a69bd',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600'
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
  searchBox: {
    position: 'relative',
    marginBottom: '20px'
  },
  searchIcon: {
    position: 'absolute',
    left: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#999'
  },
  searchInput: {
    width: '100%',
    padding: '10px 12px 10px 35px',
    border: '1px solid #e0e0e0',
    borderRadius: '8px',
    fontSize: '0.95rem'
  },
  section: {
    marginBottom: '30px'
  },
  sectionTitle: {
    margin: '0 0 15px 0',
    fontSize: '1rem',
    fontWeight: '600',
    color: '#333'
  },
  contactsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  noContacts: {
    textAlign: 'center',
    padding: '30px',
    background: 'white',
    borderRadius: '12px',
    color: '#999'
  },
  contactCard: {
    background: 'white',
    padding: '15px',
    borderRadius: '12px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    border: '1px solid #e0e7ff',
    transition: 'all 0.2s',
    boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
  },
  contactInfo: {
    flex: 1
  },
  contactName: {
    margin: 0,
    fontSize: '1rem',
    fontWeight: '600',
    color: '#333'
  },
  contactEmail: {
    margin: '5px 0 0 0',
    fontSize: '0.85rem',
    color: '#666'
  },
  contactPhone: {
    margin: '3px 0 0 0',
    fontSize: '0.85rem',
    color: '#666'
  },
  contactActions: {
    display: 'flex',
    gap: '8px'
  },
  actionBtn: {
    background: '#e8f0ff',
    border: 'none',
    width: '36px',
    height: '36px',
    borderRadius: '6px',
    cursor: 'pointer',
    color: '#4a69bd',
    fontSize: '1rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s'
  }
};

export default ContactManager;