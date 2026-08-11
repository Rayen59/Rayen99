import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  Shield,
  Eye,
  Camera,
  Share2,
  Lock,
  Fingerprint,
  HardDrive,
  Trash2,
  Check,
  Sun,
  Moon,
  BookOpen,
  Key,
  Database,
  Smartphone,
  ShieldAlert,
} from 'lucide-react';
import { ThemeMode } from '../types';

export const SettingsModal: React.FC = () => {
  const {
    showSettings,
    setShowSettings,
    theme,
    setTheme,
    currentUser,
    lockApp,
    storageStats,
    clearCache,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'privacy' | 'security' | 'storage' | 'appearance'>('privacy');

  const [lastSeen, setLastSeen] = useState(currentUser.privacySettings.lastSeen);
  const [profilePhoto, setProfilePhoto] = useState(currentUser.privacySettings.profilePhoto);
  const [forwardedMsg, setForwardedMsg] = useState(currentUser.privacySettings.forwardedMessages);

  const [twoFactorPin, setTwoFactorPin] = useState('1234');
  const [is2FAActive, setIs2FAActive] = useState(true);
  const [isBiometricActive, setIsBiometricActive] = useState(true);

  if (!showSettings) return null;

  const handleSavePrivacy = () => {
    showToast('Privacy & Security settings updated successfully!');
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
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4 border-b"
          style={{ borderColor: 'var(--border-color)' }}
        >
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">Privacy, Security & Storage Settings</h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                User: {currentUser.displayName} (@{currentUser.username})
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowSettings(false)}
            className="p-2 rounded-xl border hover:opacity-80 transition"
            style={{ borderColor: 'var(--border-color)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category Nav Tabs */}
        <div
          className="flex items-center justify-around px-4 py-2 border-b text-xs font-semibold"
          style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-input)' }}
        >
          <button
            onClick={() => setActiveTab('privacy')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl transition ${
              activeTab === 'privacy'
                ? 'bg-sky-500 text-white shadow-xs'
                : 'hover:opacity-80'
            }`}
            style={{ color: activeTab === 'privacy' ? '#ffffff' : 'var(--text-muted)' }}
          >
            <Eye className="w-3.5 h-3.5" /> Privacy
          </button>

          <button
            onClick={() => setActiveTab('security')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl transition ${
              activeTab === 'security'
                ? 'bg-sky-500 text-white shadow-xs'
                : 'hover:opacity-80'
            }`}
            style={{ color: activeTab === 'security' ? '#ffffff' : 'var(--text-muted)' }}
          >
            <Lock className="w-3.5 h-3.5" /> Security & 2FA
          </button>

          <button
            onClick={() => setActiveTab('storage')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl transition ${
              activeTab === 'storage'
                ? 'bg-sky-500 text-white shadow-xs'
                : 'hover:opacity-80'
            }`}
            style={{ color: activeTab === 'storage' ? '#ffffff' : 'var(--text-muted)' }}
          >
            <Database className="w-3.5 h-3.5" /> Storage & Cache
          </button>

          <button
            onClick={() => setActiveTab('appearance')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl transition ${
              activeTab === 'appearance'
                ? 'bg-sky-500 text-white shadow-xs'
                : 'hover:opacity-80'
            }`}
            style={{ color: activeTab === 'appearance' ? '#ffffff' : 'var(--text-muted)' }}
          >
            <Sun className="w-3.5 h-3.5" /> Themes
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* TAB 1: PRIVACY */}
          {activeTab === 'privacy' && (
            <div className="space-y-4">
              {/* Last Seen */}
              <div
                className="p-4 rounded-xl border space-y-2"
                style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-input)' }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold">Last Seen & Online Visibility</h3>
                    <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      Who can see when you were last active on Freedom Messenger.
                    </p>
                  </div>
                  <Eye className="w-4 h-4 text-sky-400" />
                </div>

                <div className="flex gap-2 pt-1">
                  {(['everyone', 'contacts', 'nobody'] as const).map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setLastSeen(opt)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-semibold capitalize border transition ${
                        lastSeen === opt ? 'bg-sky-500 text-white border-sky-500' : 'hover:opacity-80'
                      }`}
                      style={{
                        borderColor: lastSeen === opt ? undefined : 'var(--border-color)',
                        backgroundColor: lastSeen === opt ? undefined : 'var(--bg-card)',
                        color: lastSeen === opt ? '#ffffff' : 'var(--text-main)',
                      }}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Profile Photo */}
              <div
                className="p-4 rounded-xl border space-y-2"
                style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-input)' }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold">Profile Photo Sharing</h3>
                    <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      Restrict who can view your avatar image.
                    </p>
                  </div>
                  <Camera className="w-4 h-4 text-sky-400" />
                </div>

                <div className="flex gap-2 pt-1">
                  {(['everyone', 'contacts', 'nobody'] as const).map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setProfilePhoto(opt)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-semibold capitalize border transition ${
                        profilePhoto === opt ? 'bg-sky-500 text-white border-sky-500' : 'hover:opacity-80'
                      }`}
                      style={{
                        borderColor: profilePhoto === opt ? undefined : 'var(--border-color)',
                        backgroundColor: profilePhoto === opt ? undefined : 'var(--bg-card)',
                        color: profilePhoto === opt ? '#ffffff' : 'var(--text-main)',
                      }}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Forwarded Message Attribution */}
              <div
                className="p-4 rounded-xl border space-y-2"
                style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-input)' }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold">Forwarded Message Link</h3>
                    <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      Who can link back to your profile when your messages are forwarded.
                    </p>
                  </div>
                  <Share2 className="w-4 h-4 text-sky-400" />
                </div>

                <div className="flex gap-2 pt-1">
                  {(['everyone', 'contacts', 'nobody'] as const).map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setForwardedMsg(opt)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-semibold capitalize border transition ${
                        forwardedMsg === opt ? 'bg-sky-500 text-white border-sky-500' : 'hover:opacity-80'
                      }`}
                      style={{
                        borderColor: forwardedMsg === opt ? undefined : 'var(--border-color)',
                        backgroundColor: forwardedMsg === opt ? undefined : 'var(--bg-card)',
                        color: forwardedMsg === opt ? '#ffffff' : 'var(--text-main)',
                      }}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleSavePrivacy}
                className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-semibold text-xs transition"
              >
                Save Privacy Preferences
              </button>
            </div>
          )}

          {/* TAB 2: SECURITY & 2FA */}
          {activeTab === 'security' && (
            <div className="space-y-4">
              {/* 2FA Verification */}
              <div
                className="p-4 rounded-xl border space-y-3"
                style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-input)' }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-amber-500" />
                    <h3 className="text-xs font-bold">Two-Step Verification (2FA PIN)</h3>
                  </div>
                  <input
                    type="checkbox"
                    checked={is2FAActive}
                    onChange={(e) => setIs2FAActive(e.target.checked)}
                    className="w-4 h-4 text-sky-500 cursor-pointer"
                  />
                </div>

                {is2FAActive && (
                  <div className="space-y-2 pt-1">
                    <label className="block text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                      Configured 4-Digit Security PIN:
                    </label>
                    <input
                      type="password"
                      maxLength={4}
                      value={twoFactorPin}
                      onChange={(e) => setTwoFactorPin(e.target.value)}
                      className="w-full p-2 text-center font-mono text-base tracking-widest rounded-lg border bg-transparent"
                      style={{ borderColor: 'var(--border-color)', color: 'var(--text-main)' }}
                    />
                  </div>
                )}
              </div>

              {/* Biometric Lock */}
              <div
                className="p-4 rounded-xl border space-y-3"
                style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-input)' }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Fingerprint className="w-4 h-4 text-emerald-400" />
                    <div>
                      <h3 className="text-xs font-bold">Biometric Lock (Face ID / Touch ID)</h3>
                      <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        Require biometrics or PIN when opening app.
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={isBiometricActive}
                    onChange={(e) => setIsBiometricActive(e.target.checked)}
                    className="w-4 h-4 text-emerald-500 cursor-pointer"
                  />
                </div>

                <button
                  onClick={() => {
                    setShowSettings(false);
                    lockApp();
                  }}
                  className="w-full py-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/30 text-xs font-semibold transition"
                >
                  🔒 Lock App Now To Test Biometric / PIN Screen
                </button>
              </div>

              {/* E2EE Secret Chat Keys */}
              <div
                className="p-4 rounded-xl border space-y-2"
                style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-input)' }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Key className="w-4 h-4 text-purple-400" />
                    <h3 className="text-xs font-bold">Secret Chat E2EE Fingerprint</h3>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-mono">
                    Active
                  </span>
                </div>
                <p className="font-mono text-[10px] p-2 rounded bg-black/30 border border-purple-500/20 break-all text-purple-300">
                  9A:B4:C1:88:2E:FE:01:41:BB:88:7C:99:32:00:DF:4A
                </p>
              </div>
            </div>
          )}

          {/* TAB 3: STORAGE & CACHE */}
          {activeTab === 'storage' && (
            <div className="space-y-4">
              <div
                className="p-4 rounded-xl border space-y-3"
                style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-input)' }}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold flex items-center gap-2">
                    <Database className="w-4 h-4 text-sky-400" />
                    <span>Data & Cache Usage Gauge</span>
                  </h3>
                  <span className="text-xs font-mono font-bold text-sky-400">
                    {(storageStats.mediaCacheMb + storageStats.messagesCacheMb).toFixed(1)} MB / {storageStats.totalLimitMb} MB
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full h-3 rounded-full bg-gray-700/30 overflow-hidden flex">
                  <div
                    className="h-full bg-sky-500 transition-all duration-500"
                    style={{
                      width: `${((storageStats.mediaCacheMb + storageStats.messagesCacheMb) / storageStats.totalLimitMb) * 100}%`,
                    }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  <span>📷 Media Cache: {storageStats.mediaCacheMb} MB</span>
                  <span>💬 Messages Index: {storageStats.messagesCacheMb} MB</span>
                </div>

                <button
                  onClick={clearCache}
                  className="w-full py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-md transition"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Clear Media & Storage Cache (Free Up 142MB)</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: APPEARANCE & THEMES */}
          {activeTab === 'appearance' && (
            <div className="space-y-4">
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Freedom Messenger features 3 uniquely engineered themes for distinct environments:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Light */}
                <div
                  onClick={() => setTheme('light')}
                  className={`p-4 rounded-xl border cursor-pointer transition ${
                    theme === 'light' ? 'ring-2 ring-sky-500 bg-white text-gray-900' : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  <Sun className="w-6 h-6 text-sky-500 mb-2" />
                  <h4 className="text-xs font-bold">Crisp Light Mode</h4>
                  <p className="text-[10px] mt-1 text-gray-500">
                    Crisp contrast with deep blue accents for bright daylight use.
                  </p>
                </div>

                {/* Dark */}
                <div
                  onClick={() => setTheme('dark')}
                  className={`p-4 rounded-xl border cursor-pointer transition ${
                    theme === 'dark' ? 'ring-2 ring-sky-400 bg-zinc-900 text-white' : 'bg-zinc-950 text-gray-300'
                  }`}
                >
                  <Moon className="w-6 h-6 text-sky-400 mb-2" />
                  <h4 className="text-xs font-bold">AMOLED Black Dark Mode</h4>
                  <p className="text-[10px] mt-1 text-gray-400">
                    True #000000 black canvas for maximum OLED battery savings & night reading.
                  </p>
                </div>

                {/* Sepia */}
                <div
                  onClick={() => setTheme('sepia')}
                  className={`p-4 rounded-xl border cursor-pointer transition ${
                    theme === 'sepia' ? 'ring-2 ring-amber-700 bg-amber-100 text-amber-950' : 'bg-amber-50 text-amber-900'
                  }`}
                >
                  <BookOpen className="w-6 h-6 text-amber-700 mb-2" />
                  <h4 className="text-xs font-bold">Sepia Freedom Mode</h4>
                  <p className="text-[10px] mt-1 text-amber-800/70">
                    Warm parchment aesthetic engineered to eliminate blue light strain during prolonged reading.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
