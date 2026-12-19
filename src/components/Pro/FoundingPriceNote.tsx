import React, { useId } from 'react';
import { foundingPrice } from '../../config/examPass';
import './FoundingPriceNote.css';

// A light displacement filter makes the strokes look pencil-drawn rather than vector-clean.
function Pencil({ id }: { id: string }) {
  return (
    <defs>
      <filter id={id}>
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} />
        <feDisplacementMap in="SourceGraphic" scale={2.2} />
      </filter>
    </defs>
  );
}

// Hand-drawn founding price note: a pencil arrow and a short margin note.
// Renders nothing once the founding price has ended (see config/examPass.ts).
export default function FoundingPriceNote({ className = '' }: { className?: string }) {
  const filterId = 'pencil' + useId().replace(/:/g, '');
  const founding = foundingPrice();
  if (!founding) return null;
  return (
    <p className={('founding-note ' + className).trim()}>
      <svg className="founding-arrow" viewBox="0 0 60 40" aria-hidden="true" focusable="false">
        <Pencil id={filterId} />
        <g filter={'url(#' + filterId + ')'}>
          <path d="M4 6 C 18 4, 34 14, 44 30" />
          <path d="M36 28 L45 32 L46 22" />
        </g>
      </svg>
      <span>Founding price. Goes to {founding.nextPrice} after {founding.lastDay}.</span>
    </p>
  );
}

// Wraps a price in a loose pencil circle while the founding price runs.
export function CircledPrice({ children }: { children: React.ReactNode }) {
  const filterId = 'pencil' + useId().replace(/:/g, '');
  if (!foundingPrice()) return <>{children}</>;
  return (
    <span className="founding-circled">
      {children}
      <svg viewBox="0 0 120 60" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <Pencil id={filterId} />
        <path filter={'url(#' + filterId + ')'} d="M14 33 C 10 14, 52 4, 82 8 C 110 12, 118 30, 104 44 C 88 58, 34 58, 16 46 C 6 39, 12 22, 30 15" />
      </svg>
    </span>
  );
}
