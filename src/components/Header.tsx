import React from 'react';
import { useApp } from '../context/AppContext';
import {
  Bell,
  Settings,
  UserCheck,
  Columns,
  Zap,
  LogOut,
} from 'lucide-react';

export const Header: React.FC = () => {
  const {
    currentUser,
    switchUser,
    allUsers,
    isConnected,
    latencyMs,
    setShowSettings,
    showDualWindow,
    setShowDualWindow,
    currentView,
    setCurrentView,
    logout,
  } = useApp();

  // Initial letter for badge
  const initial = currentUser.displayName
    ? currentUser.displayName.charAt(0).toUpperCase()
    : 'W';

  return (
    <header className="bg-[#120a21] border-b border-[#2b1742] text-white flex flex-col shrink-0">
      {/* Top Navbar */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-3">
        {/* Brand Name */}
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-extrabold text-pink-500 tracking-tight cursor-pointer" onClick={() => setCurrentView('chats')}>
            Wavegram
          </h1>
          {/* Real-time latency indicator */}
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isConnected ? 'bg-emerald-400 latency-sub100' : 'bg-red-400'
              }`}
            />
            <Zap className="w-3 h-3" />
            <span>{isConnected ? `${latencyMs}ms` : 'Offline'}</span>
          </div>
        </div>

        {/* Right Header Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Quick Dual Window Split Toggle */}
          <button
            onClick={() => setShowDualWindow(!showDualWindow)}
            title="Toggle Dual-Window Split View to test live chat"
            className={`p-2 rounded-full text-xs transition cursor-pointer ${
              showDualWindow
                ? 'bg-pink-500 text-white shadow-md shadow-pink-500/30'
                : 'bg-[#231338] text-pink-200/80 hover:bg-[#2f194c]'
            }`}
          >
            <Columns className="w-4 h-4" />
          </button>

          {/* User Switcher Dropdown */}
          <div className="hidden md:flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#231338] border border-[#341b4e]">
            <UserCheck className="w-3.5 h-3.5 text-pink-400" />
            <select
              value={currentUser.id}
              onChange={(e) => switchUser(e.target.value)}
              className="text-xs font-semibold bg-transparent text-pink-100 outline-none cursor-pointer pr-1"
            >
              {allUsers.map((u) => (
                <option key={u.id} value={u.id} className="text-black bg-white">
                  {u.displayName} (@{u.username})
                </option>
              ))}
            </select>
          </div>

          {/* Bell Notifications */}
          <button
            onClick={() => alert("No new unread system notifications.")}
            className="p-2 rounded-full bg-[#231338] text-pink-200/80 hover:bg-[#2f194c] transition cursor-pointer relative"
            title="Notifications"
          >
            <Bell className="w-4 h-4 text-amber-300 fill-amber-300/20" />
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-pink-500"></span>
          </button>

          {/* Gear Settings */}
          <button
            onClick={() => setShowSettings(true)}
            className="p-2 rounded-full bg-[#231338] text-pink-200/80 hover:bg-[#2f194c] transition cursor-pointer"
            title="Settings"
          >
            <Settings className="w-4 h-4 text-sky-300" />
          </button>

          {/* User Initial Avatar Badge */}
          <button
            onClick={logout}
            title={`${currentUser.displayName} (@${currentUser.username}) - Click to Sign Out`}
            className="w-8 h-8 rounded-full bg-pink-500 text-white font-extrabold text-xs flex items-center justify-center shadow-md shadow-pink-500/30 hover:scale-105 transition cursor-pointer"
          >
            {initial}
          </button>

          {/* Log Out */}
          <button
            onClick={logout}
            title="Sign Out"
            className="p-2 rounded-full bg-[#231338] text-rose-400 hover:bg-rose-500/20 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Sub-header Navigation Tabs: Chats | People | Groups */}
      <div className="flex items-center px-4 sm:px-6 gap-8 border-t border-[#1f1035] text-sm font-semibold">
        <button
          onClick={() => setCurrentView('chats')}
          className={`py-3 transition relative cursor-pointer ${
            currentView === 'chats'
              ? 'text-pink-500 font-bold border-b-2 border-pink-500'
              : 'text-zinc-400 hover:text-pink-200'
          }`}
        >
          Chats
        </button>

        <button
          onClick={() => setCurrentView('people')}
          className={`py-3 transition relative cursor-pointer ${
            currentView === 'people'
              ? 'text-pink-500 font-bold border-b-2 border-pink-500'
              : 'text-zinc-400 hover:text-pink-200'
          }`}
        >
          People
        </button>

        <button
          onClick={() => setCurrentView('chats')}
          className={`py-3 transition relative cursor-pointer text-zinc-400 hover:text-pink-200`}
        >
          Groups
        </button>
      </div>
    </header>
  );
};
