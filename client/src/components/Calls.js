import React, { useState, useEffect } from 'react';
import { FaPhone, FaVideo, FaTrash, FaClock, FaDownload } from 'react-icons/fa';

const getServerURL = () => {
  return `http://${window.location.hostname}:5001`;
};

function Calls({ user }) {
  const [calls, setCalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, incoming, outgoing

  useEffect(() => {
    fetchCallHistory();
  }, [user]);

  const fetchCallHistory = async () => {
    try {
      setLoading(true);
      const serverURL = getServerURL();
      console.log('📞 Fetching call history...');

      const response = await fetch(`${serverURL}/api/calls/${user.id}`);
      const data = await response.json();

      console.log('✅ Call history loaded:', data.length, 'calls');
      setCalls(data);
    } catch (err) {
      console.error('❌ Error fetching calls:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '0s';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  };

  const getCallIcon = (type) => {
    return type === 'video' ? <FaVideo /> : <FaPhone />;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'accepted':
        return '#4caf50';
      case 'rejected':
        return '#ff6b6b';
      case 'missed':
        return '#ffc107';
      case 'ended':
        return '#4a69bd';
      default:
        return '#999';
    }
  };

  const getCallDirection = (call) => {
    if (call.caller === user.id) {
      return 'outgoing';
    } else {
      return 'incoming';
    }
  };

  const filteredCalls = calls.filter(call => {
    if (filter === 'incoming') return getCallDirection(call) === 'incoming';
    if (filter === 'outgoing') return getCallDirection(call) === 'outgoing';
    return true;
  });

  const handleDeleteCall = (callId) => {
    setCalls(calls.filter(c => c.id !== callId));
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loadingBox}>
          <div style={styles.spinner}></div>
          <p>Loading call history...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2>📞 Call History</h2>
        <p style={styles.subtext}>View all your calls</p>
      </div>

      {/* Filter Buttons */}
      <div style={styles.filterContainer}>
        <button
          style={{
            ...styles.filterBtn,
            background: filter === 'all' ? '#4a69bd' : '#e0e0e0',
            color: filter === 'all' ? 'white' : '#333'
          }}
          onClick={() => setFilter('all')}
        >
          All Calls ({calls.length})
        </button>
        <button
          style={{
            ...styles.filterBtn,
            background: filter === 'incoming' ? '#4a69bd' : '#e0e0e0',
            color: filter === 'incoming' ? 'white' : '#333'
          }}
          onClick={() => setFilter('incoming')}
        >
          📥 Incoming ({calls.filter(c => getCallDirection(c) === 'incoming').length})
        </button>
        <button
          style={{
            ...styles.filterBtn,
            background: filter === 'outgoing' ? '#4a69bd' : '#e0e0e0',
            color: filter === 'outgoing' ? 'white' : '#333'
          }}
          onClick={() => setFilter('outgoing')}
        >
          📤 Outgoing ({calls.filter(c => getCallDirection(c) === 'outgoing').length})
        </button>
      </div>

      {/* Calls List */}
      <div style={styles.callsList}>
        {filteredCalls.length === 0 ? (
          <div style={styles.noData}>
            <FaClock style={styles.noDataIcon} />
            <p>No calls yet</p>
          </div>
        ) : (
          filteredCalls.map(call => {
            const isIncoming = getCallDirection(call) === 'incoming';
            const contactName = isIncoming ? call.callerName : call.receiverName;
            const contactAvatar = isIncoming ? call.callerAvatar : call.receiverAvatar;

            return (
              <div key={call.id} style={styles.callItem}>
                <div style={styles.callIcon}>
                  <span style={{ color: getStatusColor(call.status) }}>
                    {getCallIcon(call.callType)}
                  </span>
                </div>

                <div style={styles.callInfo}>
                  <div style={styles.callHeader}>
                    <h3 style={styles.contactName}>{contactName}</h3>
                    <span
                      style={{
                        ...styles.status,
                        color: getStatusColor(call.status)
                      }}
                    >
                      {call.status}
                    </span>
                  </div>

                  <div style={styles.callDetails}>
                    <span style={styles.callType}>
                      {call.callType === 'video' ? '📹 Video' : '🎤 Audio'}
                    </span>
                    <span style={styles.duration}>
                      ⏱️ {formatDuration(call.duration || 0)}
                    </span>
                    <span style={styles.direction}>
                      {isIncoming ? '📥 Incoming' : '📤 Outgoing'}
                    </span>
                  </div>

                  <p style={styles.timestamp}>
                    {formatDate(call.createdAt)}
                  </p>
                </div>

                <div style={styles.callActions}>
                  <button
                    style={styles.actionBtn}
                    title="Download"
                  >
                    <FaDownload />
                  </button>
                  <button
                    style={{ ...styles.actionBtn, color: '#ff6b6b' }}
                    onClick={() => handleDeleteCall(call.id)}
                    title="Delete"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Statistics */}
      {calls.length > 0 && (
        <div style={styles.stats}>
          <div style={styles.statItem}>
            <span style={styles.statLabel}>Total Calls:</span>
            <span style={styles.statValue}>{calls.length}</span>
          </div>
          <div style={styles.statItem}>
            <span style={styles.statLabel}>Incoming:</span>
            <span style={styles.statValue}>
              {calls.filter(c => getCallDirection(c) === 'incoming').length}
            </span>
          </div>
          <div style={styles.statItem}>
            <span style={styles.statLabel}>Outgoing:</span>
            <span style={styles.statValue}>
              {calls.filter(c => getCallDirection(c) === 'outgoing').length}
            </span>
          </div>
          <div style={styles.statItem}>
            <span style={styles.statLabel}>Completed:</span>
            <span style={styles.statValue}>
              {calls.filter(c => c.status === 'ended').length}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    padding: '20px',
    maxWidth: '1000px',
    margin: '0 auto'
  },
  header: {
    marginBottom: '30px',
    paddingBottom: '15px',
    borderBottom: '2px solid #e0e7ff'
  },
  subtext: {
    margin: '5px 0 0 0',
    color: '#666',
    fontSize: '0.9rem'
  },
  filterContainer: {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px',
    flexWrap: 'wrap'
  },
  filterBtn: {
    padding: '10px 20px',
    border: 'none',
    borderRadius: '20px',
    cursor: 'pointer',
    fontWeight: '600',
    transition: 'all 0.3s',
    fontSize: '0.9rem'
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
  noData: {
    textAlign: 'center',
    padding: '60px 20px',
    background: 'white',
    borderRadius: '12px'
  },
  noDataIcon: {
    fontSize: '3rem',
    color: '#ddd',
    marginBottom: '10px'
  },
  callsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    marginBottom: '20px'
  },
  callItem: {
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
  callIcon: {
    width: '50px',
    height: '50px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #e8f0ff 0%, #ddeeff 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.3rem',
    flexShrink: 0
  },
  callInfo: {
    flex: 1
  },
  callHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px'
  },
  contactName: {
    margin: 0,
    fontSize: '1rem',
    fontWeight: '600',
    color: '#333'
  },
  status: {
    fontSize: '0.8rem',
    fontWeight: '600',
    textTransform: 'capitalize',
    padding: '4px 12px',
    borderRadius: '12px',
    background: 'rgba(0,0,0,0.05)'
  },
  callDetails: {
    display: 'flex',
    gap: '15px',
    fontSize: '0.85rem',
    color: '#666',
    marginBottom: '5px',
    flexWrap: 'wrap'
  },
  callType: {
    background: '#e8f0ff',
    padding: '2px 8px',
    borderRadius: '4px'
  },
  duration: {
    background: '#e8f0ff',
    padding: '2px 8px',
    borderRadius: '4px'
  },
  direction: {
    background: '#f0e8ff',
    padding: '2px 8px',
    borderRadius: '4px'
  },
  timestamp: {
    margin: 0,
    fontSize: '0.8rem',
    color: '#999'
  },
  callActions: {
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
  },
  stats: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '15px',
    padding: '20px',
    background: 'linear-gradient(135deg, #e8f0ff 0%, #f0f4ff 100%)',
    borderRadius: '12px',
    border: '1px solid #dde5ff'
  },
  statItem: {
    textAlign: 'center'
  },
  statLabel: {
    display: 'block',
    fontSize: '0.9rem',
    color: '#666',
    marginBottom: '5px'
  },
  statValue: {
    display: 'block',
    fontSize: '1.8rem',
    fontWeight: 'bold',
    color: '#4a69bd'
  }
};

export default Calls;