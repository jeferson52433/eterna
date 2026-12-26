import React, { useState } from 'react';
import { AlertCircle, Check, Link2, Loader2, Trash2 } from 'lucide-react';
import { parseYouTubeVideoId } from '../../lib/youtubeUrl';
import { YouTubeTrack } from '../../types/eterna';
import { YouTubeEmbedPlayer } from './YouTubeEmbedPlayer';

interface YouTubeMusicSearchProps {
  selectedTrack: YouTubeTrack | null;
  onSelect: (track: YouTubeTrack) => void;
  onRemove: () => void;
  songDedication?: string;
  placeholder?: string;
  searchButtonLabel?: string;
  selectLabel?: string;
  selectedLabel?: string;
  previewLabel?: string;
  hidePreviewLabel?: string;
  replaceLabel?: string;
  removeLabel?: string;
  noResultsLabel?: string;
  setupTitle?: string;
  setupBody?: string;
  attributionLabel?: string;
  watchLabel?: string;
  errorTooShortLabel?: string;
  errorQuotaLabel?: string;
  errorRateLimitLabel?: string;
  errorUnavailableLabel?: string;
  linkLabel?: string;
  linkHint?: string;
  errorInvalidUrlLabel?: string;
  errorNotEmbeddableLabel?: string;
  errorNotFoundLabel?: string;
  playbackBlockedHint?: string;
}

export function YouTubeMusicSearch({
  selectedTrack,
  onSelect,
  onRemove,
  songDedication,
  placeholder = 'https://youtu.be/...  or  https://music.youtube.com/watch?v=...',
  searchButtonLabel = 'Verify link',
  selectLabel = 'Save song',
  selectedLabel = 'Selected song',
  hidePreviewLabel = 'Close',
  replaceLabel = 'Change link',
  removeLabel = 'Remove',
  attributionLabel = 'Played via official YouTube player',
  watchLabel = 'Open on YouTube',
  errorRateLimitLabel = 'Please wait a moment before trying again.',
  errorUnavailableLabel = 'Could not verify this YouTube link right now.',
  linkLabel = 'Paste your YouTube song link here',
  linkHint = 'Accepts youtube.com, youtu.be, Shorts, and music.youtube.com links.',
  errorInvalidUrlLabel = 'Please paste a valid YouTube link (youtube.com, youtu.be, Shorts or music.youtube.com).',
  errorNotEmbeddableLabel = 'This video cannot be played outside YouTube. Please paste another song link.',
  errorNotFoundLabel = 'This video was not found or is private. Please check the link.',
  playbackBlockedHint = 'If the player shows an error, this video restricts playback outside YouTube. Please choose another link.',
}: YouTubeMusicSearchProps) {
  const [urlInput, setUrlInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [candidate, setCandidate] = useState<YouTubeTrack | null>(null);
  const [showForm, setShowForm] = useState(!selectedTrack);

  const validateUrl = async (rawValue: string) => {
    const trimmed = rawValue.trim();
    if (!trimmed) {
      setErrorMsg(errorInvalidUrlLabel);
      setCandidate(null);
      return;
    }

    const parsedId = parseYouTubeVideoId(trimmed);
    if (!parsedId) {
      setErrorMsg(errorInvalidUrlLabel);
      setCandidate(null);
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setCandidate(null);

    try {
      const resp = await fetch(`/api/youtube/validate?url=${encodeURIComponent(trimmed)}`);
      const data = (await resp.json().catch(() => ({}))) as {
        valid?: boolean;
        error?: string;
        track?: YouTubeTrack;
      };

      if (!resp.ok || !data.valid || !data.track) {
        if (data.error === 'NOT_EMBEDDABLE') {
          setErrorMsg(errorNotEmbeddableLabel);
        } else if (data.error === 'NOT_FOUND') {
          setErrorMsg(errorNotFoundLabel);
        } else if (data.error === 'INVALID_YOUTUBE_URL') {
          setErrorMsg(errorInvalidUrlLabel);
        } else if (data.error === 'RATE_LIMITED') {
          setErrorMsg(errorRateLimitLabel);
        } else {
          setErrorMsg(errorUnavailableLabel);
        }
        return;
      }

      setCandidate(data.track);
      onSelect(data.track);
      setShowForm(false);
      setUrlInput('');
    } catch {
      setErrorMsg(errorUnavailableLabel);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    validateUrl(urlInput);
  };

  const handleSaveCandidate = () => {
    if (!candidate) return;
    onSelect(candidate);
    setCandidate(null);
    setShowForm(false);
    setUrlInput('');
  };

  const handleRemove = () => {
    onRemove();
    setCandidate(null);
    setErrorMsg(null);
    setShowForm(true);
  };

  return (
    <div className="space-y-4">
      {/* Currently Saved YouTube Track with Official Visible Preview */}
      {selectedTrack && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 text-[#D4AF7A]">
              <Check className="h-3.5 w-3.5" />
              <span>{selectedLabel}</span>
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setShowForm((prev) => !prev);
                }}
                className="text-[#C4B3A8] transition-colors hover:text-[#F5EFE8]"
              >
                {showForm ? hidePreviewLabel : replaceLabel}
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="inline-flex items-center gap-1 text-[#C496A0] transition-colors hover:text-[#F5EFE8]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{removeLabel}</span>
              </button>
            </div>
          </div>

          <YouTubeEmbedPlayer
            videoId={selectedTrack.videoId}
            title={selectedTrack.title}
            channelTitle={selectedTrack.channelTitle}
            duration={selectedTrack.duration}
            songDedication={songDedication}
            attributionLabel={attributionLabel}
            watchLabel={watchLabel}
          />
          <p className="text-[11px] leading-relaxed text-[#C4B3A8]/75">{playbackBlockedHint}</p>
        </div>
      )}

      {/* Paste YouTube Link Form */}
      {(!selectedTrack || showForm) && (
        <div className="space-y-3">
          <form onSubmit={handleSubmit} className="space-y-2.5">
            <label htmlFor="yt-link-input" className="block text-xs text-[#E8DFD3]">
              {linkLabel}
            </label>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <div className="relative flex-1">
                <Link2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C4B3A8]/65" />
                <input
                  id="yt-link-input"
                  type="url"
                  value={urlInput}
                  onChange={(e) => {
                    setUrlInput(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder={placeholder}
                  maxLength={300}
                  className="min-h-[44px] w-full border border-[#F5EFE8]/20 bg-[#140B0F] pl-10 pr-4 text-sm text-[#F5EFE8] placeholder:text-[#C4B3A8]/45 focus:border-[#D4AF7A] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading || !urlInput.trim()}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 bg-[#D4AF7A] px-6 text-xs font-medium text-[#0A0608] transition-colors hover:bg-[#E2C292] disabled:opacity-55 whitespace-nowrap"
              >
                {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{searchButtonLabel}</span>
              </button>
            </div>
            <p className="text-[11px] text-[#C4B3A8]/70">{linkHint}</p>
          </form>

          {errorMsg && (
            <p
              role="alert"
              className="flex items-start gap-2 border border-[#7A3540] bg-[#211015] p-3.5 text-xs leading-relaxed text-[#E8DDD8]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E3A5B5]" />
              <span>{errorMsg}</span>
            </p>
          )}

          {candidate && !selectedTrack && (
            <div className="space-y-3 border border-[#D4AF7A]/25 bg-[#120B0E] p-3">
              <YouTubeEmbedPlayer
                videoId={candidate.videoId}
                title={candidate.title}
                channelTitle={candidate.channelTitle}
                duration={candidate.duration}
                attributionLabel={attributionLabel}
                watchLabel={watchLabel}
              />
              <button
                type="button"
                onClick={handleSaveCandidate}
                className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 bg-[#D4AF7A] px-4 text-xs font-medium text-[#0A0608]"
              >
                <Check className="h-3.5 w-3.5" />
                <span>{selectLabel}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
