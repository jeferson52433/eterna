import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Copy,
  Eraser,
  ExternalLink,
  Flower2,
  Loader2,
  Lock,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Bouquet3DViewer } from '../components/bouquet/three/Bouquet3DViewer';
import {
  AMBIENT_GLOW_SWATCHES,
  FLOWER_COLOR_SWATCHES,
  MAX_CUSTOM_FLOWERS,
  createNewFlowerForSlot,
  createStarterFromBouquet,
  sanitizeCustomBouquet,
} from '../components/bouquet/three/customBouquetDefaults';
import { useAuth } from '../context/AuthContext';
import { useLocale } from '../context/LocaleContext';
import { getPublicGiftUrl } from '../lib/shareUrl';
import { fetchGiftForOwner, saveCustomBouquet } from '../services/giftService';
import {
  CustomBouquetDesign,
  CustomFlowerKind,
  CustomFlowerSpec,
  GiftRecord,
} from '../types/eterna';

type StudioTab = 'flowers' | 'atmosphere';

export function BouquetStudioPage() {
  const { token } = useParams<{ token: string }>();
  const [searchParams] = useSearchParams();
  const isJustPaid = searchParams.get('new') === '1';
  const navigate = useNavigate();
  const { user, authReady } = useAuth();
  const { t } = useLocale();

  const [loading, setLoading] = useState(true);
  const [gift, setGift] = useState<GiftRecord | null>(null);
  const [design, setDesign] = useState<CustomBouquetDesign | null>(null);
  const [selectedFlowerId, setSelectedFlowerId] = useState<string | null>(null);
  const [tab, setTab] = useState<StudioTab>('flowers');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const shareUrl = token ? getPublicGiftUrl(token) : '';

  const loadGift = useCallback(async () => {
    if (!token || !user) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetchGiftForOwner(token, user.uid);
      if (!res) {
        setGift(null);
        setDesign(null);
        return;
      }
      setGift(res.gift);
      const initial = res.payload.customBouquet
        ? sanitizeCustomBouquet(res.payload.customBouquet)
        : createStarterFromBouquet(res.gift.bouquetId, res.gift.colorHarmony);
      setDesign(initial);
      setSelectedFlowerId(initial.flowers[0]?.id ?? null);
      setDirty(false);
    } catch {
      setError(t.studio.errorLoad);
    } finally {
      setLoading(false);
    }
  }, [token, user, t.studio.errorLoad]);

  useEffect(() => {
    if (authReady && user) {
      loadGift();
    } else if (authReady) {
      setLoading(false);
    }
  }, [authReady, user, loadGift]);

  const selectedFlower = useMemo(
    () => design?.flowers.find((f) => f.id === selectedFlowerId) ?? null,
    [design, selectedFlowerId]
  );

  const updateDesign = (updater: (prev: CustomBouquetDesign) => CustomBouquetDesign) => {
    setDesign((prev) => {
      if (!prev) return prev;
      return updater(prev);
    });
    setDirty(true);
    setSavedNotice(false);
  };

  const updateSelectedFlower = (patch: Partial<CustomFlowerSpec>) => {
    if (!selectedFlowerId) return;
    updateDesign((prev) => ({
      ...prev,
      flowers: prev.flowers.map((f) => (f.id === selectedFlowerId ? { ...f, ...patch } : f)),
    }));
  };

  const handleAddFlower = (kind: CustomFlowerKind) => {
    if (!design || design.flowers.length >= MAX_CUSTOM_FLOWERS) return;
    const next = createNewFlowerForSlot(kind, design.flowers.length);
    updateDesign((prev) => ({ ...prev, flowers: [...prev.flowers, next] }));
    setSelectedFlowerId(next.id);
    setTab('flowers');
  };

  const handleDuplicateFlower = (flower: CustomFlowerSpec) => {
    if (!design || design.flowers.length >= MAX_CUSTOM_FLOWERS) return;
    const dup: CustomFlowerSpec = {
      ...flower,
      id: `f${Date.now().toString(36)}d`,
      cx: Math.max(-160, Math.min(160, flower.cx + (flower.cx >= 0 ? -36 : 36))),
      cy: Math.max(-130, Math.min(90, flower.cy + 18)),
      cz: Math.max(-100, Math.min(120, flower.cz + 14)),
    };
    updateDesign((prev) => ({ ...prev, flowers: [...prev.flowers, dup] }));
    setSelectedFlowerId(dup.id);
  };

  const handleRemoveFlower = (id: string) => {
    if (!design) return;
    const remaining = design.flowers.filter((f) => f.id !== id);
    updateDesign((prev) => ({ ...prev, flowers: remaining }));
    if (selectedFlowerId === id) {
      setSelectedFlowerId(remaining[0]?.id ?? null);
    }
  };

  const handleStartBlank = () => {
    updateDesign((prev) => ({ ...prev, flowers: [], leafCount: 0 }));
    setSelectedFlowerId(null);
    setTab('flowers');
  };

  const handleResetToStarter = () => {
    if (!gift) return;
    const starter = createStarterFromBouquet(gift.bouquetId, gift.colorHarmony);
    setDesign(starter);
    setSelectedFlowerId(starter.flowers[0]?.id ?? null);
    setDirty(true);
    setSavedNotice(false);
  };

  const handleSave = async () => {
    if (!token || !design) return;
    if (!user?.emailVerified) {
      setError(t.auth.verifyEmailNotice);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const saved = await saveCustomBouquet(token, design);
      if (saved) setDesign(saved);
      setDirty(false);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 3500);
    } catch {
      setError(t.studio.errorSave);
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  if (!authReady || loading) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-5xl items-center justify-center gap-2 px-5 py-20 text-sm text-[#C4B3A8]">
        <Loader2 className="h-4 w-4 animate-spin text-[#D4AF7A]" />
        <span>{t.dashboard.loading}</span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-5 py-24 text-center">
        <Lock className="mx-auto h-5 w-5 text-[#D4AF7A]" />
        <h1 className="mt-4 font-serif text-4xl font-normal text-[#F5EFE8]">{t.studio.title}</h1>
        <p className="mt-3 text-sm text-[#C4B3A8]">{t.studio.signInRequired}</p>
        <button
          type="button"
          onClick={() => navigate(`/auth?next=${encodeURIComponent(`/studio/${token || ''}`)}`)}
          className="mt-8 min-h-[46px] bg-[#D4AF7A] px-8 py-3 text-xs font-medium text-[#0A0608]"
        >
          {t.nav.signIn}
        </button>
      </div>
    );
  }

  if (!gift || !design) {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center">
        <h1 className="font-serif text-4xl font-normal text-[#F5EFE8]">{t.studio.notFoundTitle}</h1>
        <p className="mt-3 text-sm text-[#C4B3A8]">{error || t.studio.notFoundBody}</p>
        <Link
          to="/dashboard"
          className="mt-8 inline-flex min-h-[44px] items-center gap-2 border border-[#F5EFE8]/25 px-6 py-2.5 text-xs text-[#F5EFE8] hover:border-[#D4AF7A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t.studio.backToDashboard}</span>
        </Link>
      </div>
    );
  }

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(`ETERNA — ${t.brand.tagline}`);
  const kindLabel = (k: CustomFlowerKind) =>
    k === 'rose' ? t.studio.kindRose : k === 'orchid' ? t.studio.kindOrchid : t.studio.kindLily;

  return (
    <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12">
      {/* Top Celebration Banner when opened right after payment */}
      {isJustPaid && (
        <div className="mb-8 border border-[#D4AF7A]/35 bg-[#160D12] p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div className="flex items-start gap-3.5">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#D4AF7A] text-[#D4AF7A]">
                <Check className="h-4 w-4" />
              </div>
              <div>
                <p className="font-serif text-2xl font-normal text-[#F5EFE8]">
                  {t.studio.paidBannerTitle}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#C4B3A8]">
                  {t.studio.paidBannerBody}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[40px] items-center gap-2 border border-[#D4AF7A]/60 px-4 text-xs text-[#D4AF7A] transition-colors hover:bg-[#D4AF7A] hover:text-[#0A0608] whitespace-nowrap"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? t.checkout.copied : t.checkout.copyLink}</span>
              </button>
              <a
                href={`https://wa.me/?text=${encodedText}%20${encodedUrl}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[40px] items-center border border-[#F5EFE8]/20 px-3.5 text-xs text-[#E8DFD3] hover:border-[#D4AF7A]"
              >
                WhatsApp
              </a>
              <a
                href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[40px] items-center border border-[#F5EFE8]/20 px-3.5 text-xs text-[#E8DFD3] hover:border-[#D4AF7A]"
              >
                Telegram
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#F5EFE8]/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <Link
            to="/dashboard"
            className="mb-3 inline-flex items-center gap-1.5 text-xs text-[#C4B3A8] hover:text-[#F5EFE8]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t.studio.backToDashboard}</span>
          </Link>
          <h1 className="font-serif text-3xl font-normal text-[#F5EFE8] sm:text-4xl">
            {t.studio.title}
          </h1>
          <p className="mt-1.5 text-sm text-[#C4B3A8]">
            {t.recipient.forLabel}{' '}
            <span className="text-[#F5EFE8]">{gift.recipientName}</span> ·{' '}
            {t.studio.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to={`/gift/${gift.token}`}
            className="inline-flex min-h-[44px] items-center gap-2 border border-[#F5EFE8]/25 px-4 text-xs text-[#F5EFE8] transition-colors hover:border-[#D4AF7A] whitespace-nowrap"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>{t.studio.previewGift}</span>
          </Link>
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex min-h-[44px] items-center gap-2 bg-[#D4AF7A] px-5 text-xs font-medium text-[#0A0608] transition-colors hover:bg-[#E2C292] disabled:opacity-60 whitespace-nowrap"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : savedNotice ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            <span>
              {saving
                ? t.studio.saving
                : savedNotice
                  ? t.studio.saved
                  : t.studio.saveButton}
            </span>
          </button>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mb-6 border border-[#9E2A3B] bg-[#2B0D18] p-3.5 text-xs text-[#F5EFE8]"
        >
          {error}
        </p>
      )}

      {/* Main Studio Grid */}
      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Left: Live 3D Particle Bouquet Canvas */}
        <div className="lg:sticky lg:top-24 lg:col-span-6">
          <Bouquet3DViewer
            bouquetId={gift.bouquetId}
            colorHarmony={gift.colorHarmony}
            wrappingStyle={gift.wrappingStyle}
            ribbonStyle={gift.ribbonStyle}
            backgroundTheme={gift.backgroundTheme}
            visualEffect={gift.visualEffect}
            customBouquet={design}
            studioMode
            showPhotoToggle={false}
            emptyHint={t.studio.emptyCanvasHint}
            caption={`${t.studio.canvasLabel} · ${design.flowers.length}/${MAX_CUSTOM_FLOWERS}`}
            hintLabel={t.recipient.viewerHint}
            className="aspect-[4/5] w-full sm:aspect-square lg:aspect-[4/5]"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#C4B3A8]">
            <span>
              {dirty ? t.studio.unsavedChanges : savedNotice ? t.studio.savedToGift : t.studio.liveHint}
            </span>
            <span className="tabular-nums text-[#D4AF7A]">
              {design.flowers.length} / {MAX_CUSTOM_FLOWERS} {t.studio.flowersTab.toLowerCase()}
            </span>
          </div>
        </div>

        {/* Right: Builder Controls */}
        <div className="space-y-6 lg:col-span-6">
          {/* Tabs */}
          <div className="flex items-center gap-6 border-b border-[#F5EFE8]/12">
            <button
              type="button"
              onClick={() => setTab('flowers')}
              className={`inline-flex min-h-[42px] items-center gap-2 border-b-2 pb-2.5 text-xs transition-colors ${
                tab === 'flowers'
                  ? 'border-[#D4AF7A] text-[#F5EFE8]'
                  : 'border-transparent text-[#C4B3A8] hover:text-[#F5EFE8]'
              }`}
            >
              <Flower2 className="h-3.5 w-3.5" />
              <span>{t.studio.flowersTab}</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('atmosphere')}
              className={`inline-flex min-h-[42px] items-center gap-2 border-b-2 pb-2.5 text-xs transition-colors ${
                tab === 'atmosphere'
                  ? 'border-[#D4AF7A] text-[#F5EFE8]'
                  : 'border-transparent text-[#C4B3A8] hover:text-[#F5EFE8]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t.studio.atmosphereTab}</span>
            </button>
          </div>

          {tab === 'flowers' ? (
            <div className="space-y-6">
              {/* Quick Add & Scratch Controls */}
              <div className="space-y-3 border border-[#F5EFE8]/12 bg-[#120A0E] p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-[#C4B3A8]">{t.studio.addFlowerLabel}</p>
                  <div className="flex items-center gap-3 text-[11px]">
                    <button
                      type="button"
                      onClick={handleStartBlank}
                      className="inline-flex items-center gap-1 text-[#C496A0] hover:text-[#F5EFE8]"
                    >
                      <Eraser className="h-3 w-3" />
                      <span>{t.studio.startBlank}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleResetToStarter}
                      className="inline-flex items-center gap-1 text-[#C4B3A8] hover:text-[#D4AF7A]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>{t.studio.restoreBase}</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {(['lily', 'rose', 'orchid'] as CustomFlowerKind[]).map((kind) => (
                    <button
                      key={kind}
                      type="button"
                      disabled={design.flowers.length >= MAX_CUSTOM_FLOWERS}
                      onClick={() => handleAddFlower(kind)}
                      className="inline-flex min-h-[42px] items-center justify-center gap-1.5 border border-[#D4AF7A]/45 bg-[#1B0F15] px-3 text-xs text-[#F5EFE8] transition-colors hover:border-[#D4AF7A] hover:bg-[#D4AF7A] hover:text-[#0A0608] disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{kindLabel(kind)}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Flower Slots List */}
              {design.flowers.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs text-[#C4B3A8]">{t.studio.yourFlowersLabel}</p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {design.flowers.map((f, idx) => {
                      const active = f.id === selectedFlowerId;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setSelectedFlowerId(f.id)}
                          className={`flex items-center gap-2.5 border px-3 py-2.5 text-left text-xs transition-colors ${
                            active
                              ? 'border-[#D4AF7A] bg-[#1E1017] text-[#F5EFE8]'
                              : 'border-[#F5EFE8]/12 bg-[#0F080C] text-[#C4B3A8] hover:border-[#F5EFE8]/30'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/25"
                            style={{
                              backgroundColor: `hsl(${f.hue}, ${f.sat}%, ${Math.max(30, Math.min(88, 62 + f.lightBase))}%)`,
                            }}
                          />
                          <span className="truncate">
                            {idx + 1}. {kindLabel(f.kind)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Selected Flower Editor */}
              {selectedFlower ? (
                <div className="space-y-5 border border-[#F5EFE8]/12 bg-[#120A0E] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F5EFE8]/10 pb-3.5">
                    <p className="font-serif text-xl text-[#F5EFE8]">
                      {kindLabel(selectedFlower.kind)}
                    </p>
                    <div className="flex items-center gap-3 text-xs">
                      <button
                        type="button"
                        disabled={design.flowers.length >= MAX_CUSTOM_FLOWERS}
                        onClick={() => handleDuplicateFlower(selectedFlower)}
                        className="text-[#D4AF7A] hover:text-[#F5EFE8] disabled:opacity-40"
                      >
                        {t.studio.duplicateFlower}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveFlower(selectedFlower.id)}
                        className="inline-flex items-center gap-1 text-[#C496A0] hover:text-[#F5EFE8]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{t.studio.removeFlower}</span>
                      </button>
                    </div>
                  </div>

                  {/* Species */}
                  <div>
                    <p className="mb-2 text-xs text-[#C4B3A8]">{t.studio.flowerShapeLabel}</p>
                    <div className="grid grid-cols-3 gap-2">
                      {(['lily', 'rose', 'orchid'] as CustomFlowerKind[]).map((kind) => (
                        <button
                          key={kind}
                          type="button"
                          onClick={() => updateSelectedFlower({ kind })}
                          className={`min-h-[38px] border text-xs transition-colors ${
                            selectedFlower.kind === kind
                              ? 'border-[#D4AF7A] bg-[#D4AF7A]/20 text-[#F5EFE8]'
                              : 'border-[#F5EFE8]/15 text-[#C4B3A8] hover:border-[#F5EFE8]/35'
                          }`}
                        >
                          {kindLabel(kind)}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Color Swatches */}
                  <div>
                    <p className="mb-2 text-xs text-[#C4B3A8]">{t.studio.colorPaletteLabel}</p>
                    <div className="flex flex-wrap gap-2.5">
                      {FLOWER_COLOR_SWATCHES.map((sw) => (
                        <button
                          key={sw.id}
                          type="button"
                          aria-label={sw.id}
                          onClick={() =>
                            updateSelectedFlower({
                              hue: sw.hue,
                              sat: sw.sat,
                              lightBase: sw.lightBase,
                            })
                          }
                          className={`h-8 w-8 rounded-full border-2 transition-transform hover:scale-110 ${
                            Math.abs(selectedFlower.hue - sw.hue) < 8 &&
                            Math.abs(selectedFlower.sat - sw.sat) < 10
                              ? 'border-[#F5EFE8]'
                              : 'border-transparent'
                          }`}
                          style={{ backgroundColor: sw.hex }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Sliders */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <SliderField
                      label={t.studio.hueLabel}
                      value={selectedFlower.hue}
                      min={0}
                      max={360}
                      step={1}
                      unit="°"
                      onChange={(hue) => updateSelectedFlower({ hue })}
                    />
                    <SliderField
                      label={t.studio.saturationLabel}
                      value={selectedFlower.sat}
                      min={0}
                      max={100}
                      step={1}
                      unit="%"
                      onChange={(sat) => updateSelectedFlower({ sat })}
                    />
                    <SliderField
                      label={t.studio.brightnessLabel}
                      value={selectedFlower.lightBase}
                      min={-20}
                      max={25}
                      step={1}
                      onChange={(lightBase) => updateSelectedFlower({ lightBase })}
                    />
                    <SliderField
                      label={t.studio.sizeLabel}
                      value={selectedFlower.size}
                      min={55}
                      max={150}
                      step={1}
                      onChange={(size) => updateSelectedFlower({ size })}
                    />
                    <SliderField
                      label={t.studio.petalsLabel}
                      value={selectedFlower.petals}
                      min={5}
                      max={12}
                      step={1}
                      onChange={(petals) => updateSelectedFlower({ petals })}
                    />
                    <SliderField
                      label={t.studio.tiltLabel}
                      value={selectedFlower.tilt}
                      min={-0.2}
                      max={1.0}
                      step={0.02}
                      onChange={(tilt) => updateSelectedFlower({ tilt })}
                    />
                    <SliderField
                      label={t.studio.posXLabel}
                      value={selectedFlower.cx}
                      min={-160}
                      max={160}
                      step={2}
                      onChange={(cx) => updateSelectedFlower({ cx })}
                    />
                    <SliderField
                      label={t.studio.posYLabel}
                      value={selectedFlower.cy}
                      min={-130}
                      max={90}
                      step={2}
                      onChange={(cy) => updateSelectedFlower({ cy })}
                    />
                    <SliderField
                      label={t.studio.posZLabel}
                      value={selectedFlower.cz}
                      min={-100}
                      max={120}
                      step={2}
                      onChange={(cz) => updateSelectedFlower({ cz })}
                    />
                    <SliderField
                      label={t.studio.turnLabel}
                      value={selectedFlower.turn}
                      min={-1.6}
                      max={1.6}
                      step={0.05}
                      onChange={(turn) => updateSelectedFlower({ turn })}
                    />
                  </div>
                </div>
              ) : (
                <div className="border border-[#F5EFE8]/12 bg-[#120A0E] p-8 text-center">
                  <p className="font-serif text-2xl text-[#F5EFE8]">{t.studio.emptyCanvasTitle}</p>
                  <p className="mt-2 text-xs text-[#C4B3A8]">{t.studio.emptyCanvasHint}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6 border border-[#F5EFE8]/12 bg-[#120A0E] p-5">
              {/* Foliage */}
              <div className="space-y-4">
                <p className="font-serif text-xl text-[#F5EFE8]">{t.studio.foliageHeading}</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <SliderField
                    label={t.studio.leafCountLabel}
                    value={design.leafCount}
                    min={0}
                    max={10}
                    step={1}
                    onChange={(leafCount) => updateDesign((prev) => ({ ...prev, leafCount }))}
                  />
                  <SliderField
                    label={t.studio.stemHueLabel}
                    value={design.stemHue}
                    min={60}
                    max={180}
                    step={1}
                    unit="°"
                    onChange={(stemHue) => updateDesign((prev) => ({ ...prev, stemHue }))}
                  />
                  <SliderField
                    label={t.studio.leafHueLabel}
                    value={design.leafHue}
                    min={60}
                    max={180}
                    step={1}
                    unit="°"
                    onChange={(leafHue) => updateDesign((prev) => ({ ...prev, leafHue }))}
                  />
                </div>
              </div>

              {/* Sky toggles */}
              <div className="space-y-3 border-t border-[#F5EFE8]/10 pt-5">
                <p className="font-serif text-xl text-[#F5EFE8]">{t.studio.skyHeading}</p>
                <div className="grid grid-cols-3 gap-2.5">
                  <ToggleButton
                    label={t.studio.moonToggle}
                    active={design.showMoon}
                    onClick={() => updateDesign((prev) => ({ ...prev, showMoon: !prev.showMoon }))}
                  />
                  <ToggleButton
                    label={t.studio.starsToggle}
                    active={design.showStars}
                    onClick={() => updateDesign((prev) => ({ ...prev, showStars: !prev.showStars }))}
                  />
                  <ToggleButton
                    label={t.studio.petalsToggle}
                    active={design.showPetals}
                    onClick={() => updateDesign((prev) => ({ ...prev, showPetals: !prev.showPetals }))}
                  />
                </div>
              </div>

              {/* Ambient glow & falling petal color */}
              <div className="space-y-3 border-t border-[#F5EFE8]/10 pt-5">
                <p className="text-xs text-[#C4B3A8]">{t.studio.glowColorLabel}</p>
                <div className="flex flex-wrap gap-3">
                  {AMBIENT_GLOW_SWATCHES.map((sw) => (
                    <button
                      key={sw.hex}
                      type="button"
                      aria-label={sw.hex}
                      onClick={() =>
                        updateDesign((prev) => ({
                          ...prev,
                          glowHex: sw.hex,
                          petalColor: sw.petal,
                        }))
                      }
                      className={`h-9 w-9 rounded-full border-2 transition-transform hover:scale-110 ${
                        design.glowHex.toLowerCase() === sw.hex.toLowerCase()
                          ? 'border-[#F5EFE8]'
                          : 'border-transparent'
                      }`}
                      style={{
                        background: `radial-gradient(circle, ${sw.petal} 0%, ${sw.hex} 100%)`,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SliderField({
  label,
  value,
  min,
  max,
  step,
  unit = '',
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (val: number) => void;
}) {
  return (
    <label className="block space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[#C4B3A8]">{label}</span>
        <span className="font-mono tabular-nums text-[#E8DFD3]">
          {step < 1 ? value.toFixed(2) : Math.round(value)}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 w-full cursor-pointer appearance-none bg-[#F5EFE8]/15 accent-[#D4AF7A]"
      />
    </label>
  );
}

function ToggleButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-[40px] border px-3 text-xs transition-colors ${
        active
          ? 'border-[#D4AF7A] bg-[#D4AF7A]/20 text-[#F5EFE8]'
          : 'border-[#F5EFE8]/15 text-[#C4B3A8] hover:border-[#F5EFE8]/35'
      }`}
    >
      {label}
    </button>
  );
}
