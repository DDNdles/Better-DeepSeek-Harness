import React from 'react';

export function OutputStyleIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" stroke="currentColor"
      strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="dos-logo">
      <path d="M4 34h15m26-4 14-8M46 33l14 1m-14 3 12 9M32 12l20 36H12z" />
      <path d="m21 34 21-2" strokeWidth="3.5" />
    </svg>
  );
}
