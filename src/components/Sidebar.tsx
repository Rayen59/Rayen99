import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Search,
  Globe,
  Lock,
  EyeOff,
  Key,
  Plus,
  Shield,
  Clock,
  Pin,
  Sparkles,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const {
    groups,
    messages,
    activeChatId,
    setActiveChatId,
    currentUser,
    setShowCreateGroup,
    setShowInviteJoin,
    setShowAdminDashboard,
    pendingRequests,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState<'all' | 'groups' | 'stealth' | 'secret'>('all');

  const filteredGroups = groups.filter((group) => {
    const matchesSearch =
      group.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      group.description.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (filterTab === 'groups') return !group.isSecretChat;
    if (filterTab === 'stealth') return group.privacy === 'stealth';
    if (filterTab === 'secret') return group.isSecretChat;

    return true;
  });

  const getPrivacyBadge = (privacy: string, isSecret?: boolean) => {
    if (isSecret) {
      return (
        <span className="flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-300 border border-purple-500/20">
          <Key className="w-3 h-3" /> E2EE
        </span>
      );
    }
    switch (privacy) {
      case 'public':
        return (
          <span className="flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Globe className="w-3 h-3" /> Public
          </span>
        );
      case 'private':
        return (
          <span className="flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-pink-500/10 text-pink-400 border border-pink-500/20">
            <Lock className="w-3 h-3" /> Private
          </span>
        );
      case 'stealth':
        return (
          <span className="flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <EyeOff className="w-3 h-3" /> Stealth
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <aside className="w-full md:w-80 lg:w-96 flex flex-col h-full bg-[#120a21] border-r border-[#2b1742] text-white select-none relative">
      {/* Search Input */}
      <div className="p-3 border-b border-[#231338]">
        <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-[#231338] border border-[#341b4e] text-sm transition focus-within:border-pink-500">
          <Search className="w-4 h-4 text-pink-300/60 shrink-0" />
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent outline-none text-xs text-white placeholder-pink-200/40"
          />
        </div>
      </div>

      {/* Filter Category Tabs */}
      <div className="flex items-center justify-around px-2 py-2 border-b border-[#231338] bg-[#160c28] text-xs font-semibold">
        {(['all', 'groups', 'stealth', 'secret'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilterTab(tab)}
            className={`px-3 py-1.5 rounded-xl capitalize transition cursor-pointer ${
              filterTab === tab
                ? 'bg-pink-500 text-white shadow-md shadow-pink-500/20'
                : 'text-pink-200/60 hover:text-white'
            }`}
          >
            {tab === 'stealth' ? '🕵️ Stealth' : tab === 'secret' ? '🔑 Secret' : tab}
          </button>
        ))}
      </div>

      {/* Group List */}
      <div className="flex-1 overflow-y-auto divide-y divide-[#1e1133]">
        {filteredGroups.length === 0 ? (
          <div className="p-8 text-center text-pink-200/50 space-y-3 my-auto">
            <p className="text-sm font-semibold text-white">No conversations found</p>
            <p className="text-xs">
              Tap People to start a DM, or use + to create a group.
            </p>
          </div>
        ) : (
          filteredGroups.map((group) => {
            const chatMsgs = messages[group.id] || [];
            const lastMsg = chatMsgs[chatMsgs.length - 1];
            const isActive = activeChatId === group.id;
            const isAdmin = group.createdBy === currentUser.id;

            return (
              <div
                key={group.id}
                onClick={() => setActiveChatId(group.id)}
                className={`flex items-center gap-3 p-3.5 cursor-pointer transition relative ${
                  isActive
                    ? 'bg-[#231338] border-l-4 border-l-pink-500'
                    : 'hover:bg-[#1a0e2d]'
                }`}
              >
                {/* Avatar */}
                <div className="relative shrink-0">
                  <img
                    src={group.avatar}
                    alt={group.name}
                    className="w-12 h-12 rounded-full object-cover border border-[#341b4e]"
                  />
                  {isAdmin && (
                    <span
                      title="Group Admin"
                      className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-amber-500 text-white flex items-center justify-center text-[10px]"
                    >
                      🛡️
                    </span>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1 mb-0.5">
                    <h3 className="text-sm font-bold truncate text-white">
                      {group.name}
                    </h3>
                    <span className="text-[10px] shrink-0 font-mono text-pink-200/50">
                      {lastMsg
                        ? new Date(lastMsg.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : ''}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 mb-1">
                    {getPrivacyBadge(group.privacy, group.isSecretChat)}
                    {group.slowModeSeconds > 0 && (
                      <span className="flex items-center gap-0.5 text-[10px] font-medium text-amber-400">
                        <Clock className="w-2.5 h-2.5" /> {group.slowModeSeconds}s
                      </span>
                    )}
                  </div>

                  <p className="text-xs truncate text-pink-200/60">
                    {lastMsg ? (
                      <span>
                        <strong className="font-semibold text-pink-400">
                          {lastMsg.senderName.split(' ')[0]}:
                        </strong>{' '}
                        {lastMsg.isDeletedGlobal
                          ? '🚫 Message deleted'
                          : lastMsg.content}
                      </span>
                    ) : (
                      <span className="italic">{group.description}</span>
                    )}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Bottom Actions Bar */}
      <div className="p-3 border-t border-[#231338] bg-[#160c28] flex items-center gap-2">
        <button
          onClick={() => setShowCreateGroup(true)}
          className="flex-1 py-2.5 px-3 rounded-2xl bg-pink-500 hover:bg-pink-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-pink-500/20 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Group</span>
        </button>

        <button
          onClick={() => setShowInviteJoin(true)}
          className="py-2.5 px-3 rounded-2xl bg-[#231338] hover:bg-[#2e184a] text-pink-200 text-xs font-bold flex items-center justify-center gap-1 transition cursor-pointer border border-[#341b4e]"
        >
          <Key className="w-3.5 h-3.5 text-emerald-400" />
          <span>Join</span>
        </button>

        <button
          onClick={() => setShowAdminDashboard(true)}
          className="relative p-2.5 rounded-2xl bg-[#231338] hover:bg-[#2e184a] text-amber-400 border border-[#341b4e] transition cursor-pointer"
          title="Admin Panel"
        >
          <Shield className="w-4 h-4" />
          {pendingRequests.length > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-pink-500 text-white text-[9px] font-bold flex items-center justify-center animate-bounce">
              {pendingRequests.length}
            </span>
          )}
        </button>
      </div>
    </aside>
  );
};
