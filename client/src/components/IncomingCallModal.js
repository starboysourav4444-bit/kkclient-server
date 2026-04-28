import React, { useState, useEffect } from 'react';

function IncomingCallModal({ callData, onAccept, onReject }) {
  const [rings, setRings] = useState(0);

  useEffect(() => {
    // Ringing animation - pulse every 1 second
    const interval = setInterval(() => {
      setRings(prev => (prev + 1) % 4);
    }, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={styles.overlay}>
      {/* Ringing animation rings */}
      {[0, 1, 2].map(i => (
        <div
          key={i}
          style={{
            ...styles.ring,
            animation: `ring 2s ease-out infinite`,
            animationDelay: `${i * 0.6}s`,
            opacity: rings % 2 === 0 ? 1 : 0.3
          }}
        />
      ))}

      {/* Modal container */}
      <div style={styles.modalContainer}>
        {/* Caller avatar */}
        <div style={styles.avatarContainer}>
          <img
            src={callData.senderAvatar || '👤'}
            alt={callData.callerName}
            style={styles.avatar}
          />
          <div style={styles.statusDot} />
        </div>

        {/* Caller info */}
        <h2 style={styles.callerName}>{callData.callerName}</h2>
        
        <div style={styles.callTypeContainer}>
          <span style={styles.callType}>
            {callData.callType === 'video' ? '📹 Video Call' : '🎤 Voice Call'}
          </span>
        </div>

        {/* Ringing text */}
        <p style={styles.ringingText}>
          <span style={{ animation: 'blink 1.4s infinite' }}>●</span>
          <span style={{ animation: 'blink 1.4s infinite 0.2s', marginLeft: '5px' }}>●</span>
          <span style={{ animation: 'blink 1.4s infinite 0.4s', marginLeft: '5px' }}>●</span>
          <span style={{ marginLeft: '8px' }}>Ringing...</span>
        </p>

        {/* Accept/Reject buttons */}
        <div style={styles.buttonContainer}>
          <button
            style={styles.rejectBtn}
            onClick={onReject}
            title="Reject call"
          >
            <span style={styles.btnIcon}>✕</span>
            <span>Reject</span>
          </button>

          <button
            style={styles.acceptBtn}
            onClick={onAccept}
            title="Accept call"
          >
            <span style={styles.btnIcon}>✓</span>
            <span>Accept</span>
          </button>
        </div>

        {/* Caller email */}
        <p style={styles.callerEmail}>{callData.senderEmail || 'user@example.com'}</p>
      </div>

      {/* CSS Animations */}
      <style>{`
        @keyframes slideUp {
          from {
            transform: translateY(100px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        @keyframes ring {
          0% {
            width: 50px;
            height: 50px;
            opacity: 1;
          }
          100% {
            width: 150px;
            height: 150px;
            opacity: 0;
          }
        }

        @keyframes blink {
          0%, 20%, 50%, 80%, 100% {
            opacity: 1;
          }
          40% {
            opacity: 0.3;
          }
          60% {
            opacity: 0.5;
          }
        }

        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.05);
          }
        }
      `}</style>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    background: 'rgba(0, 0, 0, 0.7)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    backdropFilter: 'blur(5px)',
  },

  ring: {
    position: 'absolute',
    border: '2px solid rgba(100, 200, 255, 0.5)',
    borderRadius: '50%',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
  },

  modalContainer: {
    background: 'white',
    borderRadius: '20px',
    padding: '40px',
    textAlign: 'center',
    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
    width: '90%',
    maxWidth: '400px',
    animation: 'slideUp 0.4s ease-out',
    position: 'relative',
    zIndex: 10000,
  },

  avatarContainer: {
    position: 'relative',
    marginBottom: '20px',
    display: 'flex',
    justifyContent: 'center',
  },

  avatar: {
    width: '100px',
    height: '100px',
    borderRadius: '50%',
    objectFit: 'cover',
    border: '4px solid #4a69bd',
    boxShadow: '0 4px 15px rgba(74, 105, 189, 0.3)',
  },

  statusDot: {
    position: 'absolute',
    bottom: '10px',
    right: '10px',
    width: '20px',
    height: '20px',
    backgroundColor: '#4caf50',
    borderRadius: '50%',
    border: '3px solid white',
    animation: 'pulse 2s ease-in-out infinite',
  },

  callerName: {
    margin: '20px 0 10px 0',
    fontSize: '1.8rem',
    fontWeight: '700',
    color: '#333',
    letterSpacing: '0.5px',
  },

  callTypeContainer: {
    marginBottom: '15px',
  },

  callType: {
    display: 'inline-block',
    background: '#f0f4ff',
    color: '#4a69bd',
    padding: '8px 16px',
    borderRadius: '20px',
    fontSize: '1rem',
    fontWeight: '600',
    letterSpacing: '0.3px',
  },

  ringingText: {
    margin: '20px 0',
    fontSize: '1.1rem',
    color: '#666',
    fontWeight: '500',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },

  buttonContainer: {
    display: 'flex',
    gap: '15px',
    marginTop: '30px',
    justifyContent: 'center',
  },

  rejectBtn: {
    background: '#ff6b6b',
    color: 'white',
    border: 'none',
    padding: '15px 30px',
    borderRadius: '50px',
    fontSize: '1rem',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    boxShadow: '0 4px 12px rgba(255, 107, 107, 0.3)',
    width: '140px',
    justifyContent: 'center',
  },

  acceptBtn: {
    background: '#4caf50',
    color: 'white',
    border: 'none',
    padding: '15px 30px',
    borderRadius: '50px',
    fontSize: '1rem',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    boxShadow: '0 4px 12px rgba(76, 175, 80, 0.3)',
    width: '140px',
    justifyContent: 'center',
  },

  btnIcon: {
    fontSize: '1.3rem',
    fontWeight: 'bold',
  },

  callerEmail: {
    margin: '15px 0 0 0',
    fontSize: '0.9rem',
    color: '#999',
    fontStyle: 'italic',
  },
};

export default IncomingCallModal;