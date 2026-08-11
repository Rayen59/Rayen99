import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Columns, X, Zap, ArrowRightLeft, Send, Sparkles } from 'lucide-react';

export const DualWindowSimulator: React.FC = () => {
  const {
    showDualWindow,
    setShowDualWindow,
    groups,
    messages,
    sendMessage,
    activeChatId,
    allUsers,
  } = useApp();

  const [leftUser, setLeftUser] = useState('u1'); // Alice
  const [rightUser, setRightUser] = useState('u2'); // Bob

  const [leftInput, setLeftInput] = useState('');
  const [rightInput, setRightInput] = useState('');

  if (!showDualWindow) return null;

  const currentGroup = groups.find((g) => g.id === activeChatId) || groups[0];
  const chatMsgs = currentGroup ? messages[currentGroup.id] || [] : [];

  const handleLeftSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leftInput.trim() || !currentGroup) return;
    sendMessage(currentGroup.id, leftInput.trim());
    setLeftInput('');
  };

  const handleRightSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rightInput.trim() || !currentGroup) return;
    sendMessage(currentGroup.id, rightInput.trim());
    setRightInput('');
  };

  const leftProfile = allUsers.find((u) => u.id === leftUser) || allUsers[0];
  const rightProfile = allUsers.find((u) => u.id === rightUser) || allUsers[1];

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-black/80 backdrop-blur-md animate-fade-in text-white p-4">
      {/* Bar Header */}
      <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-sky-500 text-white">
            <Columns className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold flex items-center gap-2">
              <span>Sub-100ms Real-Time Multi-User Simulator</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-mono border border-emerald-500/30">
                ⚡ Socket.io Active
              </span>
            </h2>
            <p className="text-[11px] text-zinc-400">
              Active Room: <strong className="text-sky-400">{currentGroup?.name}</strong>. Type on either window to see instant delivery!
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowDualWindow(false)}
          className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Dual Windows Container */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 mt-3 overflow-hidden">
        {/* LEFT WINDOW: Alice */}
        <div className="flex flex-col rounded-2xl bg-zinc-900 border border-zinc-800 overflow-hidden shadow-xl">
          {/* Window Header */}
          <div className="p-3 bg-zinc-950 border-b border-zinc-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img src={leftProfile.avatar} alt="" className="w-7 h-7 rounded-full object-cover" />
              <div>
                <p className="text-xs font-bold text-sky-400">{leftProfile.displayName}</p>
                <p className="text-[10px] text-zinc-400">Client Window A</p>
              </div>
            </div>
            <select
              value={leftUser}
              onChange={(e) => setLeftUser(e.target.value)}
              className="text-xs bg-zinc-800 text-zinc-200 p-1 rounded border border-zinc-700"
            >
              {allUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.displayName}
                </option>
              ))}
            </select>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2 text-xs">
            {chatMsgs.map((m) => {
              const isSelf = m.senderId === leftUser;
              return (
                <div key={m.id} className={`flex ${isSelf ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[80%] p-2.5 rounded-xl ${
                      isSelf ? 'bg-sky-600 text-white' : 'bg-zinc-800 text-zinc-200'
                    }`}
                  >
                    {!isSelf && <p className="text-[10px] font-bold text-sky-400 mb-0.5">{m.senderName}</p>}
                    <p>{m.content}</p>
                    <div className="flex items-center justify-end gap-1 mt-1 text-[9px] opacity-75 font-mono">
                      {m.deliveryLatencyMs && <span className="text-emerald-300">⚡ {m.deliveryLatencyMs}ms</span>}
                      <span>{new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Input */}
          <form onSubmit={handleLeftSend} className="p-2 bg-zinc-950 border-t border-zinc-800 flex gap-2">
            <input
              type="text"
              placeholder={`Send as ${leftProfile.displayName}...`}
              value={leftInput}
              onChange={(e) => setLeftInput(e.target.value)}
              className="flex-1 p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs outline-none focus:border-sky-500"
            />
            <button type="submit" className="p-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white">
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

        {/* RIGHT WINDOW: Bob */}
        <div className="flex flex-col rounded-2xl bg-zinc-900 border border-zinc-800 overflow-hidden shadow-xl">
          {/* Window Header */}
          <div className="p-3 bg-zinc-950 border-b border-zinc-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img src={rightProfile.avatar} alt="" className="w-7 h-7 rounded-full object-cover" />
              <div>
                <p className="text-xs font-bold text-indigo-400">{rightProfile.displayName}</p>
                <p className="text-[10px] text-zinc-400">Client Window B</p>
              </div>
            </div>
            <select
              value={rightUser}
              onChange={(e) => setRightUser(e.target.value)}
              className="text-xs bg-zinc-800 text-zinc-200 p-1 rounded border border-zinc-700"
            >
              {allUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.displayName}
                </option>
              ))}
            </select>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2 text-xs">
            {chatMsgs.map((m) => {
              const isSelf = m.senderId === rightUser;
              return (
                <div key={m.id} className={`flex ${isSelf ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[80%] p-2.5 rounded-xl ${
                      isSelf ? 'bg-indigo-600 text-white' : 'bg-zinc-800 text-zinc-200'
                    }`}
                  >
                    {!isSelf && <p className="text-[10px] font-bold text-indigo-400 mb-0.5">{m.senderName}</p>}
                    <p>{m.content}</p>
                    <div className="flex items-center justify-end gap-1 mt-1 text-[9px] opacity-75 font-mono">
                      {m.deliveryLatencyMs && <span className="text-emerald-300">⚡ {m.deliveryLatencyMs}ms</span>}
                      <span>{new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Input */}
          <form onSubmit={handleRightSend} className="p-2 bg-zinc-950 border-t border-zinc-800 flex gap-2">
            <input
              type="text"
              placeholder={`Send as ${rightProfile.displayName}...`}
              value={rightInput}
              onChange={(e) => setRightInput(e.target.value)}
              className="flex-1 p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
            />
            <button type="submit" className="p-2 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white">
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
