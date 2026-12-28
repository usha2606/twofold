import React, { useState } from 'react';
import { CARD_TYPE_META } from '../game/types';
import type { CardType } from '../game/types';
import { SuitEmblem } from './Icons';

const CARD_BACK_SRC = '/src/assets/images/card_back_pattern_1798459820620.jpg';

/** Tactile face-down velvet card back with image + resilient CSS fallback */
export function CardBackSurface({
  label,
  sublabel,
}: {
  label?: string;
  sublabel?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl border border-[#d4a14a]/50 bg-[#0d302b] shadow-[0_14px_30px_-10px_rgba(0,0,0,0.68)]">
      {!imgFailed ? (
        <img
          src={CARD_BACK_SRC}
          alt="Patterned playing card back"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover scale-[1.22] opacity-95"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_center,#174740_0%,#0b2622_100%)] p-3">
          <div className="flex h-full w-full items-center justify-center rounded-lg border border-[#d4a14a]/55">
            <div className="h-10 w-10 rounded-full border border-[#d4a14a]/70" />
          </div>
        </div>
      )}

      {(label || sublabel) && (
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#061815]/95 via-[#061815]/80 to-transparent px-3 pb-3 pt-8 text-center">
          {label && (
            <p className="text-xs font-semibold tracking-wide text-[#f8f4ec] truncate">{label}</p>
          )}
          {sublabel && (
            <p className="mt-0.5 text-[11px] text-[#e2be76] truncate">{sublabel}</p>
          )}
        </div>
      )}
    </div>
  );
}

/** Mini 3D flippable answer card shown in each player's table slot during Sync / Predict rounds */
export function AnswerSlotCard({
  playerName,
  cardType,
  isLocked,
  isRevealed,
  answerText,
  tagText,
  highlightTone = 'neutral',
}: {
  playerName: string;
  cardType: CardType;
  isLocked: boolean;
  isRevealed: boolean;
  answerText?: string;
  tagText?: string;
  highlightTone?: 'neutral' | 'match' | 'miss';
}) {
  const meta = CARD_TYPE_META[cardType];

  const ringClass =
    highlightTone === 'match'
      ? 'border-[#d4a14a] ring-2 ring-[#d4a14a]/40'
      : highlightTone === 'miss'
        ? 'border-[#1b2422]/20'
        : 'border-[#c9b896]/60';

  return (
    <div className="flex flex-col items-center gap-2">
      <span className="text-xs font-medium tracking-wide text-[#d7e2dd]/85 whitespace-nowrap">
        {playerName}
      </span>

      <div className="card-scene h-[142px] w-[112px] sm:h-[158px] sm:w-[126px]">
        {!isLocked && !isRevealed ? (
          <div className="slot-shadow flex h-full w-full flex-col items-center justify-center rounded-xl border border-dashed border-[#d4a14a]/30 bg-[#081d1a]/55 px-2 text-center">
            <span className="text-xs text-[#9fb3ac]">Waiting</span>
          </div>
        ) : (
          <div className={`card-flipper ${isRevealed ? 'is-flipped' : ''}`}>
            {/* Back (locked, secret) */}
            <div className="card-face">
              <CardBackSurface sublabel="Sealed" />
            </div>

            {/* Front (revealed answer) */}
            <div
              className={`card-face card-face-front linen-card flex h-full w-full flex-col justify-between rounded-xl border p-2.5 text-[#1b2422] ${ringClass}`}
            >
              <div className="flex items-center justify-between text-[10px] font-semibold">
                <span className={meta.accentText}>{meta.suit}</span>
                {tagText ? (
                  <span className="text-[#5a6663] truncate max-w-[82px]">{tagText}</span>
                ) : (
                  <span className="text-[#5a6663]">Pick</span>
                )}
              </div>

              <div className="my-auto py-1 text-center">
                <p className="font-display text-[13px] sm:text-sm font-semibold leading-snug text-[#1b2422] break-words">
                  {answerText || '—'}
                </p>
              </div>

              <div className="flex items-center justify-between text-[10px] font-semibold">
                <span className="text-[#8a7d65] truncate max-w-[78px]">{playerName}</span>
                <SuitEmblem type={cardType} className={`w-3 h-3 ${meta.accentText}`} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
