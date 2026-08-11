import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Users, Search, Phone, Video, MessageSquare, Shield, Circle, Mail, Sparkles } from 'lucide-react';

export const PeopleScreen: React.FC = () => {
  const { allUsers, currentUser, startDirectChat, initiateCall } = useApp();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredUsers = allUsers.filter((u) => {
    if (u.id === currentUser.id) return false;
    const query = searchQuery.toLowerCase();
    return (
      u.displayName.toLowerCase().includes(query) ||
      u.username.toLowerCase().includes(query) ||
      (u.email && u.email.toLowerCase().includes(query)) ||
      (u.bio && u.bio.toLowerCase().includes(query))
    );
  });

  return (
    <div className="flex-1 flex flex-col h-full bg-[#0d0717] text-white overflow-hidden">
      {/* Directory Header */}
      <div className="p-4 bg-[#130a21] border-b border-[#2b1742] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-2xl bg-pink-500/10 text-pink-400 border border-pink-500/20">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">People Directory</h2>
            <p className="text-xs text-pink-200/60">
              Discover members, send direct messages, or launch video & voice calls.
            </p>
          </div>
        </div>

        {/* Search Input */}
        <div className="flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-[#231338] border border-[#341b4e] text-sm max-w-xs w-full">
          <Search className="w-4 h-4 text-pink-300/60 shrink-0" />
          <input
            type="text"
            placeholder="Search name, @username, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent outline-none text-xs text-white placeholder-pink-200/40"
          />
        </div>
      </div>

      {/* Users Grid Content */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        {filteredUsers.length === 0 ? (
          <div className="text-center py-16 text-pink-200/50">
            <Users className="w-12 h-12 mx-auto mb-3 opacity-40 text-pink-400" />
            <h3 className="text-sm font-bold text-white">No users match your search</h3>
            <p className="text-xs mt-1">Try searching by name or email address.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredUsers.map((user) => (
              <div
                key={user.id}
                className="p-4 rounded-3xl bg-[#180e29] border border-[#2b1742] flex flex-col justify-between transition hover:border-pink-500/40 hover:shadow-xl"
              >
                <div>
                  {/* User Profile Info */}
                  <div className="flex items-start gap-3">
                    <div className="relative shrink-0">
                      <img
                        src={user.avatar}
                        alt={user.displayName}
                        className="w-12 h-12 rounded-full object-cover border border-[#341b4e]"
                      />
                      <span
                        className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 ${
                          user.status === 'online'
                            ? 'bg-emerald-500 border-[#180e29]'
                            : 'bg-zinc-500 border-[#180e29]'
                        }`}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-bold truncate text-white leading-snug">
                        {user.displayName}
                      </h3>
                      <p className="text-xs font-mono text-pink-400 font-medium">
                        @{user.username}
                      </p>
                      {user.email && (
                        <p className="text-[11px] truncate flex items-center gap-1 mt-0.5 text-pink-200/50">
                          <Mail className="w-3 h-3 shrink-0" />
                          <span>{user.email}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {user.bio && (
                    <p className="text-xs mt-3 line-clamp-2 italic text-pink-200/60">
                      "{user.bio}"
                    </p>
                  )}
                </div>

                {/* Quick Action Buttons: Chat, Audio Call, Video Call */}
                <div className="mt-4 pt-3 border-t border-[#231338] grid grid-cols-3 gap-2">
                  <button
                    onClick={() => startDirectChat(user.id)}
                    className="py-2 px-2 rounded-xl bg-pink-500 hover:bg-pink-600 text-white text-xs font-bold flex items-center justify-center gap-1 transition shadow-md shadow-pink-500/20 cursor-pointer"
                    title="Start Chat"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Chat</span>
                  </button>

                  <button
                    onClick={() => initiateCall(user.id, 'audio')}
                    className="py-2 px-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 text-xs font-semibold flex items-center justify-center gap-1 transition cursor-pointer"
                    title="Audio Call"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Audio</span>
                  </button>

                  <button
                    onClick={() => initiateCall(user.id, 'video')}
                    className="py-2 px-2 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/20 text-xs font-semibold flex items-center justify-center gap-1 transition cursor-pointer"
                    title="Video Call"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>Video</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
