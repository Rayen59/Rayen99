import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  Send,
  Paperclip,
  Smile,
  Shield,
  Clock,
  CheckCheck,
  Check,
  Lock,
  EyeOff,
  Globe,
  Trash2,
  Reply,
  X,
  Zap,
  Sparkles,
  Key,
  Phone,
  Video,
  Film,
  MessageSquare,
  Plus,
} from 'lucide-react';
import { Message, MessageReply } from '../types';

export const ChatScreen: React.FC = () => {
  const {
    groups,
    messages,
    activeChatId,
    currentUser,
    sendMessage,
    sendReaction,
    deleteMessageGlobal,
    typingUsers,
    setTyping,
    setShowAdminDashboard,
    latencyMs,
    initiateCall,
    setShowVideoRecorder,
    setCurrentView,
    setShowCreateGroup,
  } = useApp();

  const [inputContent, setInputContent] = useState('');
  const [replyingTo, setReplyingTo] = useState<MessageReply | null>(null);
  const [showEmojiBar, setShowEmojiBar] = useState<string | null>(null); // messageId for emoji bar
  const [slowModeCountdown, setSlowModeCountdown] = useState<number>(0);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const activeGroup = groups.find((g) => g.id === activeChatId);
  const activeMessages = activeChatId ? messages[activeChatId] || [] : [];
  const currentTyping = activeChatId ? typingUsers[activeChatId] || [] : [];

  const isAdmin = activeGroup?.createdBy === currentUser.id;

  // Auto-scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages.length, currentTyping.length]);

  // Handle Input typing trigger
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputContent(e.target.value);
    if (activeChatId) {
      if (e.target.value.length > 0) {
        setTyping(activeChatId, true);
      } else {
        setTyping(activeChatId, false);
      }
    }
  };

  const handleSend = () => {
    if (!inputContent.trim() || !activeChatId) return;

    if (slowModeCountdown > 0 && !isAdmin) {
      return;
    }

    sendMessage(activeChatId, inputContent.trim(), replyingTo || undefined);

    setInputContent('');
    setReplyingTo(null);
    if (activeChatId) setTyping(activeChatId, false);

    // Apply slow mode cooldown locally
    if (activeGroup && activeGroup.slowModeSeconds > 0 && !isAdmin) {
      setSlowModeCountdown(activeGroup.slowModeSeconds);
      const timer = setInterval(() => {
        setSlowModeCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!activeGroup) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-[#0d0717] text-white relative">
        {/* Wavegram Speech Bubble Icon */}
        <div className="w-16 h-16 rounded-3xl bg-pink-500/10 text-pink-400 border border-pink-500/20 flex items-center justify-center mb-6 shadow-inner">
          <MessageSquare className="w-8 h-8 fill-pink-500/20" />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">
          No conversations yet.
        </h2>
        <p className="text-sm text-pink-200/60 max-w-xs leading-relaxed">
          Tap <button onClick={() => setCurrentView('people')} className="text-pink-400 font-bold hover:underline cursor-pointer">People</button> to start a DM, or use <button onClick={() => setShowCreateGroup(true)} className="text-pink-400 font-bold hover:underline cursor-pointer">+</button> to create a group.
        </p>

        {/* Floating Action Button (FAB) */}
        <button
          onClick={() => setShowCreateGroup(true)}
          title="Create New Group or Start Chat"
          className="fixed bottom-8 right-8 sm:bottom-10 sm:right-10 w-14 h-14 rounded-full bg-pink-500 hover:bg-pink-600 active:scale-95 text-white shadow-xl shadow-pink-500/40 flex items-center justify-center transition cursor-pointer z-30"
        >
          <Plus className="w-7 h-7" />
        </button>
      </div>
    );
  }

  const quickEmojis = ['🔥', '👍', '❤️', '😂', '🚀', '🛡️', '⚡'];

  return (
    <main
      className="flex-1 flex flex-col h-full relative overflow-hidden"
      style={{
        backgroundColor: 'var(--bg-chat)',
        color: 'var(--text-main)',
      }}
    >
      {/* Active Chat Header */}
      <div
        className="flex items-center justify-between px-4 py-3 border-b shadow-xs z-10 transition-colors"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-color)',
        }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={activeGroup.avatar}
            alt={activeGroup.name}
            className="w-10 h-10 rounded-full object-cover border"
            style={{ borderColor: 'var(--border-color)' }}
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-sm truncate leading-tight">
                {activeGroup.name}
              </h2>

              {activeGroup.privacy === 'public' && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                  🌐 Public
                </span>
              )}
              {activeGroup.privacy === 'private' && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  🔒 Private
                </span>
              )}
              {activeGroup.privacy === 'stealth' && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20">
                  🕵️ Stealth Mode
                </span>
              )}
              {activeGroup.isSecretChat && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20">
                  🔑 E2EE Secret Chat
                </span>
              )}
            </div>

            <p className="text-xs truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>
              {activeGroup.members.length} members • {activeGroup.description}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {activeGroup.members.length === 2 && (
            <div className="flex items-center gap-1.5 mr-1">
              <button
                onClick={() => {
                  const peer = activeGroup.members.find((m) => m !== currentUser.id);
                  if (peer) initiateCall(peer, 'audio');
                }}
                className="p-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 border border-emerald-500/20 transition cursor-pointer"
                title="Audio Call"
              >
                <Phone className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  const peer = activeGroup.members.find((m) => m !== currentUser.id);
                  if (peer) initiateCall(peer, 'video');
                }}
                className="p-2 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/20 transition cursor-pointer"
                title="Video Call"
              >
                <Video className="w-4 h-4" />
              </button>
            </div>
          )}

          {activeGroup.slowModeSeconds > 0 && (
            <div
              className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 font-medium"
              title={`Slow mode limit: ${activeGroup.slowModeSeconds}s between posts`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{activeGroup.slowModeSeconds}s Slowmode</span>
            </div>
          )}

          {isAdmin && (
            <button
              onClick={() => setShowAdminDashboard(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 border border-amber-500/30 text-xs font-semibold transition"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin Suite</span>
            </button>
          )}
        </div>
      </div>

      {/* Secret Chat E2EE Banner */}
      {activeGroup.isSecretChat && (
        <div className="px-4 py-2 bg-purple-950/40 text-purple-300 border-b border-purple-500/30 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-purple-400 shrink-0" />
            <span>
              End-to-End Encrypted Secret Chat. Auto-destruct timer set to{' '}
              <strong>{activeGroup.ttlSeconds || 60}s</strong>.
            </span>
          </div>
          <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-purple-900/60 border border-purple-500/30">
            Key: DH-3072-RSA
          </span>
        </div>
      )}

      {/* Messages Scroll Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {activeMessages.map((msg) => {
          const isSelf = msg.senderId === currentUser.id;
          const isMsgAdmin = activeGroup.createdBy === msg.senderId;

          return (
            <div
              key={msg.id}
              className={`flex items-end gap-2 group ${
                isSelf ? 'flex-row-reverse' : 'flex-row'
              }`}
            >
              {/* Sender Avatar */}
              <img
                src={msg.senderAvatar}
                alt={msg.senderName}
                className="w-8 h-8 rounded-full object-cover shrink-0 border"
                style={{ borderColor: 'var(--border-color)' }}
              />

              {/* Message Content Bubble */}
              <div className={`max-w-[78%] sm:max-w-[65%] relative`}>
                {/* Reply preview if replying */}
                {msg.replyTo && (
                  <div
                    className="text-xs p-2 rounded-t-xl border-l-2 border-sky-400 mb-1 opacity-90"
                    style={{
                      backgroundColor: 'rgba(0,0,0,0.15)',
                    }}
                  >
                    <p className="font-semibold text-sky-400">
                      {msg.replyTo.senderName}
                    </p>
                    <p className="truncate text-[11px]">{msg.replyTo.content}</p>
                  </div>
                )}

                <div
                  className={`p-3 rounded-2xl shadow-xs transition-all relative ${
                    isSelf
                      ? 'rounded-br-xs text-white'
                      : 'rounded-bl-xs'
                  }`}
                  style={{
                    backgroundColor: isSelf
                      ? 'var(--bubble-self)'
                      : 'var(--bubble-peer)',
                    color: isSelf
                      ? 'var(--bubble-self-text)'
                      : 'var(--bubble-peer-text)',
                  }}
                >
                  {/* Sender Name & Role */}
                  {!isSelf && (
                    <div className="flex items-center gap-1.5 mb-1 text-xs font-semibold">
                      <span className="text-sky-400">{msg.senderName}</span>
                      {isMsgAdmin && (
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-400 font-bold">
                          ADMIN
                        </span>
                      )}
                    </div>
                  )}

                  {/* Video / Image / Media Attachment rendering */}
                  {msg.mediaUrl && (
                    <div className="mb-2 rounded-xl overflow-hidden border border-white/20 bg-black/40">
                      {msg.mediaType === 'video' ? (
                        <video
                          src={msg.mediaUrl}
                          controls
                          className="w-full max-h-60 object-cover rounded-xl"
                        />
                      ) : (
                        <img
                          src={msg.mediaUrl}
                          alt="Attachment"
                          className="w-full max-h-60 object-cover rounded-xl"
                        />
                      )}
                    </div>
                  )}

                  {/* Body Text */}
                  <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                    {msg.isDeletedGlobal ? (
                      <span className="italic opacity-70">
                        {msg.content}
                      </span>
                    ) : (
                      msg.content
                    )}
                  </p>

                  {/* Footer Stats: Time + Sub-100ms Delivery Latency */}
                  <div className="flex items-center justify-end gap-1.5 mt-1.5 text-[10px] opacity-75 font-mono">
                    {msg.deliveryLatencyMs && (
                      <span
                        className="px-1 rounded bg-emerald-500/20 text-emerald-300 font-semibold"
                        title={`Sub-100ms transit time: ${msg.deliveryLatencyMs}ms`}
                      >
                        ⚡ {msg.deliveryLatencyMs}ms
                      </span>
                    )}
                    <span>
                      {new Date(msg.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    {isSelf && <CheckCheck className="w-3.5 h-3.5 text-emerald-300" />}
                  </div>

                  {/* Message Reactions Bar */}
                  {msg.reactions && msg.reactions.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2 pt-1 border-t border-white/10">
                      {msg.reactions.map((r) => {
                        const hasReacted = r.users.includes(currentUser.id);
                        return (
                          <button
                            key={r.emoji}
                            onClick={() => sendReaction(activeChatId, msg.id, r.emoji)}
                            className={`px-2 py-0.5 rounded-full text-xs flex items-center gap-1 transition ${
                              hasReacted
                                ? 'bg-sky-500/30 border border-sky-400 font-bold'
                                : 'bg-black/20 hover:bg-black/30'
                            }`}
                          >
                            <span>{r.emoji}</span>
                            <span className="text-[10px]">{r.users.length}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Quick Action Trigger on Hover/Touch */}
                <div
                  className={`opacity-0 group-hover:opacity-100 transition flex items-center gap-1 my-1 ${
                    isSelf ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {/* Quick Emojis Toggle */}
                  <div className="flex items-center gap-0.5 bg-black/40 backdrop-blur-md rounded-full px-2 py-1 border border-white/10">
                    {quickEmojis.map((emoji) => (
                      <button
                        key={emoji}
                        onClick={() => sendReaction(activeChatId, msg.id, emoji)}
                        className="hover:scale-125 transition text-xs"
                      >
                        {emoji}
                      </button>
                    ))}

                    <button
                      onClick={() =>
                        setReplyingTo({
                          messageId: msg.id,
                          senderName: msg.senderName,
                          content: msg.content,
                        })
                      }
                      title="Reply"
                      className="ml-1 p-1 hover:text-sky-400 text-gray-300 transition"
                    >
                      <Reply className="w-3 h-3" />
                    </button>

                    {/* Admin Delete Global Button */}
                    {isAdmin && !msg.isDeletedGlobal && (
                      <button
                        onClick={() => deleteMessageGlobal(activeChatId, msg.id)}
                        title="Delete globally for all group members"
                        className="p-1 hover:text-red-400 text-gray-300 transition"
                      >
                        <Trash2 className="w-3 h-3 text-red-400" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Typing Indicator */}
        {currentTyping.length > 0 && (
          <div className="flex items-center gap-2 text-xs text-sky-400 italic font-medium animate-pulse">
            <div className="w-2 h-2 rounded-full bg-sky-400 animate-bounce" />
            <span>
              {currentTyping.join(', ')}{' '}
              {currentTyping.length === 1 ? 'is' : 'are'} typing...
            </span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div
        className="p-3 border-t transition-colors z-10"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-color)',
        }}
      >
        {/* Reply Preview Header */}
        {replyingTo && (
          <div className="flex items-center justify-between px-3 py-1.5 mb-2 rounded-lg bg-sky-500/10 border border-sky-500/20 text-xs">
            <div className="flex items-center gap-2 truncate">
              <Reply className="w-3.5 h-3.5 text-sky-500 shrink-0" />
              <span className="font-semibold text-sky-500">
                Replying to {replyingTo.senderName}:
              </span>
              <span className="truncate" style={{ color: 'var(--text-muted)' }}>
                {replyingTo.content}
              </span>
            </div>
            <button
              onClick={() => setReplyingTo(null)}
              className="p-1 hover:bg-sky-500/20 rounded-md transition"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Slow mode restriction warning */}
        {slowModeCountdown > 0 && !isAdmin && (
          <div className="px-3 py-1.5 mb-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-500 font-semibold flex items-center gap-2">
            <Clock className="w-4 h-4 animate-spin" />
            <span>Slow mode active: Please wait {slowModeCountdown}s before posting again.</span>
          </div>
        )}

        <div className="flex items-end gap-2">
          {/* Record Video Note Button */}
          <button
            type="button"
            onClick={() => setShowVideoRecorder(true)}
            title="Record & Attach Video Note"
            className="p-2.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/30 transition shrink-0 cursor-pointer"
          >
            <Film className="w-4 h-4" />
          </button>

          {/* Quick Attachment Button */}
          <button
            title="Attach Media / Files"
            className="p-2.5 rounded-xl border hover:opacity-80 transition shrink-0"
            style={{
              borderColor: 'var(--border-color)',
              backgroundColor: 'var(--bg-input)',
              color: 'var(--text-muted)',
            }}
          >
            <Paperclip className="w-4 h-4" />
          </button>

          {/* Input Textarea */}
          <div
            className="flex-1 flex items-center px-3.5 py-2 rounded-xl border transition focus-within:ring-2 focus-within:ring-sky-500"
            style={{
              backgroundColor: 'var(--bg-input)',
              borderColor: 'var(--border-color)',
            }}
          >
            <textarea
              rows={1}
              value={inputContent}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder={
                slowModeCountdown > 0 && !isAdmin
                  ? `Slow mode active (${slowModeCountdown}s)...`
                  : 'Send a message (Sub-100ms instant socket delivery)...'
              }
              disabled={slowModeCountdown > 0 && !isAdmin}
              className="w-full bg-transparent outline-none text-xs resize-none max-h-24 leading-relaxed"
              style={{ color: 'var(--text-main)' }}
            />
          </div>

          {/* Send Button */}
          <button
            onClick={handleSend}
            disabled={!inputContent.trim() || (slowModeCountdown > 0 && !isAdmin)}
            className={`p-2.5 rounded-xl text-white font-semibold flex items-center justify-center gap-1 shadow-md transition shrink-0 ${
              inputContent.trim() && (slowModeCountdown === 0 || isAdmin)
                ? 'bg-sky-500 hover:bg-sky-600 cursor-pointer'
                : 'bg-gray-500/30 cursor-not-allowed opacity-50'
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </main>
  );
};
