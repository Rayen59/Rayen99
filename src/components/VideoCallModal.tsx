import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Phone, PhoneOff, Mic, MicOff, Video, VideoOff, Volume2, Shield, Sparkles, RefreshCw } from 'lucide-react';

export const VideoCallModal: React.FC = () => {
  const { activeCall, acceptCall, declineCall, endCall } = useApp();

  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [callDuration, setCallDuration] = useState(0);

  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const [hasCameraAccess, setHasCameraAccess] = useState(false);

  // Call duration timer
  useEffect(() => {
    let timer: any = null;
    if (activeCall?.status === 'connected') {
      timer = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    } else {
      setCallDuration(0);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [activeCall?.status]);

  // Request camera stream when call connects
  useEffect(() => {
    let localStream: MediaStream | null = null;
    if (activeCall?.status === 'connected' && activeCall.type === 'video' && !isVideoOff) {
      navigator.mediaDevices
        ?.getUserMedia({ video: true, audio: true })
        .then((stream) => {
          localStream = stream;
          setHasCameraAccess(true);
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = stream;
          }
        })
        .catch(() => {
          setHasCameraAccess(false);
        });
    }

    return () => {
      if (localStream) {
        localStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [activeCall?.status, activeCall?.type, isVideoOff]);

  if (!activeCall) return null;

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // INCOMING CALL CARD
  if (activeCall.status === 'incoming') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in text-white">
        <div className="w-full max-w-sm p-8 rounded-3xl bg-zinc-900 border border-zinc-800 shadow-2xl text-center space-y-6 relative overflow-hidden">
          {/* Animated pulse background glow */}
          <div className="absolute inset-0 bg-sky-500/10 animate-pulse pointer-events-none" />

          <div className="relative">
            <div className="w-24 h-24 mx-auto rounded-full overflow-hidden border-4 border-sky-500/50 shadow-xl mb-4 animate-bounce-short">
              <img
                src={activeCall.callerAvatar}
                alt={activeCall.callerName}
                className="w-full h-full object-cover"
              />
            </div>

            <h2 className="text-lg font-black text-white">{activeCall.callerName}</h2>
            <p className="text-xs text-sky-400 font-medium mt-1 flex items-center justify-center gap-1.5">
              {activeCall.type === 'video' ? <Video className="w-4 h-4" /> : <Phone className="w-4 h-4" />}
              <span>Incoming {activeCall.type === 'video' ? 'Video Call' : 'Audio Call'}...</span>
            </p>
          </div>

          <div className="flex items-center justify-center gap-6 pt-2">
            <button
              onClick={declineCall}
              className="p-4 rounded-full bg-rose-600 hover:bg-rose-700 text-white shadow-lg transition transform hover:scale-110 cursor-pointer"
              title="Decline Call"
            >
              <PhoneOff className="w-6 h-6" />
            </button>

            <button
              onClick={acceptCall}
              className="p-4 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg transition transform hover:scale-110 animate-pulse cursor-pointer"
              title="Accept Call"
            >
              <Phone className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // CALLING / DIALING SCREEN
  if (activeCall.status === 'calling') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in text-white">
        <div className="w-full max-w-sm p-8 rounded-3xl bg-zinc-900 border border-zinc-800 shadow-2xl text-center space-y-6">
          <div className="w-24 h-24 mx-auto rounded-full overflow-hidden border-4 border-sky-500/40 shadow-xl animate-pulse">
            <img
              src={activeCall.targetAvatar}
              alt={activeCall.targetName}
              className="w-full h-full object-cover"
            />
          </div>

          <div>
            <h2 className="text-lg font-bold">{activeCall.targetName}</h2>
            <p className="text-xs text-zinc-400 mt-1 font-mono animate-pulse">
              Calling ({activeCall.type.toUpperCase()})... Waiting for response
            </p>
          </div>

          <button
            onClick={endCall}
            className="w-full py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-lg"
          >
            <PhoneOff className="w-4 h-4" />
            <span>Cancel Call</span>
          </button>
        </div>
      </div>
    );
  }

  // CONNECTED ACTIVE CALL OVERLAY
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-black/95 backdrop-blur-xl animate-fade-in text-white">
      <div className="w-full max-w-4xl h-[90vh] rounded-3xl bg-zinc-950 border border-zinc-800 shadow-2xl flex flex-col overflow-hidden relative">
        {/* Top Floating Header */}
        <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between p-3 rounded-2xl bg-black/60 backdrop-blur-md border border-white/10">
          <div className="flex items-center gap-3">
            <img
              src={activeCall.targetAvatar}
              alt={activeCall.targetName}
              className="w-9 h-9 rounded-full object-cover border border-sky-400"
            />
            <div>
              <p className="text-xs font-bold">{activeCall.targetName}</p>
              <p className="text-[10px] text-emerald-400 flex items-center gap-1 font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>Connected • {formatTime(callDuration)}</span>
              </p>
            </div>
          </div>

          <span className="px-2.5 py-1 rounded-full bg-sky-500/20 text-sky-400 border border-sky-500/30 text-[10px] font-mono font-bold uppercase">
            ⚡ Sub-100ms Stream
          </span>
        </div>

        {/* Main Stage: Remote Stream / Avatar View */}
        <div className="flex-1 relative flex items-center justify-center bg-zinc-900 overflow-hidden">
          {activeCall.type === 'video' && !isVideoOff ? (
            <div className="w-full h-full relative flex items-center justify-center bg-zinc-950">
              {/* Simulated remote high definition stream background */}
              <img
                src={activeCall.targetAvatar}
                alt=""
                className="w-full h-full object-cover opacity-80 blur-sm scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/60" />

              <div className="relative text-center z-10 p-6 space-y-3">
                <img
                  src={activeCall.targetAvatar}
                  alt=""
                  className="w-28 h-28 rounded-full border-4 border-sky-500 mx-auto object-cover shadow-2xl"
                />
                <h3 className="text-lg font-bold">{activeCall.targetName}</h3>
                <p className="text-xs text-sky-300 font-mono">HD Encrypted Stream Active</p>
              </div>
            </div>
          ) : (
            <div className="text-center space-y-4">
              <div className="w-32 h-32 rounded-full border-4 border-sky-500/30 p-1 mx-auto shadow-2xl relative">
                <img
                  src={activeCall.targetAvatar}
                  alt=""
                  className="w-full h-full rounded-full object-cover"
                />
                <span className="absolute inset-0 rounded-full border-2 border-sky-400 animate-ping pointer-events-none opacity-50" />
              </div>
              <div>
                <h3 className="text-lg font-bold">{activeCall.targetName}</h3>
                <p className="text-xs text-zinc-400 font-mono">Audio Call Active ({formatTime(callDuration)})</p>
              </div>
            </div>
          )}

          {/* Picture-in-Picture Local Camera Video Box */}
          {activeCall.type === 'video' && (
            <div className="absolute bottom-20 right-4 w-32 sm:w-44 h-44 sm:h-56 rounded-2xl bg-zinc-950 border-2 border-sky-500/50 overflow-hidden shadow-2xl z-20">
              {hasCameraAccess && !isVideoOff ? (
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover transform -scale-x-100"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center bg-zinc-900">
                  <VideoOff className="w-6 h-6 text-zinc-500 mb-1" />
                  <p className="text-[10px] text-zinc-400">Local Camera Preview</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Control Bar */}
        <div className="p-4 bg-zinc-950 border-t border-zinc-800 flex items-center justify-center gap-4 sm:gap-6 shrink-0 z-30">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className={`p-3.5 rounded-2xl border transition cursor-pointer ${
              isMuted
                ? 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                : 'bg-zinc-800 hover:bg-zinc-700 text-white border-zinc-700'
            }`}
            title={isMuted ? 'Unmute Mic' : 'Mute Mic'}
          >
            {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          {activeCall.type === 'video' && (
            <button
              onClick={() => setIsVideoOff(!isVideoOff)}
              className={`p-3.5 rounded-2xl border transition cursor-pointer ${
                isVideoOff
                  ? 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                  : 'bg-zinc-800 hover:bg-zinc-700 text-white border-zinc-700'
              }`}
              title={isVideoOff ? 'Turn Camera On' : 'Turn Camera Off'}
            >
              {isVideoOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
            </button>
          )}

          <button
            onClick={endCall}
            className="px-6 py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center gap-2 shadow-lg transition cursor-pointer"
          >
            <PhoneOff className="w-5 h-5" />
            <span>End Call</span>
          </button>
        </div>
      </div>
    </div>
  );
};
