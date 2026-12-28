import React from 'react';
import { Volume2, VolumeX, RotateCcw, Home, Play } from 'lucide-react';
import { BrassDivider } from './Icons';

interface PauseModalProps {
  muted: boolean;
  useCurtain: boolean;
  onResume: () => void;
  onToggleMute: () => void;
  onToggleCurtain: () => void;
  onRestart: () => void;
  onReturnTitle: () => void;
}

export function PauseModal({
  muted,
  useCurtain,
  onResume,
  onToggleMute,
  onToggleCurtain,
  onRestart,
  onReturnTitle,
}: PauseModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#04100e]/78 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Game Paused"
      onClick={onResume}
    >
      <div
        className="animate-pop-in w-full max-w-[380px] rounded-2xl border border-[#d4a14a]/45 bg-[#0d2b27] p-7 text-center text-[#f8f4ec] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-display text-2xl font-semibold">Paused</h2>
        <p className="mt-1 text-xs text-[#a5bbb4]">Press Esc or click Resume to continue</p>

        <BrassDivider className="my-5" />

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onResume}
            className="focus-brass brass-coin flex h-11 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold text-[#181f1d]"
          >
            <Play className="h-4 w-4" />
            <span>Resume</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className="focus-brass flex h-11 w-full items-center justify-between rounded-lg border border-[#d4a14a]/24 bg-[#09211e] px-4 text-sm font-medium text-[#e6edea] hover:border-[#d4a14a]/55"
          >
            <span>Sound Effects</span>
            <span className="inline-flex items-center gap-1.5 text-xs text-[#d4a14a]">
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              {muted ? 'Off' : 'On'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleCurtain}
            className="focus-brass flex h-11 w-full items-center justify-between rounded-lg border border-[#d4a14a]/24 bg-[#09211e] px-4 text-sm font-medium text-[#e6edea] hover:border-[#d4a14a]/55"
          >
            <span>Hide Picks Between Turns</span>
            <span className="text-xs font-semibold text-[#d4a14a]">
              {useCurtain ? 'On' : 'Off'}
            </span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="focus-brass flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#d4a14a]/24 bg-[#09211e] text-sm font-medium text-[#e6edea] hover:border-[#d4a14a]/55"
          >
            <RotateCcw className="h-4 w-4 text-[#d4a14a]" />
            <span>Deal New Match</span>
          </button>

          <button
            type="button"
            onClick={onReturnTitle}
            className="focus-brass flex h-11 w-full items-center justify-center gap-2 rounded-lg text-sm font-medium text-[#b5c7c1] hover:text-[#f8f4ec]"
          >
            <Home className="h-4 w-4" />
            <span>Return to Title</span>
          </button>
        </div>
      </div>
    </div>
  );
}
