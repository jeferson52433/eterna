import React from 'react';
import { ExternalLink } from 'lucide-react';

const YT_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

interface YouTubeEmbedPlayerProps {
  videoId: string;
  title: string;
  channelTitle?: string | null;
  duration?: string | null;
  songDedication?: string | null;
  watchLabel?: string;
  attributionLabel?: string;
}

/**
 * Official, visible, policy-compliant YouTube embedded player.
 * - Uses youtube-nocookie.com official iframe embed
 * - Remains clearly visible with proper aspect ratio (min 200px tall)
 * - Strictly user-initiated playback (no autoplay, no hidden audio extraction)
 */
export function YouTubeEmbedPlayer({
  videoId,
  title,
  channelTitle,
  duration,
  songDedication,
  watchLabel = 'Open on YouTube',
  attributionLabel = 'Played via official YouTube player',
}: YouTubeEmbedPlayerProps) {
  if (!YT_ID_REGEX.test(videoId)) {
    return null;
  }

  const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1`;
  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;

  return (
    <div className="border border-[#D4AF7A]/25 bg-[#120B0E]">
      <div className="relative aspect-video min-h-[210px] w-full bg-black">
        <iframe
          src={embedUrl}
          title={title || 'YouTube music player'}
          className="h-full w-full"
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3 px-4 py-3">
        <div className="min-w-0">
          <p className="truncate text-sm text-[#F5EFE8]">{title}</p>
          <p className="mt-0.5 text-xs text-[#C4B3A8]">
            {channelTitle || 'YouTube'}
            {duration ? ` · ${duration}` : ''}
          </p>
          {songDedication && (
            <p className="mt-1.5 text-xs italic text-[#D4AF7A]">“{songDedication}”</p>
          )}
        </div>

        <a
          href={watchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 text-[11px] text-[#C4B3A8] transition-colors hover:text-[#D4AF7A]"
        >
          <span>{watchLabel}</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      <div className="border-t border-[#F5EFE8]/8 px-4 py-2 text-[11px] text-[#C4B3A8]/70">
        {attributionLabel}
      </div>
    </div>
  );
}
