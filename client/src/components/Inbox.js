import React, { useState, useEffect } from 'react';
import { FaTimes } from 'react-icons/fa';
// import '../styles/Inbox.css';

function Inbox({ user, socket, onClose }) {
  const [activeTab, setActiveTab] = useState('received');
  const [files, setFiles] = useState([]);

  useEffect(() => {
    // Fetch files from backend
    // For now, using mock data
    setFiles([
      {
        id: 1,
        name: 'Project_Proposal.pdf',
        sender: 'Alice Green',
        type: 'pdf',
        icon: '📄'
      },
      {
        id: 2,
        name: 'Meeting_Notes.docx',
        sender: 'Bob Smith',
        type: 'doc',
        icon: '📝'
      },
      {
        id: 3,
        name: 'Final_Report.pptx',
        sender: 'Charlie Davis',
        type: 'ppt',
        icon: '🎨'
      }
    ]);
  }, []);

  return (
    <div className="inbox-panel">
      <div className="inbox-header">
        <h3>📥 Inbox</h3>
        <button className="close-btn" onClick={onClose}>
          <FaTimes />
        </button>
      </div>

      <div className="inbox-tabs">
        <button
          className={`inbox-tab ${activeTab === 'received' ? 'active' : ''}`}
          onClick={() => setActiveTab('received')}
        >
          Received
        </button>
        <button
          className={`inbox-tab ${activeTab === 'sent' ? 'active' : ''}`}
          onClick={() => setActiveTab('sent')}
        >
          Sent
        </button>
      </div>

      <div className="files-list">
        {files.map(file => (
          <div key={file.id} className="file-item">
            <div className="file-icon" style={{
              background: file.type === 'pdf' ? '#ffcccc' :
                         file.type === 'doc' ? '#ccddff' :
                         file.type === 'ppt' ? '#ffeecc' : '#e0e0e0'
            }}>
              {file.icon}
            </div>
            <div className="file-info">
              <p className="file-name">{file.name}</p>
              <p className="file-sender">{file.sender}</p>
            </div>
            <a href="#" className="download-link">⬇️</a>
          </div>
        ))}
      </div>

      <button className="send-file-btn">Select Files...</button>
      <button className="send-file-btn">SEND FILE</button>
    </div>
  );
}

export default Inbox;