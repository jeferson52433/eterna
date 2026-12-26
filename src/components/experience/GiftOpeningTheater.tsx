import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CalendarHeart,
  Check,
  Heart,
  Loader2,
  Mail,
  Music2,
  Pause,
  Play,
  RotateCcw,
  Send,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useLocale } from '../../context/LocaleContext';
import { getBouquetById } from '../../data/bouquets';
import { ambientAudio } from '../../lib/ambientAudio';
import { submitThankYouNote } from '../../services/giftService';
import {
  BackgroundThemeId,
  BouquetId,
  ColorHarmonyId,
  CustomBouquetDesign,
  LetterFontId,
  LetterPaperId,
  MemoryEntry,
  MusicPresetId,
  OpeningStyleId,
  RibbonStyleId,
  ValidatedMediaItem,
  VisualEffectId,
  WrappingStyleId,
  YouTubeTrack,
} from '../../types/eterna';
import { MusicPlayer } from '../audio/MusicPlayer';
import { YouTubeEmbedPlayer } from '../audio/YouTubeEmbedPlayer';
import { BouquetPreviewStage } from '../bouquet/BouquetPreviewStage';
import { NightSkyBackdrop } from '../bouquet/NightSkyBackdrop';
import { resolveHologramPalette } from '../bouquet/three/hologramPalettes';
import { RomanticLetterCard } from '../letter/RomanticLetterCard';

interface GiftOpeningTheaterProps {
  bouquetId: BouquetId;
  openingStyle: OpeningStyleId;
  colorHarmony: ColorHarmonyId;
  wrappingStyle: WrappingStyleId;
  ribbonStyle: RibbonStyleId;
  backgroundTheme: BackgroundThemeId;
  visualEffect: VisualEffectId;
  customBouquet?: CustomBouquetDesign | null;
  musicPreset: MusicPresetId;
  musicWaitForPlay?: boolean;
  songDedication?: string | null;
  youtubeTrack?: YouTubeTrack | null;
  recipientName: string;
  senderName: string;
  dedication: string;
  letterTitle?: string | null;
  letterDate?: string | null;
  letter: string;
  letterSignature?: string | null;
  letterFont?: LetterFontId | null;
  letterPaper?: LetterPaperId | null;
  closingMessage?: string | null;
  memories?: MemoryEntry[] | null;
  previewPhotos?: ValidatedMediaItem[];
  previewVoiceNote?: ValidatedMediaItem | null;
  previewCustomMusic?: ValidatedMediaItem | null;
  previewVideo?: ValidatedMediaItem | null;
  mediaNotice?: string | null;
  giftToken?: string | null;
  onFooterAction?: () => void;
  footerActionLabel?: string;
}

type ChapterId = 'bouquet' | 'message' | 'letter' | 'memories' | 'audio' | 'closing';

export function GiftOpeningTheater({
  bouquetId,
  openingStyle,
  colorHarmony,
  wrappingStyle,
  ribbonStyle,
  backgroundTheme,
  visualEffect,
  customBouquet = null,
  musicPreset,
  musicWaitForPlay = false,
  songDedication = null,
  youtubeTrack = null,
  recipientName,
  senderName,
  dedication,
  letterTitle = null,
  letterDate = null,
  letter,
  letterSignature = null,
  letterFont = 'editorial-serif',
  letterPaper = 'warm-ivory',
  closingMessage = null,
  memories = [],
  previewPhotos = [],
  previewVoiceNote = null,
  previewCustomMusic = null,
  previewVideo = null,
  mediaNotice = null,
  giftToken = null,
  onFooterAction,
  footerActionLabel,
}: GiftOpeningTheaterProps) {
  const { t } = useLocale();
  const [phase, setPhase] = useState<'sealed' | 'blooming' | 'revealed'>('sealed');
  const [chapterIndex, setChapterIndex] = useState(0);
  const [bloomProgress, setBloomProgress] = useState(0.18);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [volume, setVolume] = useState(0.65);
  const [activePhoto, setActivePhoto] = useState<ValidatedMediaItem | null>(null);
  const [replyName, setReplyName] = useState(recipientName || '');
  const [replyText, setReplyText] = useState('');
  const [replyState, setReplyState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const bloomTimerRef = React.useRef<number | null>(null);
  const revealedTopRef = React.useRef<HTMLDivElement | null>(null);

  const bouquetTemplate = getBouquetById(bouquetId);

  const palette = useMemo(
    () => resolveHologramPalette(bouquetId, colorHarmony),
    [bouquetId, colorHarmony]
  );

  // GPU-composited falling petals matched to the bouquet's actual color palette
  const fallingPetals = useMemo(
    () =>
      Array.from({ length: 24 }, (_, idx) => ({
        id: idx,
        left: `${3 + ((idx * 4.1) % 94)}%`,
        drift: `${(idx % 2 === 0 ? 1 : -1) * (24 + (idx % 5) * 18)}px`,
        rot: `${180 + idx * 29}deg`,
        dur: `${5.8 + (idx % 5) * 1.15}s`,
        delay: `${-(idx * 0.42)}s`,
        size: idx % 3 === 0 ? 13 : idx % 2 === 0 ? 10 : 8,
        color: customBouquet?.petalColor || palette.petalColors[idx % 3],
      })),
    [palette.petalColors, customBouquet?.petalColor]
  );

  const hasYouTube = Boolean(youtubeTrack && /^[a-zA-Z0-9_-]{11}$/.test(youtubeTrack.videoId));
  const hasAmbientOrCustom = !hasYouTube && (musicPreset !== 'none' || Boolean(previewCustomMusic));
  const hasMemoriesSection =
    (memories && memories.length > 0) ||
    previewPhotos.length > 0 ||
    Boolean(previewVideo);
  const hasAudioSection = hasYouTube || hasAmbientOrCustom || Boolean(previewVoiceNote);

  const chapters = useMemo<{ id: ChapterId; label: string }[]>(() => {
    const list: { id: ChapterId; label: string }[] = [
      { id: 'bouquet', label: t.recipient.stepBouquet },
    ];
    if (dedication.trim()) {
      list.push({ id: 'message', label: t.recipient.stepMessage });
    }
    if (letter.trim()) {
      list.push({ id: 'letter', label: t.recipient.stepLetter });
    }
    if (hasMemoriesSection) {
      list.push({ id: 'memories', label: t.recipient.stepMemories });
    }
    if (hasAudioSection) {
      list.push({ id: 'audio', label: t.recipient.stepAudio });
    }
    list.push({ id: 'closing', label: t.recipient.stepClosing });
    return list;
  }, [
    dedication,
    letter,
    hasMemoriesSection,
    hasAudioSection,
    t.recipient.stepAudio,
    t.recipient.stepBouquet,
    t.recipient.stepClosing,
    t.recipient.stepLetter,
    t.recipient.stepMemories,
    t.recipient.stepMessage,
  ]);

  const activeChapter = chapters[Math.min(chapterIndex, chapters.length - 1)]?.id ?? 'bouquet';

  useEffect(() => {
    if (bloomTimerRef.current) {
      window.clearTimeout(bloomTimerRef.current);
      bloomTimerRef.current = null;
    }
    setPhase('sealed');
    setChapterIndex(0);
    setBloomProgress(0.18);
    ambientAudio.stop();
    setIsMusicPlaying(false);
    return () => {
      if (bloomTimerRef.current) {
        window.clearTimeout(bloomTimerRef.current);
        bloomTimerRef.current = null;
      }
      ambientAudio.stop();
    };
  }, [openingStyle, bouquetId]);

  useEffect(() => {
    if (!activePhoto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActivePhoto(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePhoto]);

  useEffect(() => {
    if (phase !== 'blooming' && phase !== 'revealed') return;
    const tId = window.setTimeout(() => setBloomProgress(1), 120);
    return () => window.clearTimeout(tId);
  }, [phase]);

  const startConfiguredAudio = () => {
    ambientAudio.setVolume(volume);
    if (previewCustomMusic) {
      ambientAudio.startCustom(previewCustomMusic.objectUrl);
      setIsMusicPlaying(true);
    } else if (musicPreset !== 'none') {
      ambientAudio.start(musicPreset);
      setIsMusicPlaying(true);
    }
  };

  const clearSequenceTimers = () => {
    if (bloomTimerRef.current) {
      window.clearTimeout(bloomTimerRef.current);
      bloomTimerRef.current = null;
    }
  };

  const handleOpenGift = () => {
    clearSequenceTimers();
    setChapterIndex(0);
    setBloomProgress(1);
    if (hasAmbientOrCustom && !musicWaitForPlay) {
      startConfiguredAudio();
    }
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setPhase('revealed');
      return;
    }

    // Straight from starry dark-floral welcome -> full-screen blooming flowers with falling petals (NO box)
    setPhase('blooming');
    bloomTimerRef.current = window.setTimeout(() => {
      bloomTimerRef.current = null;
      setPhase('revealed');
      setBloomProgress(1);
    }, 3400);
  };

  const handleSkipAnimation = () => {
    clearSequenceTimers();
    setPhase('revealed');
    setBloomProgress(1);
  };

  const handleReplay = () => {
    clearSequenceTimers();
    ambientAudio.stop();
    setIsMusicPlaying(false);
    setChapterIndex(0);
    setBloomProgress(0.18);
    setPhase('sealed');
  };

  const toggleMusic = () => {
    if (!hasAmbientOrCustom) return;
    if (isMusicPlaying) {
      ambientAudio.stop();
      setIsMusicPlaying(false);
    } else {
      startConfiguredAudio();
    }
  };

  const handleVolumeChange = (next: number) => {
    setVolume(next);
    ambientAudio.setVolume(next);
  };

  const pauseAmbientForMedia = () => {
    if (isMusicPlaying) {
      ambientAudio.stop();
      setIsMusicPlaying(false);
    }
  };

  const scrollChapterToTop = () => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    revealedTopRef.current?.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const goPrev = () => {
    setChapterIndex((i) => Math.max(0, i - 1));
    scrollChapterToTop();
  };
  const goNext = () => {
    setChapterIndex((i) => Math.min(chapters.length - 1, i + 1));
    scrollChapterToTop();
  };
  const jumpToAudioChapter = () => {
    pauseAmbientForMedia();
    const idx = chapters.findIndex((c) => c.id === 'audio');
    if (idx >= 0) {
      setChapterIndex(idx);
      scrollChapterToTop();
    }
  };

  const bouquetInfo = t.bouquets[bouquetId];
  const openingInfo = t.openings[openingStyle];
  const trackLabel = hasYouTube && youtubeTrack
    ? youtubeTrack.title
    : previewCustomMusic
      ? previewCustomMusic.name.replace(/\.[^.]+$/, '')
      : musicPreset !== 'none'
        ? t.music[musicPreset]
        : '';

  return (
    <div className="relative min-h-[82vh] w-full overflow-hidden bg-[#0a0713] text-[#F5EFE8]">
      {/* Dark moody floral photo softly behind the starry night sky ("fondo de flores oscurito") */}
      <img
        src={bouquetTemplate.imageUrl}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover object-center opacity-[0.22] blur-[3px] saturate-[0.68] brightness-[0.6]"
      />
      <NightSkyBackdrop showMoon starCount={64} className="opacity-85" />

      <AnimatePresence mode="wait">
        {/* STEP 1: Luminous Starry Floral Arrival (NO gift box) */}
        {phase === 'sealed' && (
          <motion.div
            key={`sealed-${openingStyle}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex min-h-[82vh] flex-col items-center justify-center px-6 py-16 text-center"
          >
            <p className="text-xs tracking-[0.26em] text-[#D4AF7A]">
              {openingInfo.name} · ETERNA
            </p>

            {/* Soft pulsing floral light aura (no box) */}
            <div className="relative my-10 flex flex-col items-center justify-center">
              <div
                aria-hidden="true"
                className="eterna-candle pointer-events-none absolute -inset-16 rounded-full"
                style={{
                  background: `radial-gradient(circle, ${palette.petalColors[0]}42 0%, ${palette.sparkleA}1A 45%, transparent 72%)`,
                }}
              />
              <p className="relative text-xs text-[#C4B3A8]">{t.recipient.forLabel}</p>
              <h2 className="relative mt-2 font-serif text-5xl font-normal italic text-[#F5EFE8] sm:text-6xl">
                {recipientName || '—'}
              </h2>
              <div className="relative my-5 h-px w-16 bg-[#D4AF7A]/55" />
              <p className="relative text-xs text-[#C4B3A8]">
                {t.recipient.fromLabel}{' '}
                <span className="text-[#F5EFE8]">{senderName || '—'}</span>
              </p>
              {openingStyle === 'love-letter' && (
                <Mail className="relative mt-4 h-4 w-4 text-[#D4AF7A]/80" aria-hidden="true" />
              )}
            </div>

            <button
              type="button"
              onClick={handleOpenGift}
              className="min-h-[48px] bg-[#D4AF7A] px-9 py-3.5 text-sm font-medium text-[#0A0608] transition-colors duration-200 hover:bg-[#E2C292] whitespace-nowrap"
            >
              {t.recipient.tapToOpen}
            </button>

            {(hasYouTube || hasAmbientOrCustom) && (
              <p className="mt-4 max-w-md truncate text-xs text-[#C4B3A8]/80">
                {t.recipient.audioHint} · {trackLabel}
              </p>
            )}
          </motion.div>
        )}

        {/* STEP 2: Full-Screen Luminous Flowers Bloom with Falling Petals */}
        {phase === 'blooming' && (
          <motion.div
            key="blooming"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55 }}
            className="relative z-10 min-h-[82vh] w-full overflow-hidden bg-[#040611]"
          >
            <BouquetPreviewStage
              bouquetId={bouquetId}
              colorHarmony={colorHarmony}
              wrappingStyle={wrappingStyle}
              ribbonStyle={ribbonStyle}
              backgroundTheme={backgroundTheme}
              visualEffect={visualEffect}
              customBouquet={customBouquet}
              alt={bouquetInfo.name}
              showModeToggle={false}
              heroReveal
              minimalChrome
              bloomProgress={bloomProgress}
              className="h-[82vh] w-full border-0"
            />

            {/* Full-viewport falling petals matched to bouquet palette */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              {fallingPetals.map((p) => (
                <span
                  key={p.id}
                  className="eterna-petal absolute top-0 opacity-0"
                  style={
                    {
                      left: p.left,
                      width: `${p.size}px`,
                      height: `${Math.round(p.size * 1.4)}px`,
                      backgroundColor: p.color,
                      borderRadius: '60% 40% 65% 35% / 55% 65% 35% 45%',
                      boxShadow: `0 0 8px ${p.color}66`,
                      '--petal-drift': p.drift,
                      '--petal-rot': p.rot,
                      '--petal-dur': p.dur,
                      '--petal-delay': p.delay,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.75, duration: 0.9 }}
              className="pointer-events-none absolute inset-x-0 bottom-14 text-center px-6"
            >
              <p className="font-serif text-3xl italic text-[#F5EFE8] sm:text-5xl">
                {bouquetInfo.name}
              </p>
            </motion.div>

            <button
              type="button"
              onClick={handleSkipAnimation}
              className="absolute bottom-6 right-6 z-20 min-h-[38px] border border-[#F5EFE8]/25 bg-[#060813]/90 px-4 py-1.5 text-xs text-[#E8DFD3] transition-colors hover:border-[#D4AF7A] hover:text-[#F5EFE8]"
            >
              {t.recipient.skipAnimation}
            </button>
          </motion.div>
        )}

        {/* STEP 4: Revealed Bouquet & Personal Dedication under the Night Sky */}
        {phase === 'revealed' && (
          <motion.div
            key="revealed"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12"
          >
            {/* Top chapter progress & ambient audio bar */}
            <div ref={revealedTopRef} className="mb-8 scroll-mt-4 flex flex-wrap items-center justify-between gap-4 border-b border-[#F5EFE8]/10 pb-4">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <span className="font-serif text-base text-[#D4AF7A]">ETERNA</span>
                <nav aria-label="Gift chapters" className="flex flex-wrap items-center gap-1">
                  {chapters.map((ch, idx) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setChapterIndex(idx)}
                      className={`min-h-[32px] px-2.5 py-1 text-xs transition-colors whitespace-nowrap ${
                        idx === chapterIndex
                          ? 'border-b border-[#D4AF7A] text-[#F5EFE8]'
                          : 'text-[#C4B3A8]/70 hover:text-[#F5EFE8]'
                      }`}
                    >
                      {ch.label}
                    </button>
                  ))}
                </nav>
              </div>

              <div className="flex items-center gap-2.5">
                {hasYouTube ? (
                  <button
                    type="button"
                    onClick={jumpToAudioChapter}
                    className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#D4AF7A]/40 px-3 py-1.5 text-xs text-[#D4AF7A] transition-colors hover:border-[#D4AF7A] hover:text-[#F5EFE8] whitespace-nowrap"
                  >
                    <Music2 className="h-3.5 w-3.5" />
                    <span className="hidden max-w-[160px] truncate sm:inline">
                      {t.youtube.openSongLabel}
                    </span>
                  </button>
                ) : hasAmbientOrCustom ? (
                  <button
                    type="button"
                    onClick={toggleMusic}
                    aria-label={isMusicPlaying ? t.recipient.pauseMusic : t.recipient.playMusic}
                    className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#F5EFE8]/20 px-3 py-1.5 text-xs text-[#F5EFE8] transition-colors hover:border-[#D4AF7A] whitespace-nowrap"
                  >
                    {isMusicPlaying ? (
                      <Volume2 className="h-3.5 w-3.5 text-[#D4AF7A]" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5" />
                    )}
                    <span className="hidden sm:inline">
                      {isMusicPlaying ? t.recipient.pauseMusic : t.recipient.playMusic}
                    </span>
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#F5EFE8]/20 px-3 py-1.5 text-xs text-[#C4B3A8] transition-colors hover:border-[#D4AF7A] hover:text-[#F5EFE8] whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t.recipient.replay}</span>
                </button>
              </div>
            </div>

            {/* Active Chapter Content */}
            <AnimatePresence mode="wait">
              {/* Chapter: Interactive 3D Bouquet Reveal */}
              {activeChapter === 'bouquet' && (
                <motion.section
                  key="ch-bouquet"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.55 }}
                  className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12"
                >
                  <div className="lg:col-span-7">
                    <BouquetPreviewStage
                      bouquetId={bouquetId}
                      colorHarmony={colorHarmony}
                      wrappingStyle={wrappingStyle}
                      ribbonStyle={ribbonStyle}
                      backgroundTheme={backgroundTheme}
                      visualEffect={visualEffect}
                      customBouquet={customBouquet}
                      alt={bouquetInfo.name}
                      wrappingLabel={t.wrappings[wrappingStyle]}
                      ribbonLabel={t.ribbons[ribbonStyle]}
                      defaultMode="photo"
                      showModeToggle
                      bloomProgress={bloomProgress}
                      viewer3dLabel={t.recipient.viewer3dLabel}
                      viewerPhotoLabel={t.recipient.viewerPhotoLabel}
                      viewerHint={t.recipient.viewerHint}
                      className="aspect-[4/5] w-full sm:aspect-[5/4] lg:aspect-[4/3]"
                    />
                  </div>
                  <div className="space-y-5 lg:col-span-5">
                    <p className="text-xs text-[#D4AF7A]">
                      {t.recipient.forLabel} {recipientName || '—'}
                    </p>
                    <h1 className="font-serif text-4xl font-normal text-[#F5EFE8] sm:text-5xl">
                      {bouquetInfo.name}
                    </h1>
                    {dedication.trim() && (
                      <blockquote className="border-l-2 border-[#D4AF7A]/55 pl-4 font-serif text-xl italic leading-relaxed text-[#F5EFE8] sm:text-2xl">
                        “{dedication}”
                      </blockquote>
                    )}
                    <p className="text-sm leading-relaxed text-[#C4B3A8]">
                      {bouquetInfo.description}
                    </p>
                    <p className="text-xs text-[#C4B3A8]/80">{bouquetInfo.flowers}</p>

                    <div className="pt-4">
                      <button
                        type="button"
                        onClick={goNext}
                        className="inline-flex min-h-[46px] items-center gap-2 bg-[#D4AF7A] px-7 py-3 text-sm font-medium text-[#0A0608] transition-colors hover:bg-[#E2C292]"
                      >
                        <span>{t.recipient.continueJourney}</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </motion.section>
              )}

              {/* Chapter: Personal Dedication */}
              {activeChapter === 'message' && (
                <motion.section
                  key="ch-message"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.6 }}
                  className="mx-auto flex min-h-[56vh] max-w-3xl flex-col items-center justify-center py-12 text-center"
                >
                  <p className="text-xs tracking-wide text-[#D4AF7A]">
                    {t.recipient.forLabel} {recipientName || '—'}
                  </p>
                  <div className="my-6 h-px w-14 bg-[#D4AF7A]/50" />
                  <blockquote className="font-serif text-3xl font-normal italic leading-[1.45] text-[#F5EFE8] sm:text-5xl">
                    “{dedication}”
                  </blockquote>
                  <p className="mt-8 text-sm text-[#C4B3A8]">
                    {t.recipient.fromLabel}{' '}
                    <span className="text-[#F5EFE8]">{senderName || '—'}</span>
                  </p>
                </motion.section>
              )}

              {/* Chapter: Wax-Sealed Romantic Letter */}
              {activeChapter === 'letter' && (
                <motion.section
                  key="ch-letter"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.6 }}
                  className="py-8"
                >
                  <RomanticLetterCard
                    title={letterTitle || undefined}
                    date={letterDate || undefined}
                    body={letter}
                    signature={letterSignature || undefined}
                    senderName={senderName}
                    recipientName={recipientName}
                    font={letterFont || 'editorial-serif'}
                    paper={letterPaper || 'warm-ivory'}
                    startSealed
                    openLabel={t.recipient.breakSeal}
                    sealCaption={t.recipient.sealCaption}
                  />
                </motion.section>
              )}

              {/* Chapter: Memories, Special Dates, Photos & Video */}
              {activeChapter === 'memories' && (
                <motion.section
                  key="ch-memories"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.6 }}
                  className="mx-auto max-w-4xl space-y-12 py-6"
                >
                  <div className="text-center">
                    <p className="text-xs text-[#D4AF7A]">{t.recipient.stepMemories}</p>
                    <h2 className="mt-2 font-serif text-4xl font-normal text-[#F5EFE8]">
                      {t.recipient.memoriesHeading}
                    </h2>
                  </div>

                  {memories && memories.length > 0 && (
                    <div className="divide-y divide-[#F5EFE8]/10 border-y border-[#F5EFE8]/10">
                      {memories.map((m) => (
                        <div key={m.id} className="grid gap-3 py-6 sm:grid-cols-12 sm:gap-6">
                          <div className="flex items-center gap-2 text-xs text-[#D4AF7A] sm:col-span-3">
                            <CalendarHeart className="h-3.5 w-3.5 shrink-0" />
                            <span>{m.date || '—'}</span>
                          </div>
                          <div className="sm:col-span-9">
                            <h3 className="font-serif text-2xl text-[#F5EFE8]">{m.title}</h3>
                            {m.note && (
                              <p className="mt-1.5 text-sm leading-relaxed text-[#C4B3A8]">
                                {m.note}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {previewPhotos.length > 0 && (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                      {previewPhotos.map((photo) => (
                        <button
                          key={photo.id}
                          type="button"
                          onClick={() => setActivePhoto(photo)}
                          className="group aspect-[4/5] overflow-hidden border border-[#F5EFE8]/15"
                        >
                          <img
                            src={photo.objectUrl}
                            alt={photo.name}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </button>
                      ))}
                    </div>
                  )}

                  {previewVideo && (
                    <div>
                      <video
                        controls
                        playsInline
                        preload="metadata"
                        onPlay={pauseAmbientForMedia}
                        src={previewVideo.objectUrl}
                        className="mx-auto max-h-[420px] w-full border border-[#F5EFE8]/15 bg-black"
                      />
                    </div>
                  )}

                  {mediaNotice && previewPhotos.length === 0 && !previewVideo && (
                    <p className="border border-[#F5EFE8]/12 bg-[#140B0F] p-4 text-xs leading-relaxed text-[#C4B3A8]">
                      {t.recipient.mediaPendingNote} ({mediaNotice})
                    </p>
                  )}
                </motion.section>
              )}

              {/* Chapter: Soundtrack & Voice Message */}
              {activeChapter === 'audio' && (
                <motion.section
                  key="ch-audio"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.6 }}
                  className="mx-auto max-w-2xl space-y-8 py-12"
                >
                  <div className="text-center">
                    <p className="text-xs text-[#D4AF7A]">{t.recipient.stepAudio}</p>
                    <h2 className="mt-2 font-serif text-4xl font-normal text-[#F5EFE8]">
                      {t.recipient.audioHeading}
                    </h2>
                  </div>

                  {hasYouTube && youtubeTrack && (
                    <YouTubeEmbedPlayer
                      videoId={youtubeTrack.videoId}
                      title={youtubeTrack.title}
                      channelTitle={youtubeTrack.channelTitle}
                      duration={youtubeTrack.duration}
                      songDedication={songDedication}
                      watchLabel={t.youtube.watchOnYouTube}
                      attributionLabel={t.youtube.attribution}
                    />
                  )}

                  {!hasYouTube && hasAmbientOrCustom && (
                    <MusicPlayer
                      trackTitle={trackLabel}
                      songDedication={songDedication}
                      isPlaying={isMusicPlaying}
                      volume={volume}
                      onTogglePlay={toggleMusic}
                      onVolumeChange={handleVolumeChange}
                      playLabel={t.recipient.playMusic}
                      pauseLabel={t.recipient.pauseMusic}
                    />
                  )}

                  {previewVoiceNote && (
                    <div className="border border-[#F5EFE8]/15 bg-[#140B0F] p-5">
                      <p className="mb-3 text-xs text-[#D4AF7A]">
                        {t.customizer.fields.voiceMessage}
                      </p>
                      <audio
                        controls
                        preload="metadata"
                        onPlay={pauseAmbientForMedia}
                        src={previewVoiceNote.objectUrl}
                        className="w-full"
                      />
                    </div>
                  )}

                  {mediaNotice && !previewVoiceNote && !previewCustomMusic && (
                    <p className="border border-[#F5EFE8]/12 bg-[#140B0F] p-4 text-xs leading-relaxed text-[#C4B3A8]">
                      {t.recipient.mediaPendingNote} ({mediaNotice})
                    </p>
                  )}
                </motion.section>
              )}

              {/* Chapter: Final Intimate Closing Message */}
              {activeChapter === 'closing' && (
                <motion.section
                  key="ch-closing"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.65 }}
                  className="mx-auto flex min-h-[56vh] max-w-2xl flex-col items-center justify-center py-12 text-center"
                >
                  <p className="text-xs tracking-wide text-[#D4AF7A]">
                    {t.recipient.closingHeading}
                  </p>
                  <div className="my-6 h-px w-14 bg-[#D4AF7A]/50" />
                  <h2 className="font-serif text-3xl font-normal italic leading-relaxed text-[#F5EFE8] sm:text-5xl">
                    {closingMessage?.trim() ||
                      dedication?.trim() ||
                      t.brand.tagline}
                  </h2>
                  <p className="mt-8 font-signature text-5xl text-[#D4AF7A]">
                    {letterSignature?.trim() || senderName || 'ETERNA'}
                  </p>

                  {mediaNotice && previewPhotos.length === 0 && !previewVoiceNote && !previewVideo && (
                    <p className="mt-8 max-w-lg border border-[#F5EFE8]/12 bg-[#140B0F] p-4 text-xs leading-relaxed text-[#C4B3A8]">
                      {t.recipient.mediaPendingNote} ({mediaNotice})
                    </p>
                  )}

                  {giftToken && (
                    <div className="mt-10 w-full max-w-md border border-[#D4AF7A]/25 bg-[#120A0E]/80 p-5 text-left backdrop-blur-sm">
                      {replyState === 'sent' ? (
                        <div className="flex flex-col items-center gap-2 py-3 text-center">
                          <Check className="h-5 w-5 text-[#D4AF7A]" />
                          <p className="font-serif text-xl text-[#F5EFE8]">
                            {t.thankYou.sentTitle}
                          </p>
                          <p className="text-xs text-[#C4B3A8]">{t.thankYou.sentBody}</p>
                        </div>
                      ) : (
                        <form
                          onSubmit={async (e) => {
                            e.preventDefault();
                            if (!replyText.trim() || !giftToken) return;
                            setReplyState('sending');
                            try {
                              await submitThankYouNote(
                                giftToken,
                                replyName || recipientName || 'Recipient',
                                replyText
                              );
                              setReplyState('sent');
                              setReplyText('');
                            } catch {
                              setReplyState('error');
                            }
                          }}
                          className="space-y-3"
                        >
                          <p className="flex items-center gap-1.5 text-xs text-[#D4AF7A]">
                            <Heart className="h-3.5 w-3.5" />
                            <span>{t.thankYou.heading}</span>
                          </p>
                          <p className="text-xs text-[#C4B3A8]">{t.thankYou.subtitle}</p>
                          <input
                            type="text"
                            maxLength={80}
                            value={replyName}
                            onChange={(e) => setReplyName(e.target.value)}
                            placeholder={t.thankYou.namePlaceholder}
                            aria-label={t.thankYou.namePlaceholder}
                            className="min-h-[40px] w-full border border-[#F5EFE8]/20 bg-[#0A0608] px-3 py-2 text-xs text-[#F5EFE8] focus:border-[#D4AF7A] focus:outline-none"
                          />
                          <textarea
                            rows={3}
                            required
                            maxLength={600}
                            value={replyText}
                            onChange={(e) => {
                              setReplyText(e.target.value);
                              if (replyState === 'error') setReplyState('idle');
                            }}
                            placeholder={t.thankYou.messagePlaceholder}
                            aria-label={t.thankYou.messagePlaceholder}
                            className="w-full resize-none border border-[#F5EFE8]/20 bg-[#0A0608] px-3 py-2 text-xs text-[#F5EFE8] focus:border-[#D4AF7A] focus:outline-none"
                          />
                          {replyState === 'error' && (
                            <p className="text-xs text-[#E3A5B5]">{t.thankYou.error}</p>
                          )}
                          <button
                            type="submit"
                            disabled={replyState === 'sending' || !replyText.trim()}
                            className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 border border-[#D4AF7A]/60 px-4 py-2 text-xs text-[#D4AF7A] transition-colors hover:bg-[#D4AF7A] hover:text-[#0A0608] disabled:opacity-45"
                          >
                            {replyState === 'sending' ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Send className="h-3.5 w-3.5" />
                            )}
                            <span>{t.thankYou.submit}</span>
                          </button>
                        </form>
                      )}
                    </div>
                  )}

                  <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                    <button
                      type="button"
                      onClick={handleReplay}
                      className="inline-flex min-h-[44px] items-center gap-2 border border-[#F5EFE8]/25 px-6 py-2.5 text-xs text-[#F5EFE8] transition-colors hover:border-[#D4AF7A]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{t.recipient.replay}</span>
                    </button>
                    {onFooterAction && footerActionLabel && (
                      <button
                        type="button"
                        onClick={onFooterAction}
                        className="inline-flex min-h-[44px] items-center gap-2 bg-[#D4AF7A] px-6 py-2.5 text-xs font-medium text-[#0A0608] transition-colors hover:bg-[#E2C292]"
                      >
                        <span>{footerActionLabel}</span>
                      </button>
                    )}
                  </div>
                </motion.section>
              )}
            </AnimatePresence>

            {/* Bottom Chapter Navigation Controls */}
            <div className="mt-10 flex items-center justify-between border-t border-[#F5EFE8]/10 pt-6">
              <button
                type="button"
                onClick={goPrev}
                disabled={chapterIndex === 0}
                className="inline-flex min-h-[42px] items-center gap-2 text-xs text-[#C4B3A8] transition-colors hover:text-[#F5EFE8] disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{t.recipient.previousStep}</span>
              </button>

              <span className="text-xs tabular-nums text-[#C4B3A8]/70">
                {chapterIndex + 1} / {chapters.length}
              </span>

              {chapterIndex < chapters.length - 1 ? (
                <button
                  type="button"
                  onClick={goNext}
                  className="inline-flex min-h-[42px] items-center gap-2 text-xs text-[#D4AF7A] transition-colors hover:text-[#E2C292]"
                >
                  <span>{t.recipient.nextStep}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex min-h-[42px] items-center gap-2 text-xs text-[#D4AF7A] transition-colors hover:text-[#E2C292]"
                >
                  <Play className="h-3 w-3" />
                  <span>{t.recipient.replay}</span>
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightbox for photo preview */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.name}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePhoto(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-6"
          >
            <button
              type="button"
              onClick={() => setActivePhoto(null)}
              aria-label="Close"
              className="absolute right-6 top-6 flex h-11 w-11 items-center justify-center border border-[#F5EFE8]/25 text-[#F5EFE8]"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={activePhoto.objectUrl}
              alt={activePhoto.name}
              className="max-h-[85vh] max-w-full object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
