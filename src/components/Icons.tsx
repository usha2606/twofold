import React from 'react';
import type { CardType } from '../game/types';

/** Bespoke inline SVG title lockup for Twofold — warm serif display + interlocking crescent mark */
export function TwofoldTitleLockup({ className = '' }: { className?: string }) {
  return (
    <div className={`select-none ${className}`}>
      <svg
        viewBox="0 0 380 112"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full max-w-[360px] h-auto"
        role="img"
        aria-label="Twofold"
      >
        {/* Interlocking brass rings emblem above hairline */}
        <g transform="translate(2, 6)">
          <circle cx="14" cy="14" r="10.5" stroke="#D4A14A" strokeWidth="1.5" />
          <circle cx="26" cy="14" r="10.5" stroke="#F8F4EC" strokeWidth="1.35" strokeOpacity="0.88" />
          <path d="M48 14 H104" stroke="#D4A14A" strokeWidth="1" strokeOpacity="0.55" />
          <path d="M112 10 L114.2 14 L112 18 L109.8 14 Z" fill="#D4A14A" />
        </g>

        {/* Main display wordmark */}
        <text
          x="0"
          y="92"
          fill="#F8F4EC"
          fontFamily="Fraunces, Georgia, serif"
          fontSize="74"
          fontWeight="600"
          letterSpacing="-0.03em"
        >
          Twofold
        </text>
      </svg>
    </div>
  );
}

/** Custom playing card suit emblems */
export function SuitEmblem({
  type,
  className = 'w-5 h-5',
}: {
  type: CardType;
  className?: string;
}) {
  if (type === 'sync') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 20.5s-7.4-4.7-9.3-9.1C1.3 8.1 3.3 4.5 6.9 4.5c2 0 3.7 1.1 5.1 2.9 1.4-1.8 3.1-2.9 5.1-2.9 3.6 0 5.6 3.6 4.2 6.9-1.9 4.4-9.3 9.1-9.3 9.1z" />
      </svg>
    );
  }
  if (type === 'predict') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 2.2L20.8 12 12 21.8 3.2 12 12 2.2z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 3.2c2.2 0 3.9 1.7 3.9 3.8 0 .9-.3 1.7-.8 2.4.5-.2 1-.3 1.6-.3 2.2 0 3.9 1.7 3.9 3.8s-1.7 3.8-3.9 3.8c-1.5 0-2.8-.8-3.5-2-.1 2.1.6 3.8 1.9 5.2H8.9c1.3-1.4 2-3.1 1.9-5.2-.7 1.2-2 2-3.5 2-2.2 0-3.9-1.7-3.9-3.8s1.7-3.8 3.9-3.8c.6 0 1.1.1 1.6.3-.5-.7-.8-1.5-.8-2.4 0-2.1 1.7-3.8 3.9-3.8z" />
    </svg>
  );
}

/** Miniature interlocking rings divider for cards and modals */
export function BrassDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px flex-1 bg-[#d4a14a]/30" />
      <svg width="26" height="14" viewBox="0 0 26 14" fill="none">
        <circle cx="9.5" cy="7" r="5" stroke="#D4A14A" strokeWidth="1.2" strokeOpacity="0.85" />
        <circle cx="16.5" cy="7" r="5" stroke="#D4A14A" strokeWidth="1.2" strokeOpacity="0.55" />
      </svg>
      <span className="h-px flex-1 bg-[#d4a14a]/30" />
    </div>
  );
}

/** Brass double-down token chip icon */
export function DoubleTokenIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="6.5" stroke="currentColor" strokeWidth="0.9" strokeDasharray="2 2" />
      <text
        x="12"
        y="15.5"
        textAnchor="middle"
        fill="currentColor"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        2×
      </text>
    </svg>
  );
}
