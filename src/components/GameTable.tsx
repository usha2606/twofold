import React, { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  ArrowRight,
  SkipForward,
  Menu,
} from 'lucide-react';
import { CARD_TYPE_META } from '../game/types';
import type { GameSnapshot } from '../game/types';
import {
  getMaxChemistry,
  resolveOptionText,
  resolvePromptText,
} from '../game/engine';
import { parlorAudio } from '../game/audio';
import { BrassDivider, DoubleTokenIcon, SuitEmblem } from './Icons';
import { AnswerSlotCard, CardBackSurface } from './PlayingCard';

const TABLE_BG_SRC = '/src/assets/images/table_velvet_bg_1798459820371.jpg';

interface GameTableProps {
  snapshot: GameSnapshot;
  muted: boolean;
  onToggleMute: () => void;
  onOpenPause: () => void;
  onPickOption: (optionIndex: number) => void;
  onRevealCurtain: () => void;
  onToggleDouble: () => void;
  onSparkComplete: () => void;
  onSparkPass: () => void;
  onNextRound: () => void;
  onToggleSaveCurrent: () => void;
  toastText: string | null;
}

export function GameTable({
  snapshot,
  muted,
  onToggleMute,
  onOpenPause,
  onPickOption,
  onRevealCurtain,
  onToggleDouble,
  onSparkComplete,
  onSparkPass,
  onNextRound,
  onToggleSaveCurrent,
  toastText,
}: GameTableProps) {
  const [bgFailed, setBgFailed] = useState(false);

  const card = snapshot.cards[snapshot.currentIndex];
  const cardMeta = CARD_TYPE_META[card.type];
  const maxChem = getMaxChemistry(snapshot.totalRounds);
  const chemPercent = Math.min(100, Math.round((snapshot.chemistry / maxChem) * 100));

  const p0 = snapshot.players[0];
  const p1 = snapshot.players[1];

  // For Predict rounds, hotSeat answers first, then guesser tries to read their mind.
  const hotSeat = snapshot.players[snapshot.hotSeatId];
  const guesser = snapshot.players[snapshot.hotSeatId === 0 ? 1 : 0];

  const firstActor = card.type === 'predict' ? hotSeat : p0;
  const secondActor = card.type === 'predict' ? guesser : p1;

  const activeActor =
    snapshot.phase === 'P1_PICK'
      ? firstActor
      : snapshot.phase === 'P2_PICK'
        ? secondActor
        : null;

  const isGuesserTurn = card.type === 'predict' && snapshot.phase === 'P2_PICK';
  const resolvedPrompt = resolvePromptText(card.prompt, hotSeat.name, guesser.name);
  const resolvedOptions = card.options
    ? card.options.map((opt) => resolveOptionText(opt, p0.name, p1.name))
    : [];

  // Spark hourglass timer state (local to active spark card)
  const initialTimer = card.timerSeconds ?? 45;
  const [timeLeft, setTimeLeft] = useState(initialTimer);
  const [timerRunning, setTimerRunning] = useState(false);
  const tickRef = useRef<number | null>(null);

  useEffect(() => {
    setTimeLeft(card.timerSeconds ?? 45);
    setTimerRunning(false);
  }, [card.id, card.timerSeconds]);

  useEffect(() => {
    if (!timerRunning || snapshot.phase !== 'SPARK_ACTIVE') {
      if (tickRef.current) window.clearInterval(tickRef.current);
      return;
    }

    tickRef.current = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (tickRef.current) window.clearInterval(tickRef.current);
    };
  }, [timerRunning, snapshot.phase]);

  const prevTimeRef = useRef(timeLeft);
  useEffect(() => {
    if (snapshot.phase !== 'SPARK_ACTIVE') {
      prevTimeRef.current = timeLeft;
      return;
    }
    if (prevTimeRef.current > timeLeft) {
      if (timeLeft === 0) {
        parlorAudio.playTimerDone();
      } else if (timeLeft <= 5 && timeLeft > 0) {
        parlorAudio.playTick();
      }
    }
    prevTimeRef.current = timeLeft;
  }, [timeLeft, snapshot.phase]);

  const timerProgress = initialTimer > 0 ? timeLeft / initialTimer : 0;
  const totalPasses = p0.passTokens + p1.passTokens;

  // Determine left/right card slot props during sync/predict
  const isRevealed = snapshot.phase === 'REVEAL' && snapshot.lastResult;
  const firstPickIdx = snapshot.currentPicks[firstActor.id];
  const secondPickIdx = snapshot.currentPicks[secondActor.id];

  const slotTone = (playerId: 0 | 1): 'neutral' | 'match' | 'miss' => {
    if (!isRevealed) return 'neutral';
    if (snapshot.lastResult?.matched) return 'match';
    if (card.type === 'predict' && playerId === snapshot.hotSeatId) return 'neutral';
    return 'miss';
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-hidden bg-[#0a231f] text-[#f8f4ec]">
      {/* Velvet Table Texture */}
      {!bgFailed && (
        <img
          src={TABLE_BG_SRC}
          alt="Emerald velvet playing card table with inlaid brass trim"
          referrerPolicy="no-referrer"
          onError={() => setBgFailed(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-90"
        />
      )}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 44%, rgba(16,52,46,0.15) 0%, rgba(5,19,16,0.68) 100%)',
        }}
      />

      {/* Compact Top HUD Strip — low occlusion, crisp tabular figures */}
      <header className="relative z-20 mx-auto flex w-full max-w-[1260px] items-center justify-between gap-3 px-4 pt-3.5 pb-2 sm:px-8 sm:pt-4">
        {/* Player 1 Score Block */}
        <div
          className={`flex min-w-0 items-center gap-2.5 rounded-lg border px-3 py-1.5 transition-colors ${
            activeActor?.id === 0
              ? 'border-[#d4a14a]/80 bg-[#123832]/90'
              : 'border-[#d4a14a]/22 bg-[#081f1c]/70'
          }`}
        >
          <span className="max-w-[92px] truncate text-xs font-semibold text-[#f8f4ec] sm:max-w-[130px]">
            {p0.name}
          </span>
          <span className="text-sm font-bold text-[#e6be72] tabular-nums">{p0.score}</span>
          {p0.doubleTokens > 0 && (
            <span
              className="hidden sm:inline-flex items-center text-[#d4a14a]"
              title="Double-down token ready"
            >
              <DoubleTokenIcon className="h-4 w-4" />
            </span>
          )}
        </div>

        {/* Center Shared Chemistry & Round Progress */}
        <div className="flex flex-1 max-w-[340px] flex-col items-center gap-1 px-2">
          <div className="flex w-full items-center justify-between text-[11px] font-medium text-[#d4e1dc] tabular-nums">
            <span>
              Round {snapshot.currentIndex + 1} / {snapshot.totalRounds}
            </span>
            <span className="text-[#e6be72]">
              Chemistry {snapshot.chemistry}
              {snapshot.streak >= 2 ? ` · ${snapshot.streak} streak` : ''}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#061815]/85 ring-1 ring-[#d4a14a]/25">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#b5842e] via-[#d4a14a] to-[#ecd088] transition-all duration-300 ease-out"
              style={{ width: `${chemPercent}%` }}
            />
          </div>
        </div>

        {/* Right: Player 2 Score + Utility Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            className={`flex min-w-0 items-center gap-2.5 rounded-lg border px-3 py-1.5 transition-colors ${
              activeActor?.id === 1
                ? 'border-[#d4a14a]/80 bg-[#123832]/90'
                : 'border-[#d4a14a]/22 bg-[#081f1c]/70'
            }`}
          >
            {p1.doubleTokens > 0 && (
              <span
                className="hidden sm:inline-flex items-center text-[#d4a14a]"
                title="Double-down token ready"
              >
                <DoubleTokenIcon className="h-4 w-4" />
              </span>
            )}
            <span className="text-sm font-bold text-[#e6be72] tabular-nums">{p1.score}</span>
            <span className="max-w-[92px] truncate text-xs font-semibold text-[#f8f4ec] sm:max-w-[130px]">
              {p1.name}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="focus-brass flex h-9 w-9 items-center justify-center rounded-lg border border-[#d4a14a]/24 bg-[#081f1c]/75 text-[#e6edea] transition-colors hover:border-[#d4a14a]/60"
          >
            {muted ? <VolumeX className="h-4 w-4 text-[#9cb0a9]" /> : <Volume2 className="h-4 w-4 text-[#d4a14a]" />}
          </button>

          <button
            type="button"
            onClick={onOpenPause}
            aria-label="Pause menu"
            className="focus-brass flex h-9 w-9 items-center justify-center rounded-lg border border-[#d4a14a]/24 bg-[#081f1c]/75 text-[#e6edea] transition-colors hover:border-[#d4a14a]/60"
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Playfield — generous unobstructed velvet table framing */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1160px] flex-1 flex-col items-center justify-center px-4 py-4 sm:px-8 sm:py-6">
        {/* Privacy Pass Curtain */}
        {snapshot.phase === 'CURTAIN_TO_P2' ? (
          <div className="animate-pop-in flex flex-col items-center text-center">
            <div className="h-[250px] w-[184px] sm:h-[280px] sm:w-[204px] animate-gentle-float">
              <CardBackSurface
                label={`${firstActor.name} locked in`}
                sublabel={`Pass to ${secondActor.name}`}
              />
            </div>

            <h2 className="mt-6 font-display text-2xl font-semibold text-[#f8f4ec] sm:text-3xl text-balance">
              Hand it to {secondActor.name}
            </h2>
            <p className="mt-1.5 text-sm text-[#c4d5cf]">
              {card.type === 'predict'
                ? `${firstActor.name}’s real answer is sealed face down.`
                : `No peeking — ready to lock in your own pick?`}
            </p>

            <button
              type="button"
              onClick={onRevealCurtain}
              className="focus-brass brass-coin mt-6 inline-flex h-12 items-center gap-2 rounded-lg px-8 text-sm font-semibold text-[#181f1d] transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
            >
              <span>I’m {secondActor.name} — Show Options</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : card.type === 'spark' ? (
          /* SPARK MOMENT CARD LAYOUT */
          <div key={card.id} className="animate-deal-in flex w-full max-w-[620px] flex-col items-center">
            <div className="linen-card relative w-full rounded-2xl border border-[#c9b896]/70 p-6 text-[#1b2422] sm:p-9">
              {/* Thin inner brass frame */}
              <div className="pointer-events-none absolute inset-3 rounded-xl border border-[#25735c]/22" />

              <div className="relative flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <SuitEmblem type="spark" className={`h-4 w-4 ${cardMeta.accentText}`} />
                  <span className={`text-xs font-semibold tracking-wide ${cardMeta.accentText}`}>
                    {cardMeta.label}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onToggleSaveCurrent}
                  aria-label={snapshot.currentSaved ? 'Remove bookmark' : 'Save prompt to keepsakes'}
                  className={`focus-brass inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs font-medium transition-colors ${
                    snapshot.currentSaved
                      ? 'text-[#a63434]'
                      : 'text-[#62706d] hover:text-[#1b2422]'
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5" fill={snapshot.currentSaved ? 'currentColor' : 'none'} />
                  <span>{snapshot.currentSaved ? 'Saved' : 'Save'}</span>
                </button>
              </div>

              <h2 className="relative mt-6 font-display text-2xl font-semibold leading-snug text-[#1b2422] sm:text-[30px] text-balance">
                {resolvedPrompt}
              </h2>

              {card.sparkHint && (
                <p className="relative mt-3 text-sm leading-relaxed text-[#52605d]">
                  {card.sparkHint}
                </p>
              )}

              {/* Built-in tactile hourglass ring timer */}
              <div className="relative mt-7 flex flex-col items-center justify-between gap-5 border-t border-[#1b2422]/10 pt-6 sm:flex-row">
                <div className="flex items-center gap-4">
                  <div className="relative flex h-14 w-14 items-center justify-center shrink-0">
                    <svg viewBox="0 0 48 48" className="h-14 w-14 -rotate-90">
                      <circle
                        cx="24"
                        cy="24"
                        r="20"
                        fill="none"
                        stroke="#ded6c7"
                        strokeWidth="3.5"
                      />
                      <circle
                        cx="24"
                        cy="24"
                        r="20"
                        fill="none"
                        stroke={timeLeft === 0 ? '#be4646' : '#25735c'}
                        strokeWidth="3.5"
                        strokeDasharray={`${2 * Math.PI * 20}`}
                        strokeDashoffset={`${2 * Math.PI * 20 * (1 - timerProgress)}`}
                        strokeLinecap="round"
                        className="transition-[stroke-dashoffset] duration-300 linear"
                      />
                    </svg>
                    <span className="absolute text-sm font-bold text-[#1b2422] tabular-nums">
                      {timeLeft}s
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (timeLeft === 0) setTimeLeft(initialTimer);
                        setTimerRunning((r) => !r);
                      }}
                      className="focus-brass inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#1b2422]/18 bg-[#efe9dc] px-3.5 text-xs font-semibold text-[#1b2422] hover:bg-[#e5ddcd]"
                    >
                      {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                      <span>{timerRunning ? 'Pause' : timeLeft === 0 ? 'Restart' : 'Start Timer'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTimerRunning(false);
                        setTimeLeft(initialTimer);
                      }}
                      aria-label="Reset timer"
                      className="focus-brass flex h-10 w-10 items-center justify-center rounded-lg border border-[#1b2422]/14 text-[#52605d] hover:bg-[#e9e2d3] hover:text-[#1b2422]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex w-full items-center gap-2.5 sm:w-auto">
                  {totalPasses > 0 && (
                    <button
                      type="button"
                      onClick={onSparkPass}
                      className="focus-brass inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#1b2422]/20 px-4 text-xs font-semibold text-[#485754] transition-colors hover:bg-[#ebe4d6] sm:flex-initial whitespace-nowrap"
                    >
                      <SkipForward className="h-3.5 w-3.5" />
                      <span>Pass ({totalPasses})</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onSparkComplete}
                    className="focus-brass inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#1d5e4b] px-5 text-sm font-semibold text-[#f8f4ec] transition-colors hover:bg-[#174d3d] sm:flex-initial whitespace-nowrap"
                  >
                    <Check className="h-4 w-4" />
                    <span>Complete (+2)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* SYNC & PREDICT CARD TABLE LAYOUT */
          <div
            key={card.id}
            className="animate-deal-in flex w-full flex-col items-center gap-5 lg:gap-6"
          >
            {/* Active Prompt Card + Flanking Face-Down Player Slots on desktop */}
            <div className="grid w-full items-center gap-5 lg:grid-cols-[150px_1fr_150px]">
              {/* Left Player Card Slot (Desktop) */}
              <div className="hidden lg:flex justify-center">
                <AnswerSlotCard
                  playerName={firstActor.name}
                  cardType={card.type}
                  isLocked={firstPickIdx !== null}
                  isRevealed={Boolean(isRevealed)}
                  answerText={firstPickIdx !== null ? resolvedOptions[firstPickIdx] : undefined}
                  tagText={card.type === 'predict' ? 'Truth' : 'Pick'}
                  highlightTone={slotTone(firstActor.id)}
                />
              </div>

              {/* Center Prompt Linen Card */}
              <div className="linen-card relative mx-auto w-full max-w-[660px] rounded-2xl border border-[#c9b896]/70 px-6 py-5 text-[#1b2422] sm:px-8 sm:py-6">
                <div className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#d4a14a]/28" />

                <div className="relative flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <SuitEmblem type={card.type} className={`h-4 w-4 ${cardMeta.accentText}`} />
                    <span className={cardMeta.accentText}>{cardMeta.label}</span>
                    {snapshot.phase !== 'REVEAL' && activeActor && (
                      <>
                        <span aria-hidden="true" className="text-[#a39986]">·</span>
                        <span className="text-[#3e4c49]">
                          {card.type === 'predict'
                            ? snapshot.phase === 'P1_PICK'
                              ? `${activeActor.name} picks truth`
                              : `${activeActor.name} guesses`
                            : `${activeActor.name}’s turn`}
                        </span>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={onToggleSaveCurrent}
                    aria-label={snapshot.currentSaved ? 'Remove bookmark' : 'Save prompt'}
                    className={`focus-brass inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-medium transition-colors ${
                      snapshot.currentSaved
                        ? 'text-[#a63434]'
                        : 'text-[#6a7774] hover:text-[#1b2422]'
                    }`}
                  >
                    <Bookmark className="h-3.5 w-3.5" fill={snapshot.currentSaved ? 'currentColor' : 'none'} />
                    <span className="hidden sm:inline">{snapshot.currentSaved ? 'Saved' : 'Save'}</span>
                  </button>
                </div>

                <h2 className="relative mt-4 text-center font-display text-xl font-semibold leading-snug text-[#1b2422] sm:text-[26px] text-balance">
                  {resolvedPrompt}
                </h2>
              </div>

              {/* Right Player Card Slot (Desktop) */}
              <div className="hidden lg:flex justify-center">
                <AnswerSlotCard
                  playerName={secondActor.name}
                  cardType={card.type}
                  isLocked={secondPickIdx !== null}
                  isRevealed={Boolean(isRevealed)}
                  answerText={secondPickIdx !== null ? resolvedOptions[secondPickIdx] : undefined}
                  tagText={card.type === 'predict' ? 'Guess' : 'Pick'}
                  highlightTone={slotTone(secondActor.id)}
                />
              </div>
            </div>

            {/* Answer Option Grid OR Reveal Outcome Banner */}
            {snapshot.phase === 'REVEAL' && snapshot.lastResult ? (
              <div className="animate-reveal-banner flex w-full max-w-[660px] flex-col items-center">
                {/* Mobile / Tablet side-by-side flipped cards */}
                <div className="mb-5 flex items-start justify-center gap-5 lg:hidden">
                  <AnswerSlotCard
                    playerName={firstActor.name}
                    cardType={card.type}
                    isLocked={true}
                    isRevealed={true}
                    answerText={firstPickIdx !== null ? resolvedOptions[firstPickIdx] : undefined}
                    tagText={card.type === 'predict' ? 'Truth' : 'Pick'}
                    highlightTone={slotTone(firstActor.id)}
                  />
                  <AnswerSlotCard
                    playerName={secondActor.name}
                    cardType={card.type}
                    isLocked={true}
                    isRevealed={true}
                    answerText={secondPickIdx !== null ? resolvedOptions[secondPickIdx] : undefined}
                    tagText={card.type === 'predict' ? 'Guess' : 'Pick'}
                    highlightTone={slotTone(secondActor.id)}
                  />
                </div>

                <div className="w-full rounded-xl border border-[#d4a14a]/45 bg-[#0b2723]/88 px-6 py-5 text-center shadow-xl">
                  <p className="font-display text-2xl font-semibold text-[#f8f4ec] sm:text-[26px]">
                    {snapshot.lastResult.headline}
                  </p>
                  <p className="mt-1.5 text-sm text-[#c7d7d1] tabular-nums">
                    {snapshot.lastResult.chemistryDelta > 0
                      ? `+${snapshot.lastResult.chemistryDelta} Chemistry`
                      : 'No chemistry change'}
                    {snapshot.lastResult.matched && snapshot.streak >= 2
                      ? ` · ${snapshot.streak} in a row`
                      : ''}
                    {card.type === 'predict' && snapshot.lastResult.doubledBy !== null
                      ? snapshot.lastResult.matched
                        ? ' · Double-down hit!'
                        : ' · Double-down missed'
                      : ''}
                  </p>

                  <BrassDivider className="mx-auto my-4 max-w-[240px]" />

                  <button
                    type="button"
                    onClick={onNextRound}
                    className="focus-brass brass-coin inline-flex h-11 items-center gap-2 rounded-lg px-7 text-sm font-semibold text-[#181f1d] transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <span>
                      {snapshot.currentIndex + 1 >= snapshot.totalRounds
                        ? 'See Our Keepsake'
                        : 'Next Card'}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="w-full max-w-[660px] space-y-3.5">
                {/* Optional Double-Down Brass Chip toggle on Predict Guesser turn */}
                {isGuesserTurn && guesser.doubleTokens > 0 && (
                  <div className="flex items-center justify-center">
                    <button
                      type="button"
                      onClick={onToggleDouble}
                      aria-pressed={snapshot.doubleActive}
                      className={`focus-brass inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-xs font-semibold transition-all duration-150 whitespace-nowrap ${
                        snapshot.doubleActive
                          ? 'brass-coin border-[#f0cf87] text-[#17201e]'
                          : 'border-[#d4a14a]/45 bg-[#0b2723]/80 text-[#e9c880] hover:border-[#d4a14a]'
                      }`}
                    >
                      <DoubleTokenIcon className="h-4 w-4" />
                      <span>
                        {snapshot.doubleActive
                          ? 'Double-Down Active (+2 bonus / -1 miss)'
                          : 'Play Double-Down Token (D)'}
                      </span>
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {resolvedOptions.map((optionText, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => onPickOption(idx)}
                      className="focus-brass group flex min-h-[58px] items-center gap-3.5 rounded-xl border border-[#d4a14a]/32 bg-[#f8f4ec] px-4 py-3 text-left text-[#1b2422] shadow-[0_10px_24px_-12px_rgba(0,0,0,0.65)] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#d4a14a] hover:bg-[#fffdf8] active:translate-y-0"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#1b2422]/15 bg-[#ede6d8] text-xs font-bold text-[#4a5754] tabular-nums transition-colors group-hover:border-[#d4a14a] group-hover:bg-[#d4a14a] group-hover:text-[#18201e]">
                        {idx + 1}
                      </span>
                      <span className="text-sm font-semibold leading-snug">{optionText}</span>
                    </button>
                  ))}
                </div>

                {/* Mobile subtle sealed status indicator */}
                <div className="flex items-center justify-center gap-4 pt-1 text-xs text-[#b5c7c1] lg:hidden">
                  <span>
                    {firstActor.name}: {firstPickIdx !== null ? 'Sealed' : 'Choosing'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {secondActor.name}: {secondPickIdx !== null ? 'Sealed' : 'Waiting'}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Brief floating feedback toast */}
      {toastText && (
        <div
          key={toastText}
          className="animate-toast-rise pointer-events-none fixed bottom-8 left-1/2 z-30 rounded-lg border border-[#d4a14a]/60 bg-[#0b2622]/95 px-4 py-2 text-xs font-semibold text-[#f1d391] shadow-lg whitespace-nowrap"
        >
          {toastText}
        </div>
      )}
    </div>
  );
}
