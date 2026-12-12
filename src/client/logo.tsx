import React from 'react';

export function NotifyIcon({ size }: { size?: number }) {
  const s = size ?? 16;
  return (
    <svg
      width={s}
      height={s}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ display: 'block', flexShrink: 0 }}
    >
      <path d="M12.25 10.75H3.75c.6-.75.95-1.7.95-2.75V6.6a3.3 3.3 0 0 1 6.6 0V8c0 1.05.35 2 .95 2.75Z" />
      <path d="M6.6 12.6a1.55 1.55 0 0 0 2.8 0" />
    </svg>
  );
}
