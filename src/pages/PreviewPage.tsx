import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { GiftOpeningTheater } from '../components/experience/GiftOpeningTheater';
import { useGiftDraft } from '../context/GiftDraftContext';
import { useLocale } from '../context/LocaleContext';
import { OpeningStyleId } from '../types/eterna';

const OPENING_OPTIONS: OpeningStyleId[] = [
  'cinematic',
  'love-letter',
  'magical-garden',
  'personal-surprise',
];

export function PreviewPage() {
  const { draft, updateDraft } = useGiftDraft();
  const { t } = useLocale();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isExample = searchParams.get('example') === '1';

  useEffect(() => {
    const o = searchParams.get('opening');
    if (o && OPENING_OPTIONS.includes(o as OpeningStyleId)) {
      updateDraft({ openingStyle: o as OpeningStyleId });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const displayRecipient = draft.recipientName.trim() || t.preview.defaultRecipient;
  const displaySender = draft.senderName.trim() || t.preview.defaultSender;
  const displayDedication = draft.dedication.trim() || t.preview.defaultDedication;

  return (
    <div className="bg-[#0A0608]">
      {/* Compact Preview Control Bar */}
      <div className="border-b border-[#F5EFE8]/10 bg-[#140B0F] px-4 py-4 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => navigate('/customize')}
              className="inline-flex min-h-[44px] items-center gap-2 text-xs text-[#C4B3A8] hover:text-[#F5EFE8] whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{t.preview.editButton}</span>
            </button>
            <span aria-hidden="true" className="hidden text-[#F5EFE8]/20 sm:inline">
              |
            </span>
            <span className="font-serif text-sm tracking-[0.14em] text-[#D4AF7A] uppercase whitespace-nowrap">
              {isExample ? t.preview.exampleBadge : t.preview.title}
            </span>
            <span aria-hidden="true" className="hidden text-[#F5EFE8]/20 sm:inline">
              |
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {OPENING_OPTIONS.map((styleId) => (
                <button
                  key={styleId}
                  type="button"
                  onClick={() => updateDraft({ openingStyle: styleId })}
                  className={`min-h-[38px] px-3 py-1.5 text-xs transition-colors whitespace-nowrap ${
                    draft.openingStyle === styleId
                      ? 'bg-[#D4AF7A] text-[#0A0608] font-medium'
                      : 'border border-[#F5EFE8]/15 text-[#C4B3A8] hover:text-[#F5EFE8]'
                  }`}
                >
                  {t.openings[styleId].name}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate(isExample ? '/customize' : '/checkout')}
            className="inline-flex min-h-[44px] items-center gap-2 bg-[#D4AF7A] px-5 py-2 text-xs font-medium text-[#0A0608] hover:bg-[#E2C292] whitespace-nowrap"
          >
            <span>{isExample ? t.home.secondaryCta : t.preview.proceedCheckout}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <GiftOpeningTheater
        bouquetId={draft.bouquetId}
        openingStyle={draft.openingStyle}
        colorHarmony={draft.colorHarmony}
        wrappingStyle={draft.wrappingStyle}
        ribbonStyle={draft.ribbonStyle}
        backgroundTheme={draft.backgroundTheme}
        visualEffect={draft.visualEffect}
        musicPreset={draft.musicPreset}
        youtubeTrack={draft.youtubeTrack}
        musicWaitForPlay={draft.musicWaitForPlay}
        songDedication={draft.songDedication}
        recipientName={displayRecipient}
        senderName={displaySender}
        dedication={displayDedication}
        letterTitle={draft.letterTitle}
        letterDate={draft.letterDate}
        letter={draft.letter || (isExample ? t.preview.exampleLetter : '')}
        letterSignature={draft.letterSignature}
        letterFont={draft.letterFont}
        letterPaper={draft.letterPaper}
        closingMessage={draft.closingMessage}
        memories={draft.memories}
        previewPhotos={draft.previewPhotos}
        previewVoiceNote={draft.previewVoiceNote}
        previewCustomMusic={draft.previewCustomMusic}
        previewVideo={draft.previewVideo}
        onFooterAction={() => navigate(isExample ? '/customize' : '/checkout')}
        footerActionLabel={isExample ? t.home.secondaryCta : t.preview.proceedCheckout}
      />
    </div>
  );
}
