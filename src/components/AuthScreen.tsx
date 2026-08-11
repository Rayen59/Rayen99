import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Lock, Mail, User, Sparkles, ShieldCheck, ArrowRight, UserPlus, LogIn, AlertCircle } from 'lucide-react';

export const AuthScreen: React.FC = () => {
  const { login, register, isAuthenticated } = useApp();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');

  // Form states
  const [email, setEmail] = useState('rayenbouazizi337@gmail.com');
  const [password, setPassword] = useState('12345678');
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [avatar] = useState('https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80');

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (isAuthenticated) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setLoading(true);

    try {
      if (mode === 'signup') {
        const res = await register(email, password, displayName || 'New User', username || email.split('@')[0], bio, avatar);
        if (!res.success) {
          setErrorMessage(res.error || 'Failed to register account.');
        }
      } else {
        const res = await login(email, password);
        if (!res.success) {
          setErrorMessage(res.error || 'Invalid credentials or account not found.');
        }
      }
    } catch {
      setErrorMessage('An unexpected network error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoUser = async (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('1234');
    setErrorMessage(null);
    setLoading(true);
    await login(demoEmail, '1234');
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0d0717] text-white overflow-y-auto animate-fade-in">
      <div className="w-full max-w-md p-6 sm:p-8 space-y-8">
        {/* Wavegram Pink Logo Badge */}
        <div className="text-center space-y-4">
          <div className="w-20 h-20 rounded-3xl bg-pink-500 text-white flex items-center justify-center mx-auto text-2xl font-black shadow-xl shadow-pink-500/25 tracking-tight">
            WG
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Welcome to <span className="text-pink-500">Wavegram</span>
            </h1>
            <p className="text-sm text-pink-200/60 mt-1 font-medium">
              {mode === 'signin' ? 'Sign in to continue' : 'Create your account to continue'}
            </p>
          </div>
        </div>

        {/* Error Alert Box */}
        {errorMessage && (
          <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-medium flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div className="flex-1 leading-snug">{errorMessage}</div>
          </div>
        )}

        {/* Main Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {mode === 'signup' && (
            <>
              <div>
                <label className="block text-[11px] font-bold text-pink-200/80 uppercase tracking-wider mb-2">
                  FULL NAME
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rayen Bouazizi"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-2xl bg-[#231338] border border-[#341b4e] outline-none focus:border-pink-500 text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-pink-200/80 uppercase tracking-wider mb-2">
                  USERNAME
                </label>
                <input
                  type="text"
                  required
                  placeholder="rayen_b"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-2xl bg-[#231338] border border-[#341b4e] outline-none focus:border-pink-500 text-white text-sm"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-[11px] font-bold text-pink-200/80 uppercase tracking-wider mb-2">
              EMAIL
            </label>
            <input
              type="email"
              required
              placeholder="rayenbouazizi337@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3.5 rounded-2xl bg-[#231338] border border-[#341b4e] outline-none focus:border-pink-500 text-white text-sm"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-pink-200/80 uppercase tracking-wider mb-2">
              PASSWORD
            </label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3.5 rounded-2xl bg-[#231338] border border-[#341b4e] outline-none focus:border-pink-500 text-white text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-full bg-pink-500 hover:bg-pink-600 active:scale-[0.99] disabled:opacity-50 text-white font-bold text-base shadow-lg shadow-pink-500/30 transition cursor-pointer mt-3"
          >
            {loading ? (
              <span>Processing...</span>
            ) : mode === 'signin' ? (
              <span>Log In</span>
            ) : (
              <span>Sign Up</span>
            )}
          </button>
        </form>

        {/* Mode Switcher Link */}
        <div className="text-center text-sm text-zinc-400">
          {mode === 'signin' ? (
            <p>
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setErrorMessage(null);
                }}
                className="text-pink-400 font-bold hover:underline cursor-pointer"
              >
                Sign up
              </button>
            </p>
          ) : (
            <p>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setErrorMessage(null);
                }}
                className="text-pink-400 font-bold hover:underline cursor-pointer"
              >
                Log in
              </button>
            </p>
          )}
        </div>

        {/* Quick Demo Accounts */}
        <div className="pt-4 border-t border-[#231338] text-center space-y-2">
          <p className="text-[11px] text-zinc-500 font-semibold uppercase tracking-wider">
            Quick Demo Login Accounts:
          </p>
          <div className="flex flex-wrap gap-2 justify-center">
            <button
              type="button"
              onClick={() => handleQuickDemoUser('alice@freedom.org')}
              className="px-3 py-1.5 rounded-xl bg-[#1f1131] hover:bg-[#2c1845] text-pink-300 text-xs border border-[#341b4e] transition cursor-pointer"
            >
              👩‍💻 Alice
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemoUser('bob@cyber.io')}
              className="px-3 py-1.5 rounded-xl bg-[#1f1131] hover:bg-[#2c1845] text-pink-300 text-xs border border-[#341b4e] transition cursor-pointer"
            >
              👨‍💻 Bob
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemoUser('charlie@admin.net')}
              className="px-3 py-1.5 rounded-xl bg-[#1f1131] hover:bg-[#2c1845] text-pink-300 text-xs border border-[#341b4e] transition cursor-pointer"
            >
              🛡️ Charlie
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
