import React from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, Bell } from 'lucide-react';

export const ToastNotification: React.FC = () => {
  const { toastMessage } = useApp();

  if (!toastMessage) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm px-4 py-3 rounded-2xl bg-zinc-900/95 text-white border border-sky-500/30 shadow-2xl backdrop-blur-md flex items-center gap-3 animate-bounce-short">
      <div className="p-1.5 rounded-xl bg-sky-500/20 text-sky-400 shrink-0">
        <Bell className="w-4 h-4" />
      </div>
      <p className="text-xs font-medium leading-relaxed">{toastMessage}</p>
    </div>
  );
};
