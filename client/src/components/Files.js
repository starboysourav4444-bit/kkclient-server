import React, { useState } from 'react';
import { FaFile, FaFilePdf, FaFileWord, FaFileExcel, FaFileVideo, FaTrash, FaDownload } from 'react-icons/fa';

function Files({ user }) {
  const [files] = useState([
    {
      id: 1,
      name: 'Project_Proposal.pdf',
      type: 'pdf',
      size: '2.4 MB',
      uploadedBy: 'You',
      uploadedAt: '2024-04-12',
      icon: '📄'
    },
    {
      id: 2,
      name: 'Meeting_Notes.docx',
      type: 'doc',
      size: '1.2 MB',
      uploadedBy: 'John Doe',
      uploadedAt: '2024-04-11',
      icon: '📝'
    },
    {
      id: 3,
      name: 'Budget_2024.xlsx',
      type: 'excel',
      size: '0.8 MB',
      uploadedBy: 'Jane Smith',
      uploadedAt: '2024-04-10',
      icon: '📊'
    }
  ]);

  const getFileIcon = (type) => {
    switch (type) {
      case 'pdf':
        return <FaFilePdf />;
      case 'doc':
        return <FaFileWord />;
      case 'excel':
        return <FaFileExcel />;
      case 'video':
        return <FaFileVideo />;
      default:
        return <FaFile />;
    }
  };

  const getFileColor = (type) => {
    switch (type) {
      case 'pdf':
        return '#ff6b6b';
      case 'doc':
        return '#4a69bd';
      case 'excel':
        return '#4caf50';
      case 'video':
        return '#ff9800';
      default:
        return '#999';
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2>📁 Files</h2>
        <button style={styles.uploadBtn}>
          + Upload File
        </button>
      </div>

      <div style={styles.filesList}>
        {files.length === 0 ? (
          <div style={styles.noFiles}>
            <p>No files yet</p>
          </div>
        ) : (
          files.map(file => (
            <div key={file.id} style={styles.fileItem}>
              <div 
                style={{
                  ...styles.fileIcon,
                  color: getFileColor(file.type)
                }}
              >
                {getFileIcon(file.type)}
              </div>

              <div style={styles.fileInfo}>
                <h3 style={styles.fileName}>{file.name}</h3>
                <div style={styles.fileDetails}>
                  <span>{file.size}</span>
                  <span>•</span>
                  <span>By {file.uploadedBy}</span>
                  <span>•</span>
                  <span>{file.uploadedAt}</span>
                </div>
              </div>

              <div style={styles.fileActions}>
                <button style={styles.actionBtn} title="Download">
                  <FaDownload />
                </button>
                <button style={{ ...styles.actionBtn, color: '#ff6b6b' }} title="Delete">
                  <FaTrash />
                </button>
              </div>
            </div>
          ))
        )}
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
    marginBottom: '20px',
    paddingBottom: '15px',
    borderBottom: '2px solid #e0e7ff'
  },
  uploadBtn: {
    background: '#4a69bd',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600'
  },
  filesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  noFiles: {
    textAlign: 'center',
    padding: '40px',
    color: '#999'
  },
  fileItem: {
    background: 'white',
    padding: '15px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    border: '1px solid #e0e7ff'
  },
  fileIcon: {
    fontSize: '2rem',
    flexShrink: 0
  },
  fileInfo: {
    flex: 1
  },
  fileName: {
    margin: '0 0 5px 0',
    fontSize: '1rem',
    fontWeight: '600'
  },
  fileDetails: {
    fontSize: '0.85rem',
    color: '#999',
    display: 'flex',
    gap: '8px'
  },
  fileActions: {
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
    justifyContent: 'center'
  }
};

export default Files;