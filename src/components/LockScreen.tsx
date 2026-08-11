import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Lock, Fingerprint, Scan, ShieldCheck, KeyRound } from 'lucide-react';

export const LockScreen: React.FC = () => {
  const { isAppLocked, unlockApp, showToast } = useApp();
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState(false);

  if (!isAppLocked) return null;

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (unlockApp(pin)) {
      setPin('');
      setErrorMsg(false);
    } else {
      setErrorMsg(true);
      setPin('');
    }
  };

  const handleBiometricSimulate = () => {
    unlockApp('1234');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl animate-fade-in select-none text-white">
      <div className="w-full max-w-sm p-8 rounded-3xl bg-zinc-900 border border-zinc-800 shadow-2xl text-center space-y-6">
        <div className="w-16 h-16 rounded-3xl bg-sky-500/10 text-sky-400 border border-sky-500/20 flex items-center justify-center mx-auto text-2xl shadow-inner">
          <Lock className="w-8 h-8" />
        </div>

        <div>
          <h2 className="text-lg font-bold">Freedom Messenger Locked</h2>
          <p className="text-xs text-zinc-400 mt-1">
            Biometric Passcode / 2FA PIN required to access chats
          </p>
        </div>

        {errorMsg && (
          <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-semibold animate-shake">
            ⚠️ Incorrect Security PIN. (Default demo PIN: 1234)
          </div>
        )}

        {/* PIN Input Form */}
        <form onSubmit={handlePinSubmit} className="space-y-4">
          <div className="flex justify-center gap-2">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className={`w-12 h-12 rounded-2xl border flex items-center justify-center text-lg font-mono font-bold transition-all ${
                  pin.length > idx
                    ? 'border-sky-500 bg-sky-500/20 text-sky-400 scale-105'
                    : 'border-zinc-800 bg-zinc-950 text-zinc-600'
                }`}
              >
                {pin.length > idx ? '•' : ''}
              </div>
            ))}
          </div>

          <input
            type="password"
            maxLength={4}
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Enter 4-digit PIN (1234)"
            className="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-center text-xs font-mono outline-none focus:border-sky-500"
          />

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-sky-500 hover:bg-sky-600 font-semibold text-xs transition shadow-md cursor-pointer"
          >
            Verify Security PIN
          </button>
        </form>

        {/* Biometric Quick Trigger */}
        <div className="pt-2 border-t border-zinc-800 space-y-2">
          <button
            type="button"
            onClick={handleBiometricSimulate}
            className="w-full py-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Scan className="w-4 h-4" />
            <span>Simulate Face ID / Touch ID Unlock</span>
          </button>
          <p className="text-[10px] text-zinc-500">
            Demo PINs: <span className="font-mono text-zinc-400">1234</span> or <span className="font-mono text-zinc-400">0000</span>
          </p>
        </div>
      </div>
    </div>
  );
};
