import React, { useState, useEffect } from 'react';
// import '../styles/Contacts.css';

function Contacts({ user, socket, onSelectContact, selectedContact }) {
  const [contacts, setContacts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/users');
      const data = await response.json();
      // Filter out current user
      const filtered = data.filter(u => u.id !== user?.id);
      setContacts(filtered);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching contacts:', err);
      setLoading(false);
    }
  };

  const filteredContacts = contacts.filter(contact =>
    contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="contacts-container">
      <div className="contacts-header">
        <h3>Contacts</h3>
      </div>

      <div className="search-box-container">
        <input
          type="text"
          className="search-box"
          placeholder="Search contacts..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="contacts-list">
        {loading ? (
          <div className="loading">Loading contacts...</div>
        ) : filteredContacts.length === 0 ? (
          <div className="no-contacts">No contacts found</div>
        ) : (
          filteredContacts.map(contact => (
            <div
              key={contact.id}
              className={`contact-item ${selectedContact?.id === contact.id ? 'active' : ''}`}
              onClick={() => onSelectContact(contact)}
            >
              <img
                src={contact.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${contact.name}`}
                alt={contact.name}
                className="contact-avatar"
              />
              <div className="contact-info">
                <p className="contact-name">{contact.name}</p>
                <p className={`contact-status ${contact.isOnline ? 'status-online' : 'status-offline'}`}>
                  {contact.isOnline ? '🟢 Online' : '⚫ Offline'}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      <button className="start-chat-btn">+ START NEW CHAT</button>
    </div>
  );
}

export default Contacts;