import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CalendarHeart,
  Eye,
  Mic,
  Music2,
  Pause,
  Play,
  Plus,
  Square,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import { YouTubeMusicSearch } from '../components/audio/YouTubeMusicSearch';
import { BouquetPreviewStage } from '../components/bouquet/BouquetPreviewStage';
import { RomanticLetterCard } from '../components/letter/RomanticLetterCard';
import { PRICING_CONFIG, TIER_ORDER, formatPrice } from '../config/pricing';
import { useGiftDraft } from '../context/GiftDraftContext';
import { useLocale } from '../context/LocaleContext';
import { BOUQUETS, isValidBouquetId } from '../data/bouquets';
import { getOccasionById } from '../data/occasions';
import { ambientAudio } from '../lib/ambientAudio';
import { formatBytes, validateMediaFile } from '../services/storageAdapter';
import {
  BackgroundThemeId,
  ColorHarmonyId,
  LetterFontId,
  LetterPaperId,
  MusicPresetId,
  OpeningStyleId,
  RibbonStyleId,
  TierId,
  VisualEffectId,
  WrappingStyleId,
} from '../types/eterna';

type StepId = 'bouquet' | 'appearance' | 'memories' | 'surprise' | 'preview';

const STEP_ORDER: StepId[] = ['bouquet', 'appearance', 'memories', 'surprise', 'preview'];
const COLOR_OPTIONS: ColorHarmonyId[] = ['signature', 'velvet-crimson', 'blush-rose', 'warm-ivory', 'champagne-gold'];
const WRAPPING_OPTIONS: WrappingStyleId[] = ['obsidian-linen', 'warm-ivory-silk', 'blush-couture', 'espresso-velvet'];
const RIBBON_OPTIONS: RibbonStyleId[] = ['champagne-satin', 'soft-rose-silk', 'deep-burgundy', 'ivory-organza'];
const BG_OPTIONS: BackgroundThemeId[] = ['obsidian-velvet', 'burgundy-noir', 'champagne-dusk', 'rose-shadow'];
const EFFECT_OPTIONS: VisualEffectId[] = ['falling-petals', 'golden-shimmer', 'candle-glow', 'minimal'];
const MUSIC_OPTIONS: MusicPresetId[] = ['none', 'nocturne-piano', 'rose-harp', 'velvet-strings', 'moonlight-waltz', 'amber-cello'];
const OPENING_OPTIONS: OpeningStyleId[] = ['cinematic', 'love-letter', 'magical-garden', 'personal-surprise'];
const LETTER_FONT_OPTIONS: LetterFontId[] = ['editorial-serif', 'classic-literary', 'minimal-sans', 'handwritten-script'];
const LETTER_PAPER_OPTIONS: LetterPaperId[] = ['warm-ivory', 'blush-parchment', 'midnight-burgundy', 'champagne-linen'];

const COMMON_TIMEZONES = [
  'UTC',
  'Europe/London',
  'Europe/Madrid',
  'Europe/Berlin',
  'Europe/Paris',
  'Europe/Rome',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Mexico_City',
  'America/Bogota',
  'America/Buenos_Aires',
  'America/Sao_Paulo',
  'Asia/Tokyo',
  'Asia/Dubai',
  'Australia/Sydney',
];

export function CustomizerPage() {
  const { t, locale } = useLocale();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    draft,
    draftRestored,
    updateDraft,
    selectBouquetTemplate,
    addPhoto,
    removePhoto,
    addMemory,
    removeMemory,
    setVoiceNote,
    setCustomMusic,
    setYouTubeTrack,
    setVideo,
  } = useGiftDraft();

  const [activeStep, setActiveStep] = useState<StepId>('bouquet');
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [previewMusicPlaying, setPreviewMusicPlaying] = useState(false);
  const [previewVolume, setPreviewVolume] = useState(0.65);
  const [recording, setRecording] = useState(false);
  const [memDate, setMemDate] = useState('');
  const [memTitle, setMemTitle] = useState('');
  const [memNote, setMemNote] = useState('');
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    const bParam = searchParams.get('bouquet');
    const tParam = searchParams.get('tier');
    const oParam = searchParams.get('occasion');
    const validTier = tParam === 'essential' || tParam === 'premium' || tParam === 'ultimate' ? tParam : undefined;
    const occasion = getOccasionById(oParam);
    if (bParam && isValidBouquetId(bParam)) {
      selectBouquetTemplate(bParam, validTier);
    } else if (occasion) {
      selectBouquetTemplate(occasion.bouquetId, validTier);
    } else if (validTier) {
      updateDraft({ tier: validTier });
    }
    if (occasion) {
      updateDraft({
        openingStyle: occasion.openingStyle,
        colorHarmony: occasion.colorHarmony,
        dedication: occasion.dedication[locale],
      });
    }
    return () => {
      ambientAudio.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tierCfg = PRICING_CONFIG[draft.tier];
  const currentStepIndex = STEP_ORDER.indexOf(activeStep);
  const progressPct = ((currentStepIndex + 1) / STEP_ORDER.length) * 100;

  const timezoneChoices = COMMON_TIMEZONES.includes(draft.scheduledTimezone)
    ? COMMON_TIMEZONES
    : [draft.scheduledTimezone, ...COMMON_TIMEZONES];

  const handleTierSwitch = (nextTier: TierId) => {
    const nextCfg = PRICING_CONFIG[nextTier];
    updateDraft({
      tier: nextTier,
      openingStyle: !nextCfg.allowAllOpenings ? 'cinematic' : draft.openingStyle,
      expiresInDays: nextCfg.defaultValidityDays,
    });
  };

  const handleMusicPreview = (preset: MusicPresetId) => {
    setYouTubeTrack(null);
    updateDraft({ musicPreset: preset });
    setCustomMusic(null);
    ambientAudio.setVolume(previewVolume);
    if (preset === 'none') {
      ambientAudio.stop();
      setPreviewMusicPlaying(false);
    } else {
      ambientAudio.start(preset);
      setPreviewMusicPlaying(true);
    }
  };

  const toggleMusicPreview = () => {
    ambientAudio.setVolume(previewVolume);
    if (previewMusicPlaying) {
      ambientAudio.stop();
      setPreviewMusicPlaying(false);
      return;
    }
    if (draft.previewCustomMusic) {
      ambientAudio.startCustom(draft.previewCustomMusic.objectUrl);
      setPreviewMusicPlaying(true);
    } else if (draft.musicPreset !== 'none') {
      ambientAudio.start(draft.musicPreset);
      setPreviewMusicPlaying(true);
    }
  };

  const handleVolumeChange = (next: number) => {
    setPreviewVolume(next);
    ambientAudio.setVolume(next);
  };

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: 'photo' | 'audio' | 'customMusic' | 'video'
  ) => {
    setMediaError(null);
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (kind === 'photo' && draft.previewPhotos.length >= tierCfg.maxPhotos) {
      setMediaError(t.customizer.fileErrors.LIMIT_REACHED);
      return;
    }

    const res = validateMediaFile(file, kind === 'customMusic' ? 'audio' : kind);
    if (!res.ok) {
      setMediaError(t.customizer.fileErrors[res.error]);
      return;
    }

    if (kind === 'photo') addPhoto(res.item);
    if (kind === 'audio') setVoiceNote(res.item);
    if (kind === 'customMusic') {
      setYouTubeTrack(null);
      setCustomMusic(res.item);
      ambientAudio.setVolume(previewVolume);
      ambientAudio.startCustom(res.item.objectUrl);
      setPreviewMusicPlaying(true);
    }
    if (kind === 'video') setVideo(res.item);
  };

  const startVoiceRecording = async () => {
    setMediaError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const file = new File([blob], `voice-note-${Date.now()}.webm`, { type: blob.type });
        const res = validateMediaFile(file, 'audio');
        if (res.ok) setVoiceNote(res.item);
        else setMediaError(t.customizer.fileErrors[res.error]);
        stream.getTracks().forEach((track) => track.stop());
      };
      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setMediaError(t.customizer.fileErrors.INVALID_TYPE);
    }
  };

  const stopVoiceRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    setRecording(false);
  };

  const handleAddMemory = () => {
    if (!memTitle.trim() && !memNote.trim()) return;
    addMemory({ date: memDate, title: memTitle || memDate, note: memNote });
    setMemDate('');
    setMemTitle('');
    setMemNote('');
  };

  const steps: { id: StepId; label: string }[] = [
    { id: 'bouquet', label: t.wizard.stepBouquet },
    { id: 'appearance', label: t.wizard.stepAppearance },
    { id: 'memories', label: t.wizard.stepMemories },
    { id: 'surprise', label: t.wizard.stepSurprise },
    { id: 'preview', label: t.wizard.stepPreview },
  ];

  const upgradeBanner = (requiredTier: TierId) => (
    <div className="flex flex-wrap items-center justify-between gap-3 border border-[#D4AF7A]/30 bg-[#1B0E14] px-4 py-3 text-xs">
      <span className="text-[#E8DFD3]">
        {t.customizer.upgradeRequired} <strong className="text-[#D4AF7A]">{t.tiers[requiredTier].name}</strong>
      </span>
      <button
        type="button"
        onClick={() => handleTierSwitch(requiredTier)}
        className="border-b border-[#D4AF7A] pb-0.5 text-[#D4AF7A] hover:text-[#E8DFD3]"
      >
        {t.customizer.upgradeToUnlock}
      </button>
    </div>
  );

  const musicSummary = draft.youtubeTrack
    ? draft.youtubeTrack.title
    : draft.previewCustomMusic
      ? draft.previewCustomMusic.name.replace(/\.[^.]+$/, '')
      : draft.musicPreset !== 'none'
        ? t.music[draft.musicPreset]
        : t.music.none;

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#F5EFE8]/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-serif text-3xl font-normal text-[#F5EFE8] sm:text-4xl">
            {t.customizer.title}
          </h1>
          <p className="mt-2 text-sm text-[#C4B3A8]">{t.customizer.subtitle}</p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="text-[#C4B3A8]">{t.tiers[draft.tier].name}</span>
          <span aria-hidden="true" className="text-[#C4B3A8]/40">·</span>
          <span className="font-serif text-xl tabular-nums text-[#D4AF7A]">
            {formatPrice(tierCfg.amountCents, tierCfg.currency, locale)}
          </span>
        </div>
      </div>

      {/* 5-Step Progress Indicator */}
      <div className="mb-8 space-y-3">
        <div className="flex items-center justify-between gap-3 overflow-x-auto pb-1">
          {steps.map((step, idx) => {
            const active = activeStep === step.id;
            const completed = idx < currentStepIndex;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveStep(step.id)}
                className={`flex min-h-[40px] shrink-0 items-center gap-2 border-b-2 px-2 pb-2 text-xs transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[#D4AF7A] text-[#F5EFE8]'
                    : completed
                      ? 'border-[#D4AF7A]/40 text-[#D4AF7A]/85 hover:text-[#F5EFE8]'
                      : 'border-transparent text-[#C4B3A8]/70 hover:text-[#F5EFE8]'
                }`}
              >
                <span className="tabular-nums font-mono text-[11px]">{idx + 1}</span>
                <span>{step.label}</span>
              </button>
            );
          })}
          <span className="ml-auto hidden shrink-0 text-[11px] tabular-nums text-[#C4B3A8]/70 sm:inline">
            {currentStepIndex + 1} / {steps.length}
          </span>
        </div>
        <div className="h-[2px] w-full bg-[#F5EFE8]/10">
          <div
            className="h-full bg-[#D4AF7A] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="grid items-start gap-10 lg:grid-cols-12">
        {/* Left: Live Interactive 3D Preview Stage */}
        <div className="lg:sticky lg:top-24 lg:col-span-5">
          <BouquetPreviewStage
            bouquetId={draft.bouquetId}
            colorHarmony={draft.colorHarmony}
            wrappingStyle={draft.wrappingStyle}
            ribbonStyle={draft.ribbonStyle}
            backgroundTheme={draft.backgroundTheme}
            visualEffect={draft.visualEffect}
            alt={t.bouquets[draft.bouquetId].name}
            wrappingLabel={t.wrappings[draft.wrappingStyle]}
            ribbonLabel={t.ribbons[draft.ribbonStyle]}
            recipientName={draft.recipientName}
            dedication={draft.dedication}
            caption={t.bouquets[draft.bouquetId].name}
            defaultMode="photo"
            showModeToggle
            viewer3dLabel={t.recipient.viewer3dLabel}
            viewerPhotoLabel={t.recipient.viewerPhotoLabel}
            viewerHint={t.recipient.viewerHint}
            className="aspect-[3/4] w-full"
          />

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/preview')}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 border border-[#F5EFE8]/25 px-4 py-2.5 text-xs text-[#F5EFE8] transition-colors hover:border-[#D4AF7A] whitespace-nowrap"
            >
              <Eye className="h-3.5 w-3.5 text-[#D4AF7A]" />
              <span>{t.customizer.previewButton}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="min-h-[44px] flex-1 bg-[#D4AF7A] px-4 py-2.5 text-xs font-medium text-[#0A0608] transition-colors hover:bg-[#E2C292] whitespace-nowrap"
            >
              {t.checkout.payNowButton} · {formatPrice(tierCfg.amountCents, tierCfg.currency, locale)}
            </button>
          </div>
          <p className="mt-2.5 text-center text-[11px] text-[#C4B3A8]/70">
            {draftRestored ? t.customizer.draftRestoredLabel : t.customizer.draftSavedLabel}
          </p>
        </div>

        {/* Right: Guided 5-Step Panels */}
        <div className="space-y-8 lg:col-span-7">
          {/* STEP 1: Choose Your Bouquet */}
          {activeStep === 'bouquet' && (
            <div className="space-y-8">
              <div>
                <p className="mb-4 text-xs text-[#C4B3A8]">{t.customizer.fields.bouquet}</p>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {BOUQUETS.map((b) => {
                    const selected = draft.bouquetId === b.id;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => selectBouquetTemplate(b.id)}
                        className={`flex flex-col border text-left transition-colors ${
                          selected
                            ? 'border-[#D4AF7A] bg-[#1D0F15]'
                            : 'border-[#F5EFE8]/12 bg-[#0E070A] hover:border-[#F5EFE8]/30'
                        }`}
                      >
                        <div className="aspect-[3/4] w-full overflow-hidden">
                          <img
                            src={b.imageUrl}
                            alt={t.bouquets[b.id].name}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="p-3">
                          <p className="font-serif text-lg text-[#F5EFE8]">
                            {t.bouquets[b.id].name}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#C4B3A8] line-clamp-1">
                            {t.bouquets[b.id].shortNote}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-[#F5EFE8]/10 pt-6">
                <p className="mb-3 text-xs text-[#C4B3A8]">{t.customizer.fields.tier}</p>
                <div className="grid gap-3 sm:grid-cols-3">
                  {TIER_ORDER.map((id) => {
                    const cfg = PRICING_CONFIG[id];
                    const active = draft.tier === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => handleTierSwitch(id)}
                        className={`border p-4 text-left transition-colors ${
                          active
                            ? 'border-[#D4AF7A] bg-[#1D0F15]'
                            : 'border-[#F5EFE8]/15 bg-[#0E070A] hover:border-[#F5EFE8]/35'
                        }`}
                      >
                        <p className="font-serif text-xl text-[#F5EFE8]">{t.tiers[id].name}</p>
                        <p className="mt-1 font-serif text-2xl tabular-nums text-[#D4AF7A]">
                          {formatPrice(cfg.amountCents, cfg.currency, locale)}
                        </p>
                        <p className="mt-1.5 text-[11px] leading-relaxed text-[#C4B3A8]">
                          {t.tiers[id].summary}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Customize Appearance */}
          {activeStep === 'appearance' && (
            <div className="space-y-7">
              <div>
                <label className="mb-3 block text-xs text-[#C4B3A8]">
                  {t.customizer.fields.colorHarmony}
                </label>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {COLOR_OPTIONS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => updateDraft({ colorHarmony: c })}
                      className={`min-h-[42px] border px-3 py-2 text-xs transition-colors ${
                        draft.colorHarmony === c
                          ? 'border-[#D4AF7A] bg-[#1D0F15] text-[#F5EFE8]'
                          : 'border-[#F5EFE8]/15 text-[#C4B3A8] hover:border-[#F5EFE8]/35'
                      }`}
                    >
                      {t.colors[c]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-3 block text-xs text-[#C4B3A8]">
                  {t.customizer.fields.wrapping}
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {WRAPPING_OPTIONS.map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => updateDraft({ wrappingStyle: w })}
                      className={`min-h-[42px] border px-3 py-2 text-xs transition-colors ${
                        draft.wrappingStyle === w
                          ? 'border-[#D4AF7A] bg-[#1D0F15] text-[#F5EFE8]'
                          : 'border-[#F5EFE8]/15 text-[#C4B3A8] hover:border-[#F5EFE8]/35'
                      }`}
                    >
                      {t.wrappings[w]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-3 block text-xs text-[#C4B3A8]">
                  {t.customizer.fields.ribbon}
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {RIBBON_OPTIONS.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => updateDraft({ ribbonStyle: r })}
                      className={`min-h-[42px] border px-3 py-2 text-xs transition-colors ${
                        draft.ribbonStyle === r
                          ? 'border-[#D4AF7A] bg-[#1D0F15] text-[#F5EFE8]'
                          : 'border-[#F5EFE8]/15 text-[#C4B3A8] hover:border-[#F5EFE8]/35'
                      }`}
                    >
                      {t.ribbons[r]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-3 block text-xs text-[#C4B3A8]">
                  {t.customizer.fields.background}
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {BG_OPTIONS.map((bg) => (
                    <button
                      key={bg}
                      type="button"
                      onClick={() => updateDraft({ backgroundTheme: bg })}
                      className={`min-h-[42px] border px-3 py-2 text-xs transition-colors ${
                        draft.backgroundTheme === bg
                          ? 'border-[#D4AF7A] bg-[#1D0F15] text-[#F5EFE8]'
                          : 'border-[#F5EFE8]/15 text-[#C4B3A8] hover:border-[#F5EFE8]/35'
                      }`}
                    >
                      {t.backgrounds[bg]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-3 block text-xs text-[#C4B3A8]">
                  {t.customizer.fields.effect}
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {EFFECT_OPTIONS.map((ef) => (
                    <button
                      key={ef}
                      type="button"
                      onClick={() => updateDraft({ visualEffect: ef })}
                      className={`min-h-[42px] border px-3 py-2 text-xs transition-colors ${
                        draft.visualEffect === ef
                          ? 'border-[#D4AF7A] bg-[#1D0F15] text-[#F5EFE8]'
                          : 'border-[#F5EFE8]/15 text-[#C4B3A8] hover:border-[#F5EFE8]/35'
                      }`}
                    >
                      {t.effects[ef]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Add Personal Memories (Names, Dedication, Letter, Timeline, Photos, Voice, Video) */}
          {activeStep === 'memories' && (
            <div className="space-y-8">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="recipientName" className="mb-2 block text-xs text-[#C4B3A8]">
                    {t.customizer.fields.recipientName}
                  </label>
                  <input
                    id="recipientName"
                    type="text"
                    maxLength={100}
                    value={draft.recipientName}
                    onChange={(e) => updateDraft({ recipientName: e.target.value })}
                    placeholder={t.customizer.fields.recipientPlaceholder}
                    className="min-h-[44px] w-full border border-[#F5EFE8]/20 bg-[#140B0F] px-4 py-2.5 text-sm text-[#F5EFE8] placeholder:text-[#C4B3A8]/45 focus:border-[#D4AF7A] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="senderName" className="mb-2 block text-xs text-[#C4B3A8]">
                    {t.customizer.fields.senderName}
                  </label>
                  <input
                    id="senderName"
                    type="text"
                    maxLength={100}
                    value={draft.senderName}
                    onChange={(e) => updateDraft({ senderName: e.target.value })}
                    placeholder={t.customizer.fields.senderPlaceholder}
                    className="min-h-[44px] w-full border border-[#F5EFE8]/20 bg-[#140B0F] px-4 py-2.5 text-sm text-[#F5EFE8] placeholder:text-[#C4B3A8]/45 focus:border-[#D4AF7A] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between text-xs text-[#C4B3A8]">
                  <label htmlFor="dedication">{t.customizer.fields.dedication}</label>
                  <span className="tabular-nums">{draft.dedication.length}/280</span>
                </div>
                <textarea
                  id="dedication"
                  rows={2}
                  maxLength={280}
                  value={draft.dedication}
                  onChange={(e) => updateDraft({ dedication: e.target.value })}
                  placeholder={t.customizer.fields.dedicationPlaceholder}
                  className="w-full border border-[#F5EFE8]/20 bg-[#140B0F] px-4 py-3 text-sm text-[#F5EFE8] placeholder:text-[#C4B3A8]/45 focus:border-[#D4AF7A] focus:outline-none"
                />
              </div>

              {/* Romantic Letter Editor */}
              <div className="space-y-5 border-t border-[#F5EFE8]/10 pt-6">
                <div className="flex items-center justify-between text-xs text-[#C4B3A8]">
                  <label htmlFor="letter">{t.customizer.fields.letter}</label>
                  <span className="tabular-nums">{draft.letter.length}/4000</span>
                </div>

                {tierCfg.allowLetter ? (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="letterTitle" className="mb-1.5 block text-xs text-[#C4B3A8]/85">
                          {t.customizer.fields.letterTitle}
                        </label>
                        <input
                          id="letterTitle"
                          type="text"
                          maxLength={140}
                          value={draft.letterTitle}
                          onChange={(e) => updateDraft({ letterTitle: e.target.value })}
                          placeholder={t.customizer.fields.letterTitlePlaceholder}
                          className="min-h-[42px] w-full border border-[#F5EFE8]/20 bg-[#140B0F] px-3.5 py-2 text-sm text-[#F5EFE8] placeholder:text-[#C4B3A8]/45 focus:border-[#D4AF7A] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="letterDate" className="mb-1.5 block text-xs text-[#C4B3A8]/85">
                          {t.customizer.fields.letterDate}
                        </label>
                        <input
                          id="letterDate"
                          type="text"
                          maxLength={60}
                          value={draft.letterDate}
                          onChange={(e) => updateDraft({ letterDate: e.target.value })}
                          placeholder={t.customizer.fields.letterDatePlaceholder}
                          className="min-h-[42px] w-full border border-[#F5EFE8]/20 bg-[#140B0F] px-3.5 py-2 text-sm text-[#F5EFE8] placeholder:text-[#C4B3A8]/45 focus:border-[#D4AF7A] focus:outline-none"
                        />
                      </div>
                    </div>

                    <textarea
                      id="letter"
                      rows={5}
                      maxLength={4000}
                      value={draft.letter}
                      onChange={(e) => updateDraft({ letter: e.target.value })}
                      placeholder={t.customizer.fields.letterPlaceholder}
                      className="w-full border border-[#F5EFE8]/20 bg-[#140B0F] px-4 py-3 text-sm leading-relaxed text-[#F5EFE8] placeholder:text-[#C4B3A8]/45 focus:border-[#D4AF7A] focus:outline-none"
                    />

                    <div>
                      <label htmlFor="letterSignature" className="mb-1.5 block text-xs text-[#C4B3A8]/85">
                        {t.customizer.fields.letterSignature}
                      </label>
                      <input
                        id="letterSignature"
                        type="text"
                        maxLength={100}
                        value={draft.letterSignature}
                        onChange={(e) => updateDraft({ letterSignature: e.target.value })}
                        placeholder={t.customizer.fields.letterSignaturePlaceholder}
                        className="min-h-[42px] w-full border border-[#F5EFE8]/20 bg-[#140B0F] px-3.5 py-2 text-sm text-[#F5EFE8] placeholder:text-[#C4B3A8]/45 focus:border-[#D4AF7A] focus:outline-none"
                      />
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <p className="mb-2 text-xs text-[#C4B3A8]/85">{t.customizer.fields.letterFont}</p>
                        <div className="grid grid-cols-2 gap-2">
                          {LETTER_FONT_OPTIONS.map((f) => (
                            <button
                              key={f}
                              type="button"
                              onClick={() => updateDraft({ letterFont: f })}
                              className={`min-h-[38px] border px-2.5 py-1.5 text-[11px] transition-colors ${
                                draft.letterFont === f
                                  ? 'border-[#D4AF7A] bg-[#1D0F15] text-[#F5EFE8]'
                                  : 'border-[#F5EFE8]/15 text-[#C4B3A8] hover:border-[#F5EFE8]/35'
                              }`}
                            >
                              {t.letterFonts[f]}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="mb-2 text-xs text-[#C4B3A8]/85">{t.customizer.fields.letterPaper}</p>
                        <div className="grid grid-cols-2 gap-2">
                          {LETTER_PAPER_OPTIONS.map((p) => (
                            <button
                              key={p}
                              type="button"
                              onClick={() => updateDraft({ letterPaper: p })}
                              className={`min-h-[38px] border px-2.5 py-1.5 text-[11px] transition-colors ${
                                draft.letterPaper === p
                                  ? 'border-[#D4AF7A] bg-[#1D0F15] text-[#F5EFE8]'
                                  : 'border-[#F5EFE8]/15 text-[#C4B3A8] hover:border-[#F5EFE8]/35'
                              }`}
                            >
                              {t.letterPapers[p]}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="pt-2">
                      <p className="mb-3 text-xs text-[#D4AF7A]">{t.customizer.fields.letterPreview}</p>
                      <RomanticLetterCard
                        title={draft.letterTitle || t.customizer.fields.letterTitlePlaceholder}
                        date={draft.letterDate || undefined}
                        body={draft.letter || t.customizer.fields.letterPlaceholder}
                        signature={draft.letterSignature || draft.senderName || 'Yours'}
                        senderName={draft.senderName}
                        recipientName={draft.recipientName}
                        font={draft.letterFont}
                        paper={draft.letterPaper}
                        compact
                      />
                    </div>
                  </>
                ) : (
                  upgradeBanner('premium')
                )}
              </div>

              {/* Final Closing Message */}
              <div className="border-t border-[#F5EFE8]/10 pt-6">
                <div className="mb-2 flex items-center justify-between text-xs text-[#C4B3A8]">
                  <label htmlFor="closingMessage">{t.customizer.fields.closingMessage}</label>
                  <span className="tabular-nums">{draft.closingMessage.length}/400</span>
                </div>
                <textarea
                  id="closingMessage"
                  rows={2}
                  maxLength={400}
                  value={draft.closingMessage}
                  onChange={(e) => updateDraft({ closingMessage: e.target.value })}
                  placeholder={t.customizer.fields.closingPlaceholder}
                  className="w-full border border-[#F5EFE8]/20 bg-[#140B0F] px-4 py-3 text-sm text-[#F5EFE8] placeholder:text-[#C4B3A8]/45 focus:border-[#D4AF7A] focus:outline-none"
                />
              </div>

              {/* Shared Memories Builder with Inspiration Prompts */}
              <div className="space-y-4 border-t border-[#F5EFE8]/10 pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="inline-flex items-center gap-2 text-xs text-[#C4B3A8]">
                      <CalendarHeart className="h-3.5 w-3.5 text-[#D4AF7A]" />
                      <span>{t.customizer.fields.memories}</span>
                    </p>
                    <p className="mt-1 text-[11px] text-[#C4B3A8]/70">
                      {t.customizer.fields.memoriesSubtitle}
                    </p>
                  </div>
                  <span className="text-xs tabular-nums text-[#C4B3A8]">{draft.memories.length}/6</span>
                </div>

                {draft.memories.length < 6 && (
                  <div className="space-y-3 border border-[#F5EFE8]/12 bg-[#11090C] p-4">
                    <div>
                      <p className="mb-2 text-[11px] text-[#C4B3A8]/75">
                        {t.wizard.memoryPromptsLabel}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {t.wizard.memoryPrompts.map((prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => setMemTitle(prompt)}
                            className="border border-[#F5EFE8]/15 px-2.5 py-1 text-[11px] text-[#D4AF7A] transition-colors hover:border-[#D4AF7A] hover:bg-[#1D0F15]"
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-3">
                      <input
                        type="text"
                        maxLength={40}
                        value={memDate}
                        onChange={(e) => setMemDate(e.target.value)}
                        placeholder={t.customizer.fields.memoryDate}
                        className="min-h-[40px] border border-[#F5EFE8]/18 bg-[#140B0F] px-3 text-xs text-[#F5EFE8] placeholder:text-[#C4B3A8]/45 focus:border-[#D4AF7A] focus:outline-none"
                      />
                      <input
                        type="text"
                        maxLength={80}
                        value={memTitle}
                        onChange={(e) => setMemTitle(e.target.value)}
                        placeholder={t.customizer.fields.memoryTitle}
                        className="min-h-[40px] border border-[#F5EFE8]/18 bg-[#140B0F] px-3 text-xs text-[#F5EFE8] placeholder:text-[#C4B3A8]/45 focus:border-[#D4AF7A] focus:outline-none sm:col-span-2"
                      />
                    </div>
                    <div className="flex gap-2.5">
                      <input
                        type="text"
                        maxLength={260}
                        value={memNote}
                        onChange={(e) => setMemNote(e.target.value)}
                        placeholder={t.customizer.fields.memoryNote}
                        className="min-h-[40px] flex-1 border border-[#F5EFE8]/18 bg-[#140B0F] px-3 text-xs text-[#F5EFE8] placeholder:text-[#C4B3A8]/45 focus:border-[#D4AF7A] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleAddMemory}
                        className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#D4AF7A]/60 px-4 text-xs text-[#D4AF7A] hover:bg-[#D4AF7A] hover:text-[#0A0608] whitespace-nowrap"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>{t.customizer.fields.addMemory}</span>
                      </button>
                    </div>
                  </div>
                )}

                {draft.memories.length > 0 && (
                  <div className="divide-y divide-[#F5EFE8]/10 border-y border-[#F5EFE8]/10">
                    {draft.memories.map((m) => (
                      <div key={m.id} className="flex items-start justify-between gap-4 py-3 text-xs">
                        <div>
                          <p className="text-[#D4AF7A]">{m.date}</p>
                          <p className="mt-0.5 text-sm text-[#F5EFE8]">{m.title}</p>
                          {m.note && <p className="mt-0.5 text-[#C4B3A8]">{m.note}</p>}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeMemory(m.id)}
                          className="text-[#C496A0] hover:text-[#F5EFE8]"
                        >
                          {t.customizer.remove}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <p className="border border-[#F5EFE8]/12 bg-[#140B0F] p-4 text-xs leading-relaxed text-[#C4B3A8]">
                {t.customizer.extrasNote}
              </p>

              {mediaError && (
                <p role="alert" className="border border-[#7A3540] bg-[#211015] p-3.5 text-xs text-[#F5EFE8]">
                  {mediaError}
                </p>
              )}

              {/* Voice Note */}
              <div className="border-t border-[#F5EFE8]/10 pt-6">
                <p className="mb-3 text-xs text-[#C4B3A8]">{t.customizer.fields.voiceMessage}</p>
                {tierCfg.allowVoiceNote ? (
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-3">
                      <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 border border-[#F5EFE8]/25 px-4 py-2 text-xs text-[#F5EFE8] hover:border-[#D4AF7A]">
                        <Upload className="h-3.5 w-3.5" />
                        <span>{t.customizer.uploadAudio}</span>
                        <input
                          type="file"
                          accept="audio/mpeg,audio/mp4,audio/wav,audio/webm,audio/ogg"
                          onChange={(e) => handleFileUpload(e, 'audio')}
                          className="hidden"
                        />
                      </label>
                      {!recording ? (
                        <button
                          type="button"
                          onClick={startVoiceRecording}
                          className="inline-flex min-h-[42px] items-center gap-2 border border-[#D4AF7A]/50 px-4 py-2 text-xs text-[#D4AF7A] hover:bg-[#D4AF7A] hover:text-[#0A0608]"
                        >
                          <Mic className="h-3.5 w-3.5" />
                          <span>{t.customizer.recordVoice}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={stopVoiceRecording}
                          className="inline-flex min-h-[42px] items-center gap-2 bg-[#7A2F3A] px-4 py-2 text-xs text-[#F5EFE8]"
                        >
                          <Square className="h-3.5 w-3.5" />
                          <span>{t.customizer.stopRecording}</span>
                        </button>
                      )}
                    </div>
                    {draft.previewVoiceNote && (
                      <div className="flex flex-col gap-2 border border-[#F5EFE8]/15 bg-[#140B0F] p-4">
                        <div className="flex items-center justify-between text-xs text-[#C4B3A8]">
                          <span className="truncate">{draft.previewVoiceNote.name}</span>
                          <button
                            type="button"
                            onClick={() => setVoiceNote(null)}
                            className="inline-flex items-center gap-1 text-[#C496A0]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>{t.customizer.remove}</span>
                          </button>
                        </div>
                        <audio controls src={draft.previewVoiceNote.objectUrl} className="w-full" />
                      </div>
                    )}
                  </div>
                ) : (
                  upgradeBanner('premium')
                )}
              </div>

              {/* Photos */}
              <div className="border-t border-[#F5EFE8]/10 pt-6">
                <div className="mb-3 flex items-center justify-between text-xs text-[#C4B3A8]">
                  <span>{t.customizer.fields.photos}</span>
                  {tierCfg.maxPhotos > 0 && (
                    <span className="tabular-nums">
                      {draft.previewPhotos.length}/{tierCfg.maxPhotos}
                    </span>
                  )}
                </div>
                {tierCfg.maxPhotos > 0 ? (
                  <div className="space-y-4">
                    {draft.previewPhotos.length < tierCfg.maxPhotos && (
                      <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 border border-[#F5EFE8]/25 px-4 py-2 text-xs text-[#F5EFE8] hover:border-[#D4AF7A]">
                        <Upload className="h-3.5 w-3.5" />
                        <span>{t.customizer.uploadPhoto}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) => handleFileUpload(e, 'photo')}
                          className="hidden"
                        />
                      </label>
                    )}
                    {draft.previewPhotos.length > 0 && (
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {draft.previewPhotos.map((p) => (
                          <div key={p.id} className="border border-[#F5EFE8]/15 bg-[#140B0F]">
                            <img src={p.objectUrl} alt={p.name} className="aspect-square w-full object-cover" />
                            <div className="flex items-center justify-between px-2.5 py-2 text-[11px] text-[#C4B3A8]">
                              <span className="truncate">{formatBytes(p.sizeBytes)}</span>
                              <button
                                type="button"
                                onClick={() => removePhoto(p.id)}
                                className="text-[#C496A0]"
                              >
                                {t.customizer.remove}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  upgradeBanner('premium')
                )}
              </div>

              {/* Video */}
              <div className="border-t border-[#F5EFE8]/10 pt-6">
                <p className="mb-3 text-xs text-[#C4B3A8]">{t.customizer.fields.video}</p>
                {tierCfg.allowVideo ? (
                  <div className="space-y-3">
                    <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 border border-[#F5EFE8]/25 px-4 py-2 text-xs text-[#F5EFE8] hover:border-[#D4AF7A]">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{t.customizer.uploadVideo}</span>
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime"
                        onChange={(e) => handleFileUpload(e, 'video')}
                        className="hidden"
                      />
                    </label>
                    {draft.previewVideo && (
                      <div className="border border-[#F5EFE8]/15 bg-[#140B0F] p-3">
                        <div className="mb-2 flex items-center justify-between text-xs text-[#C4B3A8]">
                          <span className="truncate">{draft.previewVideo.name}</span>
                          <button
                            type="button"
                            onClick={() => setVideo(null)}
                            className="text-[#C496A0]"
                          >
                            {t.customizer.remove}
                          </button>
                        </div>
                        <video controls src={draft.previewVideo.objectUrl} className="max-h-56 w-full bg-black" />
                      </div>
                    )}
                  </div>
                ) : (
                  upgradeBanner('ultimate')
                )}
              </div>
            </div>
          )}

          {/* STEP 4: Prepare the Surprise (Opening Style, YouTube Music Search, Scheduled Delivery & Timezone) */}
          {activeStep === 'surprise' && (
            <div className="space-y-8">
              {/* Opening Experience Style */}
              <div className="space-y-4">
                <p className="text-xs text-[#C4B3A8]">{t.customizer.fields.openingStyle}</p>
                {!tierCfg.allowAllOpenings && upgradeBanner('premium')}
                <div className="divide-y divide-[#F5EFE8]/10 border-y border-[#F5EFE8]/10">
                  {OPENING_OPTIONS.map((styleId) => {
                    const locked = !tierCfg.allowAllOpenings && styleId !== 'cinematic';
                    const active = draft.openingStyle === styleId;
                    return (
                      <button
                        key={styleId}
                        type="button"
                        disabled={locked}
                        onClick={() => updateDraft({ openingStyle: styleId })}
                        className={`flex w-full items-center justify-between gap-4 px-4 py-4 text-left transition-colors ${
                          active
                            ? 'bg-[#1D0F15]'
                            : locked
                              ? 'opacity-45 cursor-not-allowed'
                              : 'hover:bg-[#140B0F]'
                        }`}
                      >
                        <div>
                          <p className="font-serif text-xl text-[#F5EFE8]">{t.openings[styleId].name}</p>
                          <p className="mt-1 text-xs leading-relaxed text-[#C4B3A8]">
                            {t.openings[styleId].description}
                          </p>
                        </div>
                        <span className="text-xs text-[#D4AF7A] whitespace-nowrap">
                          {active ? t.youtube.selected : locked ? t.tiers.premium.name : ''}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* YouTube Music Search (Available to All Editions) */}
              <div className="space-y-4 border-t border-[#F5EFE8]/10 pt-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-xs text-[#E8DFD3]">
                    <Music2 className="h-3.5 w-3.5 text-[#D4AF7A]" />
                    <span>{t.youtube.sectionTitle}</span>
                  </span>
                  <span className="text-[11px] text-[#C4B3A8]/75">{t.youtube.musicSummaryLabel}</span>
                </div>

                <p className="text-xs leading-relaxed text-[#C4B3A8]/85">{t.youtube.playbackNote}</p>

                <YouTubeMusicSearch
                  selectedTrack={draft.youtubeTrack}
                  onSelect={(track) => {
                    ambientAudio.stop();
                    setPreviewMusicPlaying(false);
                    setYouTubeTrack(track);
                  }}
                  onRemove={() => setYouTubeTrack(null)}
                  songDedication={draft.songDedication}
                  placeholder={t.youtube.placeholder}
                  searchButtonLabel={t.youtube.search}
                  selectLabel={t.youtube.select}
                  selectedLabel={t.youtube.selected}
                  previewLabel={t.youtube.preview}
                  hidePreviewLabel={t.youtube.closePreview}
                  replaceLabel={t.youtube.replace}
                  removeLabel={t.youtube.remove}
                  noResultsLabel={t.youtube.noResults}
                  setupTitle={t.youtube.setupTitle}
                  setupBody={t.youtube.setupBody}
                  attributionLabel={t.youtube.attribution}
                  watchLabel={t.youtube.watchOnYouTube}
                  errorTooShortLabel={t.youtube.errorTooShort}
                  errorQuotaLabel={t.youtube.errorQuota}
                  errorRateLimitLabel={t.youtube.errorRateLimit}
                  errorUnavailableLabel={t.youtube.errorUnavailable}
                  linkLabel={t.youtube.linkLabel}
                  linkHint={t.youtube.linkHint}
                  errorInvalidUrlLabel={t.youtube.errorInvalidUrl}
                  errorNotEmbeddableLabel={t.youtube.errorNotEmbeddable}
                  errorNotFoundLabel={t.youtube.errorNotFound}
                  playbackBlockedHint={t.youtube.playbackBlockedHint}
                />

                {(draft.youtubeTrack || draft.previewCustomMusic || draft.musicPreset !== 'none') && (
                  <div className="pt-1">
                    <label htmlFor="songDedication" className="mb-1.5 block text-xs text-[#C4B3A8]/85">
                      {t.customizer.fields.songDedication}
                    </label>
                    <input
                      id="songDedication"
                      type="text"
                      maxLength={200}
                      value={draft.songDedication}
                      onChange={(e) => updateDraft({ songDedication: e.target.value })}
                      placeholder={t.customizer.fields.songDedicationPlaceholder}
                      className="min-h-[42px] w-full border border-[#F5EFE8]/20 bg-[#140B0F] px-3.5 py-2 text-sm text-[#F5EFE8] placeholder:text-[#C4B3A8]/45 focus:border-[#D4AF7A] focus:outline-none"
                    />
                  </div>
                )}

                {mediaError && (
                  <p role="alert" className="border border-[#7A3540] bg-[#211015] p-3.5 text-xs text-[#F5EFE8]">
                    {mediaError}
                  </p>
                )}

                {/* Separate Authorized Audio File Upload */}
                <div className="space-y-3 border-t border-[#F5EFE8]/10 pt-5">
                  <div>
                    <p className="text-xs text-[#E8DFD3]">{t.youtube.fallbackAudioTitle}</p>
                    <p className="mt-1 text-[11px] text-[#C4B3A8]/75">{t.youtube.fallbackAudioNote}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 border border-[#F5EFE8]/25 px-4 py-2 text-xs text-[#F5EFE8] hover:border-[#D4AF7A]">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{t.customizer.fields.customMusic}</span>
                      <input
                        type="file"
                        accept="audio/mpeg,audio/mp4,audio/wav,audio/webm,audio/ogg"
                        onChange={(e) => handleFileUpload(e, 'customMusic')}
                        className="hidden"
                      />
                    </label>
                    {draft.previewCustomMusic && (
                      <div className="flex items-center gap-3 text-xs text-[#D4AF7A]">
                        <span className="max-w-[200px] truncate">{draft.previewCustomMusic.name}</span>
                        <button
                          type="button"
                          onClick={toggleMusicPreview}
                          className="inline-flex items-center gap-1 text-[#F5EFE8]"
                        >
                          {previewMusicPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                          <span>{previewMusicPlaying ? t.recipient.pauseMusic : t.recipient.playMusic}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setCustomMusic(null);
                            ambientAudio.stop();
                            setPreviewMusicPlaying(false);
                          }}
                          className="text-[#C496A0] hover:text-[#F5EFE8]"
                        >
                          {t.customizer.remove}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Optional ETERNA Ambient Soundscapes */}
                {!draft.youtubeTrack && (
                  <div className="space-y-3 border-t border-[#F5EFE8]/10 pt-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs text-[#C4B3A8]">{t.youtube.ambientAlternativeTitle}</span>
                      {tierCfg.allowMusic && draft.musicPreset !== 'none' && !draft.previewCustomMusic && (
                        <div className="flex items-center gap-3">
                          <Volume2 className="h-3.5 w-3.5 text-[#C4B3A8]" />
                          <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.05}
                            value={previewVolume}
                            onChange={(e) => handleVolumeChange(Number(e.target.value))}
                            aria-label="Preview volume"
                            className="h-1 w-20 accent-[#D4AF7A]"
                          />
                          <button
                            type="button"
                            onClick={toggleMusicPreview}
                            className="inline-flex items-center gap-1.5 text-xs text-[#D4AF7A]"
                          >
                            {previewMusicPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                            <span>{previewMusicPlaying ? t.recipient.pauseMusic : t.recipient.playMusic}</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {tierCfg.allowMusic ? (
                      <>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                          {MUSIC_OPTIONS.map((m) => (
                            <button
                              key={m}
                              type="button"
                              onClick={() => handleMusicPreview(m)}
                              className={`min-h-[38px] border px-3 py-1.5 text-xs transition-colors ${
                                draft.musicPreset === m && !draft.previewCustomMusic
                                  ? 'border-[#D4AF7A] bg-[#1D0F15] text-[#F5EFE8]'
                                  : 'border-[#F5EFE8]/15 text-[#C4B3A8] hover:border-[#F5EFE8]/35'
                              }`}
                            >
                              {t.music[m]}
                            </button>
                          ))}
                        </div>
                        {draft.musicPreset !== 'none' && (
                          <label className="flex cursor-pointer items-center gap-3 text-xs text-[#C4B3A8]">
                            <input
                              type="checkbox"
                              checked={draft.musicWaitForPlay}
                              onChange={(e) => updateDraft({ musicWaitForPlay: e.target.checked })}
                              className="h-4 w-4 accent-[#D4AF7A]"
                            />
                            <span>{t.customizer.fields.musicWaitForPlay}</span>
                          </label>
                        )}
                      </>
                    ) : (
                      upgradeBanner('premium')
                    )}
                  </div>
                )}
              </div>

              {/* Scheduled Delivery & Recipient Time Zone */}
              <div className="space-y-5 border-t border-[#F5EFE8]/10 pt-6">
                {tierCfg.allowScheduling ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="scheduledFor" className="mb-2 block text-xs text-[#C4B3A8]">
                        {t.customizer.fields.scheduledFor}
                      </label>
                      <input
                        id="scheduledFor"
                        type="datetime-local"
                        value={draft.scheduledFor}
                        onChange={(e) => updateDraft({ scheduledFor: e.target.value })}
                        className="min-h-[44px] w-full border border-[#F5EFE8]/20 bg-[#140B0F] px-4 py-2.5 text-sm text-[#F5EFE8] focus:border-[#D4AF7A] focus:outline-none"
                      />
                      <p className="mt-2 text-xs text-[#C4B3A8]/75">
                        {t.customizer.fields.scheduledHint}
                      </p>
                    </div>
                    <div>
                      <label htmlFor="scheduledTimezone" className="mb-2 block text-xs text-[#C4B3A8]">
                        {t.customizer.fields.recipientTimezone}
                      </label>
                      <select
                        id="scheduledTimezone"
                        value={draft.scheduledTimezone}
                        onChange={(e) => updateDraft({ scheduledTimezone: e.target.value })}
                        className="min-h-[44px] w-full border border-[#F5EFE8]/20 bg-[#140B0F] px-3 py-2.5 text-sm text-[#F5EFE8] focus:border-[#D4AF7A] focus:outline-none"
                      >
                        {timezoneChoices.map((tz) => (
                          <option key={tz} value={tz} className="bg-[#140B0F]">
                            {tz}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className="mb-2 text-xs text-[#C4B3A8]">{t.customizer.fields.scheduledFor}</p>
                    {upgradeBanner('premium')}
                  </div>
                )}

                <div>
                  <p className="mb-3 text-xs text-[#C4B3A8]">{t.customizer.fields.expiration}</p>
                  <div className="flex flex-wrap gap-2.5">
                    {[
                      { days: 90, label: t.customizer.expiryOptions.days90 },
                      { days: 365, label: t.customizer.expiryOptions.year1 },
                      { days: null, label: t.customizer.expiryOptions.permanent },
                    ].map((opt) => {
                      const current = draft.expiresInDays === undefined ? tierCfg.defaultValidityDays : draft.expiresInDays;
                      const active = current === opt.days;
                      return (
                        <button
                          key={String(opt.days)}
                          type="button"
                          onClick={() => updateDraft({ expiresInDays: opt.days })}
                          className={`min-h-[40px] border px-4 py-2 text-xs transition-colors ${
                            active
                              ? 'border-[#D4AF7A] bg-[#1D0F15] text-[#F5EFE8]'
                              : 'border-[#F5EFE8]/15 text-[#C4B3A8] hover:border-[#F5EFE8]/35'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Preview & Purchase ("MY SURPRISE FOR YOU") */}
          {activeStep === 'preview' && (
            <div className="space-y-6 border border-[#D4AF7A]/25 bg-[#120B0E] p-6 sm:p-8">
              <div>
                <p className="text-xs tracking-[0.14em] text-[#D4AF7A] uppercase">
                  {t.preview.title}
                </p>
                <h2 className="mt-2 font-serif text-3xl font-normal text-[#F5EFE8]">
                  {t.wizard.summaryTitle}
                </h2>
                <p className="mt-2 text-sm text-[#C4B3A8]">{t.preview.subtitle}</p>
              </div>

              <dl className="divide-y divide-[#F5EFE8]/10 border-y border-[#F5EFE8]/10 text-xs">
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-[#C4B3A8]">{t.checkout.bouquetLabel}</dt>
                  <dd className="text-[#F5EFE8]">{t.bouquets[draft.bouquetId].name}</dd>
                </div>
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-[#C4B3A8]">{t.customizer.fields.wrapping}</dt>
                  <dd className="text-[#F5EFE8]">
                    {t.wrappings[draft.wrappingStyle]} · {t.ribbons[draft.ribbonStyle]}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-[#C4B3A8]">{t.checkout.recipientLabel}</dt>
                  <dd className="text-[#F5EFE8]">{draft.recipientName || '—'}</dd>
                </div>
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-[#C4B3A8]">{t.checkout.openingLabel}</dt>
                  <dd className="text-[#F5EFE8]">{t.openings[draft.openingStyle].name}</dd>
                </div>
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-[#C4B3A8]">{t.youtube.musicSummaryLabel}</dt>
                  <dd className="truncate text-right text-[#F5EFE8]">{musicSummary}</dd>
                </div>
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-[#C4B3A8]">{t.customizer.fields.memories}</dt>
                  <dd className="tabular-nums text-[#F5EFE8]">
                    {draft.memories.length} · {draft.previewPhotos.length} {t.customizer.summaryPhotos}
                    {draft.previewVoiceNote ? ` · ${t.customizer.summaryVoice}` : ''}
                    {draft.previewVideo ? ` · ${t.customizer.summaryVideo}` : ''}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-[#C4B3A8]">{t.checkout.deliveryLabel}</dt>
                  <dd className="text-right text-[#F5EFE8]">
                    {draft.scheduledFor
                      ? `${draft.scheduledFor.replace('T', ' ')} (${draft.scheduledTimezone})`
                      : t.checkout.immediateDelivery}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => navigate('/preview')}
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 border border-[#D4AF7A] px-6 py-3 text-xs font-medium text-[#D4AF7A] transition-colors hover:bg-[#D4AF7A]/12"
                >
                  <Eye className="h-4 w-4" />
                  <span>{t.wizard.launchPreview}</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/checkout')}
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 bg-[#D4AF7A] px-6 py-3 text-xs font-medium text-[#0A0608] transition-colors hover:bg-[#E2C292]"
                >
                  <span>
                    {t.customizer.checkoutButton} · {formatPrice(tierCfg.amountCents, tierCfg.currency, locale)}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Previous / Next Step Controls */}
          <div className="flex items-center justify-between border-t border-[#F5EFE8]/10 pt-6">
            <button
              type="button"
              disabled={currentStepIndex === 0}
              onClick={() => setActiveStep(STEP_ORDER[Math.max(0, currentStepIndex - 1)])}
              className="inline-flex min-h-[42px] items-center gap-2 text-xs text-[#C4B3A8] transition-colors hover:text-[#F5EFE8] disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{t.wizard.back}</span>
            </button>

            {currentStepIndex < STEP_ORDER.length - 1 ? (
              <button
                type="button"
                onClick={() => setActiveStep(STEP_ORDER[Math.min(STEP_ORDER.length - 1, currentStepIndex + 1)])}
                className="inline-flex min-h-[42px] items-center gap-2 bg-[#D4AF7A] px-5 py-2 text-xs font-medium text-[#0A0608] transition-colors hover:bg-[#E2C292]"
              >
                <span>{t.wizard.next}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="inline-flex min-h-[42px] items-center gap-2 bg-[#D4AF7A] px-5 py-2 text-xs font-medium text-[#0A0608] transition-colors hover:bg-[#E2C292]"
              >
                <span>
                  {t.checkout.payNowButton} · {formatPrice(tierCfg.amountCents, tierCfg.currency, locale)}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
