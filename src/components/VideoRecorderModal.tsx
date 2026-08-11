import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Video, X, Send, Play, Check, Sparkles, Film } from 'lucide-react';

const SAMPLE_VIDEOS = [
  {
    title: '🎥 Instant Greeting Note',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-woman-talking-on-a-video-call-42866-large.mp4',
    thumb: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300',
  },
  {
    title: '⚡ Sub-100ms Code Demo Video',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-hands-typing-on-a-laptop-4210-large.mp4',
    thumb: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=300',
  },
  {
    title: '🕊️ Freedom Messenger Overview',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-top-view-of-a-man-typing-on-a-laptop-43093-large.mp4',
    thumb: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=300',
  },
];

export const VideoRecorderModal: React.FC = () => {
  const { showVideoRecorder, setShowVideoRecorder, activeChatId, sendMessage, showToast } = useApp();

  const [selectedVideo, setSelectedVideo] = useState(SAMPLE_VIDEOS[0].url);
  const [caption, setCaption] = useState('');

  if (!showVideoRecorder || !activeChatId) return null;

  const handleSendVideo = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(
      activeChatId,
      caption.trim() || '🎥 Video Message Note Attached',
      undefined,
      selectedVideo,
      'video'
    );
    showToast('Video message sent instantly!');
    setShowVideoRecorder(false);
    setCaption('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in text-white">
      <div className="w-full max-w-md p-6 rounded-3xl bg-zinc-900 border border-zinc-800 shadow-2xl space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-xl bg-purple-500/20 text-purple-400">
              <Film className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold">Record & Attach Video Message</h2>
              <p className="text-[11px] text-zinc-400">Send high-quality video clips directly to chat</p>
            </div>
          </div>

          <button
            onClick={() => setShowVideoRecorder(false)}
            className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Video Preview */}
        <div className="rounded-2xl overflow-hidden border border-zinc-800 bg-black aspect-video relative">
          <video
            src={selectedVideo}
            controls
            autoPlay
            loop
            muted
            className="w-full h-full object-cover"
          />
        </div>

        {/* Select Video Sample */}
        <div className="space-y-2">
          <label className="text-[11px] font-semibold text-zinc-400">
            Choose Video Attachment Note:
          </label>
          <div className="grid grid-cols-3 gap-2">
            {SAMPLE_VIDEOS.map((v, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setSelectedVideo(v.url)}
                className={`p-2 rounded-xl border text-left text-[10px] font-medium transition cursor-pointer relative overflow-hidden ${
                  selectedVideo === v.url
                    ? 'border-purple-500 bg-purple-500/10 text-purple-300 ring-2 ring-purple-500/30'
                    : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700'
                }`}
              >
                <div className="font-bold truncate">{v.title}</div>
                {selectedVideo === v.url && (
                  <Check className="w-3 h-3 text-purple-400 absolute top-1 right-1" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Caption & Send Form */}
        <form onSubmit={handleSendVideo} className="space-y-3">
          <input
            type="text"
            placeholder="Add a video caption..."
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-purple-500 text-white"
          />

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-700 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-lg"
          >
            <Send className="w-4 h-4" />
            <span>Send Video Message</span>
          </button>
        </form>
      </div>
    </div>
  );
};
