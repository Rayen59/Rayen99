import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  Globe,
  Lock,
  EyeOff,
  Sparkles,
  Plus,
  Shield,
  Clock,
} from 'lucide-react';

export const CreateGroupModal: React.FC = () => {
  const { showCreateGroup, setShowCreateGroup, createGroup, showToast } = useApp();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [privacy, setPrivacy] = useState<'public' | 'private' | 'stealth'>('public');
  const [avatar, setAvatar] = useState('');

  if (!showCreateGroup) return null;

  const sampleAvatars = [
    'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=150',
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=150',
    'https://images.unsplash.com/photo-1510511459019-5dee997d7db4?w=150',
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=150',
    'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=150',
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Please enter a group name.');
      return;
    }

    const chosenAvatar =
      avatar || sampleAvatars[Math.floor(Math.random() * sampleAvatars.length)];

    createGroup(name.trim(), description.trim(), privacy, chosenAvatar);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div
        className="w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden transition-colors"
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
            <div className="p-2 rounded-xl bg-sky-500/10 text-sky-500">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">Create Freedom Group</h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Configure 3 distinct privacy modes including Stealth Mode
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowCreateGroup(false)}
            className="p-2 rounded-xl border hover:opacity-80 transition"
            style={{ borderColor: 'var(--border-color)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Name */}
          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
              Group Name:
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Free Speech Forum"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-2.5 rounded-xl border bg-transparent text-xs outline-none focus:ring-2 focus:ring-sky-500"
              style={{ borderColor: 'var(--border-color)', color: 'var(--text-main)' }}
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
              Description:
            </label>
            <input
              type="text"
              placeholder="Brief channel purpose or rules..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2.5 rounded-xl border bg-transparent text-xs outline-none focus:ring-2 focus:ring-sky-500"
              style={{ borderColor: 'var(--border-color)', color: 'var(--text-main)' }}
            />
          </div>

          {/* 3 Privacy Mode Selection Cards */}
          <div>
            <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--text-muted)' }}>
              Choose Privacy Mode:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {/* Public */}
              <div
                onClick={() => setPrivacy('public')}
                className={`p-3 rounded-xl border cursor-pointer transition ${
                  privacy === 'public'
                    ? 'bg-emerald-500/10 border-emerald-500 ring-2 ring-emerald-500/30'
                    : 'hover:opacity-80'
                }`}
                style={{
                  borderColor: privacy === 'public' ? undefined : 'var(--border-color)',
                  backgroundColor: privacy === 'public' ? undefined : 'var(--bg-input)',
                }}
              >
                <Globe className="w-5 h-5 text-emerald-500 mb-1" />
                <h4 className="text-xs font-bold text-emerald-500">Public</h4>
                <p className="text-[10px] mt-0.5 leading-snug" style={{ color: 'var(--text-muted)' }}>
                  Findable in search by anyone. Free to join.
                </p>
              </div>

              {/* Private */}
              <div
                onClick={() => setPrivacy('private')}
                className={`p-3 rounded-xl border cursor-pointer transition ${
                  privacy === 'private'
                    ? 'bg-blue-500/10 border-blue-500 ring-2 ring-blue-500/30'
                    : 'hover:opacity-80'
                }`}
                style={{
                  borderColor: privacy === 'private' ? undefined : 'var(--border-color)',
                  backgroundColor: privacy === 'private' ? undefined : 'var(--bg-input)',
                }}
              >
                <Lock className="w-5 h-5 text-blue-400 mb-1" />
                <h4 className="text-xs font-bold text-blue-400">Private</h4>
                <p className="text-[10px] mt-0.5 leading-snug" style={{ color: 'var(--text-muted)' }}>
                  Invite link or join request approval required.
                </p>
              </div>

              {/* Stealth */}
              <div
                onClick={() => setPrivacy('stealth')}
                className={`p-3 rounded-xl border cursor-pointer transition ${
                  privacy === 'stealth'
                    ? 'bg-amber-500/10 border-amber-500 ring-2 ring-amber-500/30'
                    : 'hover:opacity-80'
                }`}
                style={{
                  borderColor: privacy === 'stealth' ? undefined : 'var(--border-color)',
                  backgroundColor: privacy === 'stealth' ? undefined : 'var(--bg-input)',
                }}
              >
                <EyeOff className="w-5 h-5 text-amber-500 mb-1" />
                <h4 className="text-xs font-bold text-amber-500">Stealth Mode</h4>
                <p className="text-[10px] mt-0.5 leading-snug" style={{ color: 'var(--text-muted)' }}>
                  100% invisible to search & non-members. Admin only view!
                </p>
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-md transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Group ({privacy.toUpperCase()})</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
