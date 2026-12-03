import React from 'react';
import { Camera } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 py-12">
      <div className="relative flex h-12 w-12 items-center justify-center">
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-gold-500/20 border-t-gold-500" />
        <Camera className="h-5 w-5 text-gold-400" />
      </div>
      <p className="text-sm text-neutral-400">{label}</p>
    </div>
  );
}
