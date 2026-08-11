import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Shield,
  X,
  UserCheck,
  UserX,
  Clock,
  VolumeX,
  KeyRound,
  Copy,
  Check,
  QrCode,
  Lock,
  Plus,
  Trash2,
  Globe,
  EyeOff,
  AlertTriangle,
} from 'lucide-react';

export const AdminDashboardModal: React.FC = () => {
  const {
    showAdminDashboard,
    setShowAdminDashboard,
    currentUser,
    groups,
    pendingRequests,
    handleJoinRequest,
    setSlowMode,
    muteUser,
    generateInviteLink,
    inviteLinks,
    showToast,
  } = useApp();

  // Admin groups created by current user
  const adminGroups = groups.filter((g) => g.createdBy === currentUser.id);

  const [selectedGroupId, setSelectedGroupId] = useState<string>(
    adminGroups[0]?.id || ''
  );

  const selectedGroup = groups.find((g) => g.id === selectedGroupId);

  // Invite Generator State
  const [expHours, setExpHours] = useState<number>(24); // 24h
  const [maxUses, setMaxUses] = useState<number>(10);
  const [isPasswordProtected, setIsPasswordProtected] = useState<boolean>(true);
  const [password, setPassword] = useState<string>('Freedom2026');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  if (!showAdminDashboard) return null;

  const groupRequests = pendingRequests.filter(
    (req) => req.groupId === selectedGroupId
  );

  const groupInviteLinks = inviteLinks.filter(
    (inv) => inv.groupId === selectedGroupId
  );

  const handleCreateInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGroupId) return;

    if (isPasswordProtected && !password.trim()) {
      showToast('Please enter a password for protected invite links.');
      return;
    }

    generateInviteLink(
      selectedGroupId,
      expHours,
      maxUses,
      isPasswordProtected,
      password.trim()
    );
  };

  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    showToast(`Copied invite code: ${code}`);
    setTimeout(() => setCopiedCode(null), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div
        className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden transition-colors"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-color)',
          color: 'var(--text-main)',
        }}
      >
        {/* Modal Header */}
        <div
          className="flex items-center justify-between px-6 py-4 border-b"
          style={{ borderColor: 'var(--border-color)' }}
        >
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">Group Moderation Suite & Admin Dashboard</h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Admin: {currentUser.displayName} (@{currentUser.username})
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowAdminDashboard(false)}
            className="p-2 rounded-xl border hover:opacity-80 transition"
            style={{ borderColor: 'var(--border-color)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {adminGroups.length === 0 ? (
            <div className="text-center py-8" style={{ color: 'var(--text-muted)' }}>
              <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
              <p className="font-semibold text-sm">No Admin Groups Found</p>
              <p className="text-xs mt-1">
                You are not the creator of any groups yet. Create a group to unlock full moderation controls!
              </p>
            </div>
          ) : (
            <>
              {/* Select Managed Group */}
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-muted)' }}>
                  Select Group to Manage:
                </label>
                <div className="flex flex-wrap gap-2">
                  {adminGroups.map((g) => (
                    <button
                      key={g.id}
                      onClick={() => setSelectedGroupId(g.id)}
                      className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 border transition ${
                        selectedGroupId === g.id
                          ? 'bg-amber-500 text-white border-amber-500'
                          : 'hover:opacity-80'
                      }`}
                      style={{
                        borderColor: selectedGroupId === g.id ? undefined : 'var(--border-color)',
                        backgroundColor: selectedGroupId === g.id ? undefined : 'var(--bg-input)',
                        color: selectedGroupId === g.id ? '#ffffff' : 'var(--text-main)',
                      }}
                    >
                      <span>{g.name}</span>
                      <span className="text-[10px] opacity-80 uppercase font-mono">
                        ({g.privacy})
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {selectedGroup && (
                <>
                  {/* Pending Join Requests */}
                  <div
                    className="p-4 rounded-xl border space-y-3"
                    style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-input)' }}
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold flex items-center gap-2">
                        <span>Pending Join Requests</span>
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-500 text-xs">
                          {groupRequests.length}
                        </span>
                      </h3>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        Approve or Deny members for Private & Stealth rooms.
                      </p>
                    </div>

                    {groupRequests.length === 0 ? (
                      <p className="text-xs italic" style={{ color: 'var(--text-muted)' }}>
                        No pending join requests for this group.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {groupRequests.map((req) => (
                          <div
                            key={req.id}
                            className="flex items-center justify-between p-3 rounded-lg border"
                            style={{
                              borderColor: 'var(--border-color)',
                              backgroundColor: 'var(--bg-card)',
                            }}
                          >
                            <div className="flex items-center gap-3">
                              <img
                                src={req.userAvatar}
                                alt={req.userDisplayName}
                                className="w-8 h-8 rounded-full object-cover"
                              />
                              <div>
                                <p className="text-xs font-bold">
                                  {req.userDisplayName}{' '}
                                  <span className="font-mono text-gray-400">
                                    (@{req.username})
                                  </span>
                                </p>
                                <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                                  Requested:{' '}
                                  {new Date(req.timestamp).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleJoinRequest(req.id, true)}
                                className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold flex items-center gap-1 transition"
                              >
                                <UserCheck className="w-3.5 h-3.5" /> Approve
                              </button>
                              <button
                                onClick={() => handleJoinRequest(req.id, false)}
                                className="px-3 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold flex items-center gap-1 transition"
                              >
                                <UserX className="w-3.5 h-3.5" /> Deny
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Slow Mode Config */}
                  <div
                    className="p-4 rounded-xl border space-y-3"
                    style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-input)' }}
                  >
                    <h3 className="text-sm font-bold flex items-center gap-2">
                      <Clock className="w-4 h-4 text-sky-500" />
                      <span>Slow Mode Control</span>
                    </h3>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      Limit how frequently members can post messages in this group.
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {[0, 5, 10, 30, 60].map((sec) => (
                        <button
                          key={sec}
                          onClick={() => setSlowMode(selectedGroup.id, sec)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                            selectedGroup.slowModeSeconds === sec
                              ? 'bg-sky-500 text-white border-sky-500'
                              : 'hover:opacity-80'
                          }`}
                          style={{
                            borderColor:
                              selectedGroup.slowModeSeconds === sec
                                ? undefined
                                : 'var(--border-color)',
                            backgroundColor:
                              selectedGroup.slowModeSeconds === sec
                                ? undefined
                                : 'var(--bg-card)',
                            color:
                              selectedGroup.slowModeSeconds === sec
                                ? '#ffffff'
                                : 'var(--text-main)',
                          }}
                        >
                          {sec === 0 ? 'Disabled' : `${sec} seconds`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Member Mute Suite */}
                  <div
                    className="p-4 rounded-xl border space-y-3"
                    style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-input)' }}
                  >
                    <h3 className="text-sm font-bold flex items-center gap-2">
                      <VolumeX className="w-4 h-4 text-rose-500" />
                      <span>Group Members & Moderation</span>
                    </h3>

                    <div className="space-y-2">
                      {selectedGroup.members.map((m) => (
                        <div
                          key={m.userId}
                          className="flex items-center justify-between p-2.5 rounded-lg border text-xs"
                          style={{
                            borderColor: 'var(--border-color)',
                            backgroundColor: 'var(--bg-card)',
                          }}
                        >
                          <div>
                            <p className="font-bold">
                              User ID: {m.userId}{' '}
                              {m.role === 'admin' && (
                                <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-500 font-bold">
                                  ADMIN
                                </span>
                              )}
                            </p>
                            {m.mutedUntil && (
                              <p className="text-[10px] text-rose-400 font-semibold mt-0.5">
                                🔇 Muted ({m.mutedUntil === -1 ? 'Permanent' : 'Temporary'})
                              </p>
                            )}
                          </div>

                          {m.role !== 'admin' && (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => muteUser(selectedGroup.id, m.userId, 15)}
                                className="px-2 py-1 rounded bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 font-semibold"
                              >
                                Mute 15m
                              </button>
                              <button
                                onClick={() => muteUser(selectedGroup.id, m.userId, -1)}
                                className="px-2 py-1 rounded bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 font-semibold"
                              >
                                Mute Perm
                              </button>
                              <button
                                onClick={() => muteUser(selectedGroup.id, m.userId, 0)}
                                className="px-2 py-1 rounded bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 font-semibold"
                              >
                                Unmute
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Password Protected Invite Link Generator */}
                  <form
                    onSubmit={handleCreateInvite}
                    className="p-4 rounded-xl border space-y-4"
                    style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-input)' }}
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold flex items-center gap-2">
                        <KeyRound className="w-4 h-4 text-emerald-500" />
                        <span>Generate Password-Protected Invite Link</span>
                      </h3>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 font-mono">
                        Time-Sensitive & Secured
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      {/* Expiration Hours */}
                      <div>
                        <label className="block font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                          Link Expiration:
                        </label>
                        <select
                          value={expHours}
                          onChange={(e) => setExpHours(Number(e.target.value))}
                          className="w-full p-2 rounded-lg border bg-transparent"
                          style={{ borderColor: 'var(--border-color)', color: 'var(--text-main)' }}
                        >
                          <option value={1} className="text-black">1 Hour</option>
                          <option value={24} className="text-black">24 Hours</option>
                          <option value={168} className="text-black">7 Days</option>
                          <option value={0} className="text-black">Never Expire</option>
                        </select>
                      </div>

                      {/* Max Uses */}
                      <div>
                        <label className="block font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                          Max Member Uses:
                        </label>
                        <select
                          value={maxUses}
                          onChange={(e) => setMaxUses(Number(e.target.value))}
                          className="w-full p-2 rounded-lg border bg-transparent"
                          style={{ borderColor: 'var(--border-color)', color: 'var(--text-main)' }}
                        >
                          <option value={1} className="text-black">Single Use (1)</option>
                          <option value={10} className="text-black">10 Members</option>
                          <option value={50} className="text-black">50 Members</option>
                          <option value={0} className="text-black">Unlimited</option>
                        </select>
                      </div>
                    </div>

                    {/* Password Protection Toggle */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold">Require Case-Sensitive Password?</span>
                        <input
                          type="checkbox"
                          checked={isPasswordProtected}
                          onChange={(e) => setIsPasswordProtected(e.target.checked)}
                          className="w-4 h-4 text-emerald-500 cursor-pointer"
                        />
                      </div>

                      {isPasswordProtected && (
                        <div>
                          <input
                            type="text"
                            placeholder="Set alphanumeric password (e.g. PassWord123)"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full p-2 text-xs rounded-lg border bg-transparent font-mono"
                            style={{ borderColor: 'var(--border-color)', color: 'var(--text-main)' }}
                          />
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-md transition cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Generate Protected Invitation Link</span>
                    </button>

                    {/* Active Created Links List */}
                    {groupInviteLinks.length > 0 && (
                      <div className="pt-2 space-y-2 border-t border-gray-500/20">
                        <p className="text-xs font-bold text-emerald-400">Active Invite Links for Group:</p>
                        {groupInviteLinks.map((inv) => (
                          <div
                            key={inv.id}
                            className="p-2.5 rounded-lg border flex items-center justify-between text-xs"
                            style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-card)' }}
                          >
                            <div className="space-y-0.5">
                              <p className="font-mono font-bold text-sky-400">
                                Code: {inv.code}
                              </p>
                              <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                                Uses: {inv.currentUses} / {inv.maxUses || '∞'} • Password Protected:{' '}
                                {inv.isPasswordProtected ? `🔒 YES (${inv.password})` : 'NO'}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => copyToClipboard(inv.code)}
                              className="px-2.5 py-1.5 rounded-lg border hover:opacity-80 transition flex items-center gap-1 font-mono text-[11px]"
                              style={{ borderColor: 'var(--border-color)' }}
                            >
                              {copiedCode === inv.code ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Copy Code</span>
                                </>
                              )}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </form>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
