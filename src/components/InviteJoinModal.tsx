import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  KeyRound,
  X,
  Lock,
  ArrowRight,
  ShieldCheck,
  Key,
} from 'lucide-react';

export const InviteJoinModal: React.FC = () => {
  const { showInviteJoin, setShowInviteJoin, joinViaInvite, showToast } = useApp();

  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!showInviteJoin) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      showToast('Please enter an invitation link code.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    const result = await joinViaInvite(code.trim().toUpperCase(), password);
    setIsSubmitting(false);

    if (result.success) {
      setShowInviteJoin(false);
      setCode('');
      setPassword('');
    } else {
      setErrorMsg(result.error || 'Failed to join group.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div
        className="w-full max-w-md rounded-2xl border shadow-2xl overflow-hidden transition-colors"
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
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">Join via Invite Code</h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Password-Protected Group Link Access
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowInviteJoin(false)}
            className="p-2 rounded-xl border hover:opacity-80 transition"
            style={{ borderColor: 'var(--border-color)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Quick Demo Pre-filled Hint */}
          <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/20 text-xs space-y-1">
            <p className="font-bold text-sky-400">💡 Demo Invitation Link Codes:</p>
            <p className="font-mono text-[11px]" style={{ color: 'var(--text-main)' }}>
              • Developers Guild: Code <strong className="text-emerald-400">GUILD2026</strong> (Pass: <span className="underline">PassWord123</span>)
            </p>
            <p className="font-mono text-[11px]" style={{ color: 'var(--text-main)' }}>
              • Stealth Syndicate: Code <strong className="text-amber-400">SHADOW99</strong> (Pass: <span className="underline">StealthAccess2026</span>)
            </p>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-semibold">
              ⚠️ {errorMsg}
            </div>
          )}

          {/* Code */}
          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
              Invitation Code or Short URL:
            </label>
            <input
              type="text"
              required
              placeholder="e.g. GUILD2026"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full p-2.5 rounded-xl border bg-transparent font-mono text-xs uppercase outline-none focus:ring-2 focus:ring-emerald-500"
              style={{ borderColor: 'var(--border-color)', color: 'var(--text-main)' }}
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
              Case-Sensitive Link Password (If Protected):
            </label>
            <div className="relative">
              <input
                type="password"
                placeholder="Enter alphanumeric link password..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-2.5 rounded-xl border bg-transparent font-mono text-xs outline-none focus:ring-2 focus:ring-emerald-500"
                style={{ borderColor: 'var(--border-color)', color: 'var(--text-main)' }}
              />
              <Lock className="w-4 h-4 text-gray-400 absolute right-3 top-3 pointer-events-none" />
            </div>
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting || !code.trim()}
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-md transition cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isSubmitting ? 'Verifying Credentials...' : 'Verify Password & Join Group'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
