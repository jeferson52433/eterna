import React, { createContext, useContext, useEffect, useState } from 'react';
import { getBouquetById, isValidBouquetId } from '../data/bouquets';
import { revokeMediaPreview } from '../services/storageAdapter';
import {
  BouquetId,
  GiftCustomizationState,
  MemoryEntry,
  TierId,
  ValidatedMediaItem,
  YouTubeTrack,
} from '../types/eterna';

const DRAFT_STORAGE_KEY = 'eterna_gift_draft_v1';

function createInitialDraft(
  bouquetId: BouquetId = 'eternal-bloom',
  tier: TierId = 'premium'
): GiftCustomizationState {
  const bouquet = getBouquetById(bouquetId);
  return {
    bouquetId: bouquet.id,
    tier,
    openingStyle: bouquet.defaultOpening,
    colorHarmony: bouquet.defaultColorHarmony,
    wrappingStyle: bouquet.defaultWrapping,
    ribbonStyle: bouquet.defaultRibbon,
    backgroundTheme: bouquet.defaultBackground,
    visualEffect: 'falling-petals',
    musicPreset: 'nocturne-piano',
    youtubeTrack: null,
    musicWaitForPlay: false,
    songDedication: '',
    recipientName: '',
    senderName: '',
    dedication: '',
    letterTitle: '',
    letterDate: '',
    letter: '',
    letterSignature: '',
    letterFont: 'editorial-serif',
    letterPaper: 'warm-ivory',
    closingMessage: '',
    memories: [],
    scheduledFor: '',
    scheduledTimezone:
      (typeof Intl !== 'undefined' && Intl.DateTimeFormat().resolvedOptions().timeZone) || 'UTC',
    expiresInDays: null,
    previewPhotos: [],
    previewVoiceNote: null,
    previewCustomMusic: null,
    previewVideo: null,
  };
}

function loadSavedDraft(): { draft: GiftCustomizationState; restored: boolean } {
  const base = createInitialDraft();
  if (typeof window === 'undefined') return { draft: base, restored: false };
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return { draft: base, restored: false };
    const parsed = JSON.parse(raw) as Partial<GiftCustomizationState>;
    if (!parsed || typeof parsed !== 'object') return { draft: base, restored: false };

    const safeBouquetId: BouquetId = isValidBouquetId(parsed.bouquetId)
      ? parsed.bouquetId
      : base.bouquetId;
    const safeMemories = Array.isArray(parsed.memories)
      ? parsed.memories
          .filter(
            (m): m is MemoryEntry =>
              Boolean(m) &&
              typeof m.id === 'string' &&
              typeof m.title === 'string' &&
              typeof m.note === 'string'
          )
          .slice(0, 6)
      : [];

    const merged: GiftCustomizationState = {
      ...base,
      ...parsed,
      bouquetId: safeBouquetId,
      memories: safeMemories,
      // Local File/Blob URLs cannot survive a page reload
      previewPhotos: [],
      previewVoiceNote: null,
      previewCustomMusic: null,
      previewVideo: null,
    };

    const hasContent = Boolean(
      merged.recipientName.trim() ||
        merged.senderName.trim() ||
        merged.dedication.trim() ||
        merged.letter.trim() ||
        merged.memories.length > 0 ||
        merged.youtubeTrack
    );
    return { draft: merged, restored: hasContent };
  } catch {
    return { draft: base, restored: false };
  }
}

function persistDraft(draft: GiftCustomizationState): void {
  if (typeof window === 'undefined') return;
  try {
    const serializable = {
      bouquetId: draft.bouquetId,
      tier: draft.tier,
      openingStyle: draft.openingStyle,
      colorHarmony: draft.colorHarmony,
      wrappingStyle: draft.wrappingStyle,
      ribbonStyle: draft.ribbonStyle,
      backgroundTheme: draft.backgroundTheme,
      visualEffect: draft.visualEffect,
      musicPreset: draft.musicPreset,
      youtubeTrack: draft.youtubeTrack,
      musicWaitForPlay: draft.musicWaitForPlay,
      songDedication: draft.songDedication,
      recipientName: draft.recipientName,
      senderName: draft.senderName,
      dedication: draft.dedication,
      letterTitle: draft.letterTitle,
      letterDate: draft.letterDate,
      letter: draft.letter,
      letterSignature: draft.letterSignature,
      letterFont: draft.letterFont,
      letterPaper: draft.letterPaper,
      closingMessage: draft.closingMessage,
      memories: draft.memories,
      scheduledFor: draft.scheduledFor,
      scheduledTimezone: draft.scheduledTimezone,
      expiresInDays: draft.expiresInDays,
    };
    window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(serializable));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

interface GiftDraftContextValue {
  draft: GiftCustomizationState;
  draftSavedAt: number | null;
  draftRestored: boolean;
  updateDraft: (patch: Partial<GiftCustomizationState>) => void;
  selectBouquetTemplate: (bouquetId: BouquetId, tier?: TierId) => void;
  addPhoto: (item: ValidatedMediaItem) => void;
  removePhoto: (id: string) => void;
  addMemory: (entry: Omit<MemoryEntry, 'id'>) => void;
  removeMemory: (id: string) => void;
  setVoiceNote: (item: ValidatedMediaItem | null) => void;
  setCustomMusic: (item: ValidatedMediaItem | null) => void;
  setYouTubeTrack: (track: YouTubeTrack | null) => void;
  setVideo: (item: ValidatedMediaItem | null) => void;
  resetDraft: () => void;
}

const GiftDraftContext = createContext<GiftDraftContextValue | undefined>(undefined);

export function GiftDraftProvider({ children }: { children: React.ReactNode }) {
  const [initial] = useState(() => loadSavedDraft());
  const [draft, setDraft] = useState<GiftCustomizationState>(initial.draft);
  const [draftRestored, setDraftRestored] = useState(initial.restored);
  const [draftSavedAt, setDraftSavedAt] = useState<number | null>(null);

  useEffect(() => {
    persistDraft(draft);
    setDraftSavedAt(Date.now());
  }, [draft]);

  const updateDraft = (patch: Partial<GiftCustomizationState>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  };

  const selectBouquetTemplate = (bouquetId: BouquetId, tier?: TierId) => {
    const bouquet = getBouquetById(bouquetId);
    setDraft((prev) => ({
      ...prev,
      bouquetId: bouquet.id,
      tier: tier ?? prev.tier,
      colorHarmony: bouquet.defaultColorHarmony,
      wrappingStyle: bouquet.defaultWrapping,
      ribbonStyle: bouquet.defaultRibbon,
      backgroundTheme: bouquet.defaultBackground,
      openingStyle: bouquet.defaultOpening,
    }));
  };

  const addPhoto = (item: ValidatedMediaItem) => {
    setDraft((prev) => ({
      ...prev,
      previewPhotos: [...prev.previewPhotos, item],
    }));
  };

  const removePhoto = (id: string) => {
    setDraft((prev) => {
      const target = prev.previewPhotos.find((p) => p.id === id);
      revokeMediaPreview(target);
      return {
        ...prev,
        previewPhotos: prev.previewPhotos.filter((p) => p.id !== id),
      };
    });
  };

  const addMemory = (entry: Omit<MemoryEntry, 'id'>) => {
    setDraft((prev) => {
      if (prev.memories.length >= 6) return prev;
      const id = `mem-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      return {
        ...prev,
        memories: [
          ...prev.memories,
          {
            id,
            date: entry.date.trim().slice(0, 40),
            title: entry.title.trim().slice(0, 80),
            note: entry.note.trim().slice(0, 260),
          },
        ],
      };
    });
  };

  const removeMemory = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      memories: prev.memories.filter((m) => m.id !== id),
    }));
  };

  const setVoiceNote = (item: ValidatedMediaItem | null) => {
    setDraft((prev) => {
      revokeMediaPreview(prev.previewVoiceNote);
      return { ...prev, previewVoiceNote: item };
    });
  };

  const setCustomMusic = (item: ValidatedMediaItem | null) => {
    setDraft((prev) => {
      revokeMediaPreview(prev.previewCustomMusic);
      return { ...prev, previewCustomMusic: item };
    });
  };

  const setYouTubeTrack = (track: YouTubeTrack | null) => {
    setDraft((prev) => ({
      ...prev,
      youtubeTrack: track,
      musicPreset: track ? 'none' : prev.musicPreset,
    }));
  };

  const setVideo = (item: ValidatedMediaItem | null) => {
    setDraft((prev) => {
      revokeMediaPreview(prev.previewVideo);
      return { ...prev, previewVideo: item };
    });
  };

  const resetDraft = () => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    }
    setDraftRestored(false);
    setDraft((prev) => {
      prev.previewPhotos.forEach(revokeMediaPreview);
      revokeMediaPreview(prev.previewVoiceNote);
      revokeMediaPreview(prev.previewCustomMusic);
      revokeMediaPreview(prev.previewVideo);
      return createInitialDraft();
    });
  };

  return (
    <GiftDraftContext.Provider
      value={{
        draft,
        draftSavedAt,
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
        resetDraft,
      }}
    >
      {children}
    </GiftDraftContext.Provider>
  );
}

export function useGiftDraft(): GiftDraftContextValue {
  const ctx = useContext(GiftDraftContext);
  if (!ctx) throw new Error('useGiftDraft must be used inside GiftDraftProvider');
  return ctx;
}
