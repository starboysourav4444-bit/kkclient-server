import React, { useState, useEffect, useRef } from 'react';
import '../styles/FileShare.css';

export default function FileShare({ socket, currentUser, selectedUser, onFileSend }) {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchFiles();

    socket?.on('file-received', (data) => {
      console.log('File received:', data);
      fetchFiles();
      showSuccess('File received!');
    });

    return () => socket?.off('file-received');
  }, [socket, selectedUser]);

  const fetchFiles = async () => {
    try {
      const response = await fetch(`http://localhost:5001/api/files/${currentUser.id}`);
      if (!response.ok) throw new Error('Failed to fetch files');
      
      const data = await response.json();
      setFiles(data || []);
    } catch (err) {
      console.error('Error fetching files:', err);
      setError('Error loading files');
    }
  };

  const showSuccess = (message) => {
    setSuccess(message);
    setTimeout(() => setSuccess(false), 3000);
  };

  const showError = (message) => {
    setError(message);
    setTimeout(() => setError(false), 3000);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file size (100MB max)
      if (file.size > 100 * 1024 * 1024) {
        showError('File size exceeds 100MB limit');
        return;
      }
      uploadFile(file);
    }
  };

  const uploadFile = async (file) => {
    try {
      setUploading(true);
      setUploadProgress(0);
      setError(null);

      const formData = new FormData();
      formData.append('file', file);
      formData.append('senderId', currentUser.id);
      formData.append('receiverId', selectedUser.id);
      formData.append('senderName', currentUser.name);

      const xhr = new XMLHttpRequest();

      // Track upload progress
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percentComplete = (e.loaded / e.total) * 100;
          setUploadProgress(percentComplete);
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status === 201) {
          const result = JSON.parse(xhr.responseText);

          if (result.success) {
            setFiles([...files, result.data]);

            // Notify receiver via socket
            socket?.emit('file-shared', {
              receiverId: selectedUser.id,
              fileId: result.data.id,
              filename: result.data.filename,
              senderId: currentUser.id,
              senderName: currentUser.name
            });

            showSuccess(`✅ ${file.name} sent successfully!`);
            onFileSend?.(result.data);
            fileInputRef.current.value = '';
          }
        } else {
          showError('Failed to upload file');
        }
      });

      xhr.addEventListener('error', () => {
        showError('Upload failed. Please try again.');
      });

      xhr.open('POST', 'http://localhost:5001/api/upload-file');
      xhr.send(formData);
    } catch (err) {
      console.error('Upload error:', err);
      showError('Error uploading file: ' + err.message);
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDownload = (fileId, filename) => {
    try {
      const link = document.createElement('a');
      link.href = `http://localhost:5001/api/download/${fileId}`;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      showError('Error downloading file');
    }
  };

  const handleDelete = async (fileId) => {
    if (!window.confirm('Delete this file permanently?')) return;

    try {
      const response = await fetch(`http://localhost:5001/api/files/${fileId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setFiles(files.filter(f => f.id !== fileId));
        showSuccess('File deleted');
      } else {
        showError('Failed to delete file');
      }
    } catch (err) {
      showError('Error deleting file: ' + err.message);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const getFileIcon = (mimetype) => {
    if (mimetype.includes('image')) return '🖼️';
    if (mimetype.includes('pdf')) return '📄';
    if (mimetype.includes('word') || mimetype.includes('document')) return '📝';
    if (mimetype.includes('sheet') || mimetype.includes('excel')) return '📊';
    if (mimetype.includes('audio')) return '🎵';
    if (mimetype.includes('video')) return '🎬';
    if (mimetype.includes('zip') || mimetype.includes('archive')) return '📦';
    if (mimetype.includes('text')) return '📋';
    return '📎';
  };

  const getFileTypeLabel = (mimetype) => {
    if (mimetype.includes('image')) return 'Image';
    if (mimetype.includes('pdf')) return 'PDF';
    if (mimetype.includes('word')) return 'Document';
    if (mimetype.includes('sheet')) return 'Spreadsheet';
    if (mimetype.includes('audio')) return 'Audio';
    if (mimetype.includes('video')) return 'Video';
    if (mimetype.includes('text')) return 'Text';
    return 'File';
  };

  // Filter files for current chat
  const chatFiles = files.filter(f => 
    (f.senderId === currentUser.id && f.receiverId === selectedUser.id) ||
    (f.senderId === selectedUser.id && f.receiverId === currentUser.id)
  );

  return (
    <div className="file-share">
      {/* Error Message */}
      {error && (
        <div className="alert alert-error">
          <span>❌ {error}</span>
          <button onClick={() => setError(null)}>✕</button>
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="alert alert-success">
          <span>{success}</span>
          <button onClick={() => setSuccess(false)}>✕</button>
        </div>
      )}

      {/* Upload Area */}
      <div className="file-upload-area">
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileSelect}
          hidden
          disabled={uploading}
        />

        <button
          className="upload-btn"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          title="Upload a file"
        >
          <span className="upload-icon">📤</span>
          <span>
            {uploading ? `Uploading... ${uploadProgress.toFixed(0)}%` : 'Upload File'}
          </span>
        </button>

        <p className="file-info">
          📎 Max size: 100MB | Supported: Images, PDF, Documents, Audio, Video
        </p>

        {uploading && (
          <div className="progress-bar">
            <div 
              className="progress-fill"
              style={{ width: `${uploadProgress}%` }}
            ></div>
            <span className="progress-text">{uploadProgress.toFixed(0)}%</span>
          </div>
        )}
      </div>

      {/* Files List */}
      {chatFiles.length > 0 && (
        <div className="files-list">
          <h4>📁 Shared Files ({chatFiles.length})</h4>
          
          <div className="files-grid">
            {chatFiles.map(file => (
              <div key={file.id} className="file-item">
                {/* File Icon and Type */}
                <div className="file-icon-section">
                  <span className="file-icon">{getFileIcon(file.filetype)}</span>
                  <span className="file-type">{getFileTypeLabel(file.filetype)}</span>
                </div>

                {/* File Info */}
                <div className="file-info-section">
                  <h5 className="filename" title={file.filename}>
                    {file.filename}
                  </h5>
                  <div className="file-meta">
                    <span className="file-size">
                      💾 {formatFileSize(file.filesize)}
                    </span>
                    <span className="file-sender">
                      {file.senderId === currentUser.id ? '📤 You sent' : '📥 Received from'} {file.senderName}
                    </span>
                  </div>
                  <div className="file-date">
                    🕐 {new Date(file.uploadedAt).toLocaleString()}
                  </div>
                </div>

                {/* Actions */}
                <div className="file-actions">
                  <button
                    className="action-btn download-btn"
                    onClick={() => handleDownload(file.id, file.filename)}
                    title="Download file"
                  >
                    ⬇️
                  </button>
                  {file.senderId === currentUser.id && (
                    <button
                      className="action-btn delete-btn"
                      onClick={() => handleDelete(file.id)}
                      title="Delete file"
                    >
                      🗑️
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {chatFiles.length === 0 && !uploading && (
        <div className="empty-state">
          <p>📁 No files shared yet</p>
          <small>Upload or share files with {selectedUser.name}</small>
        </div>
      )}
    </div>
  );
}