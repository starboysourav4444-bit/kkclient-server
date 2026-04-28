import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import '../styles/VideoCall.css';

const VideoCall = ({ userId, userName }) => {
  const [socket, setSocket] = useState(null);
  const [incomingCall, setIncomingCall] = useState(null);
  const [activeCall, setActiveCall] = useState(null);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [callDuration, setCallDuration] = useState(0);
  
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const localStreamRef = useRef(null);
  const remoteStreamRef = useRef(null);
  const callTimerRef = useRef(null);

  // Initialize Socket Connection
  useEffect(() => {
    const newSocket = io('http://localhost:3001');

    // Incoming voice call
    newSocket.on('incoming_voice_call', (data) => {
      console.log(`📞 Incoming voice call from ${data.callerName}`);
      setIncomingCall({ ...data, type: 'voice' });
    });

    // Incoming video call
    newSocket.on('incoming_video_call', (data) => {
      console.log(`📹 Incoming video call from ${data.callerName}`);
      setIncomingCall({ ...data, type: 'video' });
    });

    // Call accepted by other user
    newSocket.on('call_accepted', async (data) => {
      console.log(`✅ Call accepted by ${data.acceptorName}`);
      setActiveCall(data);
      
      // If it's a video call, start streaming video
      if (data.callType === 'video') {
        await startVideoStream(newSocket);
      } else {
        // Voice call - start audio only
        await startAudioStream(newSocket);
      }

      // Start call timer
      startCallTimer();
    });

    // Call rejected
    newSocket.on('call_rejected', (data) => {
      console.log(`❌ Call rejected by ${data.rejectorName}`);
      setActiveCall(null);
      setIncomingCall(null);
      alert(`Call rejected by ${data.rejectorName}`);
    });

    // Call ended
    newSocket.on('call_ended', (data) => {
      console.log(`📴 Call ended - Duration: ${data.duration}s`);
      endCallLocally();
      setActiveCall(null);
      alert(`Call ended. Duration: ${Math.floor(data.duration / 60)}m ${data.duration % 60}s`);
    });

    // Audio toggled
    newSocket.on('user_audio_toggled', (data) => {
      console.log(`🔊 ${data.userName} ${data.audioEnabled ? 'unmuted' : 'muted'} audio`);
    });

    // Video toggled
    newSocket.on('user_video_toggled', (data) => {
      console.log(`📹 ${data.userName} ${data.videoEnabled ? 'enabled' : 'disabled'} video`);
    });

    setSocket(newSocket);

    return () => newSocket.close();
  }, []);

  // Start video stream (for video calls)
  const startVideoStream = async (socket) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          width: { ideal: 1280 }, 
          height: { ideal: 720 }
        },
        audio: true
      });

      localStreamRef.current = stream;

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      // Send video stream to server (which relays to other user)
      // In production, you might use a more efficient method like WebRTC data channels
      console.log('📹 Video stream started');

      // Simulate video data being sent (in real app, use MediaRecorder or canvas)
      stream.getTracks().forEach(track => {
        console.log(`✅ ${track.kind} track started`);
      });

    } catch (error) {
      console.error('❌ Error accessing camera:', error);
      alert('Unable to access camera. Please check permissions.');
    }
  };

  // Start audio stream (for voice calls)
  const startAudioStream = async (socket) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: false
      });

      localStreamRef.current = stream;
      console.log('🎤 Audio stream started');

      stream.getTracks().forEach(track => {
        console.log(`✅ ${track.kind} track started`);
      });

    } catch (error) {
      console.error('❌ Error accessing microphone:', error);
      alert('Unable to access microphone. Please check permissions.');
    }
  };

  // Accept incoming call
  const acceptCall = async () => {
    if (!socket || !incomingCall) return;

    setActiveCall(incomingCall);

    // Emit acceptance through server
    socket.emit('accept_call', {
      callId: incomingCall.callId,
      callerId: incomingCall.callerId
    });

    // Start streaming based on call type
    if (incomingCall.type === 'video') {
      await startVideoStream(socket);
    } else {
      await startAudioStream(socket);
    }

    setIncomingCall(null);
    startCallTimer();
    
    console.log(`✅ Accepted ${incomingCall.type} call from ${incomingCall.callerName}`);
  };

  // Reject incoming call
  const rejectCall = () => {
    if (!socket || !incomingCall) return;

    socket.emit('reject_call', {
      callId: incomingCall.callId,
      callerId: incomingCall.callerId
    });

    setIncomingCall(null);
    console.log('❌ Call rejected');
  };

  // End call
  const endCall = () => {
    if (!socket || !activeCall) return;

    // Send end call through server
    socket.emit('end_call', {
      callId: activeCall.callId,
      otherUserId: activeCall.acceptorId || activeCall.callerId
    });

    endCallLocally();
  };

  // Stop all media tracks
  const endCallLocally = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
    }

    if (remoteStreamRef.current) {
      remoteStreamRef.current.getTracks().forEach(track => track.stop());
    }

    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }

    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
    }

    if (callTimerRef.current) {
      clearInterval(callTimerRef.current);
    }

    setCallDuration(0);
    setActiveCall(null);
    setIsAudioEnabled(true);
    setIsVideoEnabled(true);
  };

  // Call timer
  const startCallTimer = () => {
    let duration = 0;
    callTimerRef.current = setInterval(() => {
      duration++;
      setCallDuration(duration);
    }, 1000);
  };

  // Format duration
  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Toggle audio
  const toggleAudio = () => {
    if (localStreamRef.current) {
      const audioTracks = localStreamRef.current.getAudioTracks();
      audioTracks.forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsAudioEnabled(!isAudioEnabled);

      if (socket && activeCall) {
        socket.emit('toggle_audio', {
          callId: activeCall.callId,
          audioEnabled: !isAudioEnabled
        });
      }
    }
  };

  // Toggle video
  const toggleVideo = () => {
    if (localStreamRef.current) {
      const videoTracks = localStreamRef.current.getVideoTracks();
      videoTracks.forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsVideoEnabled(!isVideoEnabled);

      if (socket && activeCall) {
        socket.emit('toggle_video', {
          callId: activeCall.callId,
          videoEnabled: !isVideoEnabled
        });
      }
    }
  };

  return (
    <div className="video-call-container">
      {/* INCOMING CALL MODAL */}
      {incomingCall && (
        <div className="incoming-call-modal">
          <div className="call-modal-content">
            <div className="caller-avatar">{incomingCall.callerName.charAt(0).toUpperCase()}</div>
            <h2>{incomingCall.callerName}</h2>
            <p>{incomingCall.type === 'video' ? '📹 Video Call' : '📞 Voice Call'}</p>
            <p className="calling-text">is calling...</p>
            
            <div className="modal-buttons">
              <button className="btn-accept" onClick={acceptCall}>
                ✓ Accept
              </button>
              <button className="btn-reject" onClick={rejectCall}>
                ✕ Reject
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ACTIVE CALL WINDOW */}
      {activeCall && (
        <div className="call-window">
          {/* Call Type Indicator */}
          <div className="call-type-indicator">
            {activeCall.callType === 'video' ? '📹 Video Call' : '📞 Voice Call'} 
            with {activeCall.acceptorName || activeCall.callerName}
          </div>

          {/* Video/Audio Display */}
          <div className="media-container">
            {activeCall.callType === 'video' ? (
              <>
                {/* Remote Video */}
                <video 
                  ref={remoteVideoRef} 
                  autoPlay 
                  playsInline 
                  className="remote-video"
                  onLoadedMetadata={() => console.log('📺 Remote video loaded')}
                />

                {/* Local Video (Picture-in-Picture) */}
                <video 
                  ref={localVideoRef} 
                  autoPlay 
                  muted 
                  playsInline 
                  className="local-video"
                  onLoadedMetadata={() => console.log('📷 Local video loaded')}
                />
              </>
            ) : (
              /* Voice Call UI */
              <div className="voice-call-ui">
                <div className="voice-avatar">
                  {(activeCall.acceptorName || activeCall.callerName).charAt(0).toUpperCase()}
                </div>
                <h2>{activeCall.acceptorName || activeCall.callerName}</h2>
                <p className="call-status">🟢 Connected</p>
              </div>
            )}
          </div>

          {/* Call Controls */}
          <div className="call-controls">
            <div className="call-timer">
              ⏱️ {formatDuration(callDuration)}
            </div>

            <div className="control-buttons">
              <button 
                className={`btn-control ${!isAudioEnabled ? 'disabled' : ''}`}
                onClick={toggleAudio}
                title={isAudioEnabled ? 'Mute' : 'Unmute'}
              >
                {isAudioEnabled ? '🎤' : '🔇'}
              </button>

              {activeCall.callType === 'video' && (
                <button 
                  className={`btn-control ${!isVideoEnabled ? 'disabled' : ''}`}
                  onClick={toggleVideo}
                  title={isVideoEnabled ? 'Stop Video' : 'Start Video'}
                >
                  {isVideoEnabled ? '📹' : '📷'}
                </button>
              )}

              <button 
                className="btn-end-call" 
                onClick={endCall}
                title="End Call"
              >
                📴 End Call
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoCall;
