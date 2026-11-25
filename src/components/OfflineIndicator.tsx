import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-20 right-4 z-40 flex items-center gap-2 rounded-2xl border border-amber-brand/25 bg-amber-soft px-3.5 py-2 text-xs font-bold text-amber-brand shadow-md no-print"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>オフライン動作中 · 記録はこの端末に保存されます</span>
    </div>
  );
};
