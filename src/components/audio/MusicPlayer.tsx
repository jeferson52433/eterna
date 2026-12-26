import React from 'react';
import { Music2, Pause, Play, Volume2, VolumeX } from 'lucide-react';

interface MusicPlayerProps {
  trackTitle: string;
  songDedication?: string | null;
  isPlaying: boolean;
  volume: number;
  onTogglePlay: () => void;
  onVolumeChange: (v: number) => void;
  playLabel: string;
  pauseLabel: string;
}

export function MusicPlayer({
  trackTitle,
  songDedication,
  isPlaying,
  volume,
  onTogglePlay,
  onVolumeChange,
  playLabel,
  pauseLabel,
}: MusicPlayerProps) {
  return (
    <div className="border border-[#D4AF7A]/25 bg-[#140B0F] px-5 py-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3.5">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? pauseLabel : playLabel}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#D4AF7A] text-[#0A0608] transition-colors hover:bg-[#E2C292]"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-sm text-[#F5EFE8]">
              <Music2 className="h-3.5 w-3.5 shrink-0 text-[#D4AF7A]" />
              <span className="truncate">{trackTitle}</span>
            </div>
            {songDedication && (
              <p className="mt-0.5 truncate text-xs italic text-[#C4B3A8]">
                “{songDedication}”
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onVolumeChange(volume > 0 ? 0 : 0.65)}
            aria-label={volume > 0 ? 'Mute audio' : 'Unmute audio'}
            className="text-[#C4B3A8] hover:text-[#F5EFE8]"
          >
            {volume > 0 ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            aria-label="Audio volume"
            className="h-1 w-20 accent-[#D4AF7A]"
          />
        </div>
      </div>
    </div>
  );
}
