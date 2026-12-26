import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { GiftOpeningTheater } from '../components/experience/GiftOpeningTheater';
import { useLocale } from '../context/LocaleContext';
import { fetchGiftForRecipient, RecipientGiftLoadResult } from '../services/giftService';

export function RecipientGiftPage() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const { t, locale } = useLocale();
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<RecipientGiftLoadResult | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchGiftForRecipient(token || '')
      .then((res) => {
        if (active) setResult(res);
      })
      .catch(() => {
        if (active) setResult({ state: 'not_found' });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0A0608] px-6 text-center text-[#F5EFE8]">
        <p className="font-serif text-2xl tracking-[0.2em] text-[#D4AF7A]">ETERNA</p>
        <p className="mt-4 text-sm text-[#C4B3A8]">{t.recipient.loading}</p>
      </div>
    );
  }

  if (!result || result.state === 'not_found') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0A0608] px-6 text-center text-[#F5EFE8]">
        <p className="font-serif text-2xl tracking-[0.2em] text-[#D4AF7A]">ETERNA</p>
        <h1 className="mt-6 font-serif text-4xl font-normal">{t.recipient.notFoundTitle}</h1>
        <p className="mt-3 max-w-md text-sm text-[#C4B3A8]">{t.recipient.notFoundBody}</p>
        <Link to="/" className="mt-8 border-b border-[#D4AF7A] pb-1 text-xs text-[#D4AF7A]">
          {t.recipient.backHome}
        </Link>
      </div>
    );
  }

  if (result.state === 'revoked') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0A0608] px-6 text-center text-[#F5EFE8]">
        <p className="font-serif text-2xl tracking-[0.2em] text-[#D4AF7A]">ETERNA</p>
        <h1 className="mt-6 font-serif text-4xl font-normal">{t.recipient.revokedTitle}</h1>
        <p className="mt-3 max-w-md text-sm text-[#C4B3A8]">{t.recipient.revokedBody}</p>
        <Link to="/" className="mt-8 border-b border-[#D4AF7A] pb-1 text-xs text-[#D4AF7A]">
          {t.recipient.backHome}
        </Link>
      </div>
    );
  }

  if (result.state === 'expired') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0A0608] px-6 text-center text-[#F5EFE8]">
        <p className="font-serif text-2xl tracking-[0.2em] text-[#D4AF7A]">ETERNA</p>
        <h1 className="mt-6 font-serif text-4xl font-normal">{t.recipient.expiredTitle}</h1>
        <p className="mt-3 max-w-md text-sm text-[#C4B3A8]">{t.recipient.expiredBody}</p>
        <Link to="/" className="mt-8 border-b border-[#D4AF7A] pb-1 text-xs text-[#D4AF7A]">
          {t.recipient.backHome}
        </Link>
      </div>
    );
  }

  if (result.state === 'scheduled') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0A0608] px-6 text-center text-[#F5EFE8]">
        <p className="font-serif text-2xl tracking-[0.2em] text-[#D4AF7A]">ETERNA</p>
        <h1 className="mt-6 font-serif text-4xl font-normal">{t.recipient.scheduledTitle}</h1>
        <p className="mt-3 max-w-md text-sm text-[#C4B3A8]">{t.recipient.scheduledBody}</p>
        <div className="mt-8 border border-[#D4AF7A]/35 bg-[#140B0F] px-8 py-5">
          <p className="text-xs text-[#C4B3A8]">{t.recipient.unlocksOn}</p>
          <p className="mt-1 font-serif text-2xl tabular-nums text-[#D4AF7A]">
            {result.unlocksAt.toLocaleString(locale)}
          </p>
        </div>
        <Link to="/" className="mt-8 border-b border-[#F5EFE8]/30 pb-1 text-xs text-[#C4B3A8] hover:text-[#F5EFE8]">
          {t.recipient.backHome}
        </Link>
      </div>
    );
  }

  const { gift, payload } = result;

  const youtubeTrack =
    payload.youtubeVideoId && /^[a-zA-Z0-9_-]{11}$/.test(payload.youtubeVideoId)
      ? {
          videoId: payload.youtubeVideoId,
          title: payload.youtubeTitle || 'Selected YouTube Track',
          channelTitle: payload.youtubeChannel || 'YouTube',
          thumbnailUrl: payload.youtubeThumbnail || '',
          duration: payload.youtubeDuration || null,
        }
      : null;

  return (
    <GiftOpeningTheater
      bouquetId={gift.bouquetId}
      openingStyle={gift.openingStyle}
      colorHarmony={gift.colorHarmony}
      wrappingStyle={gift.wrappingStyle}
      ribbonStyle={gift.ribbonStyle}
      backgroundTheme={gift.backgroundTheme}
      visualEffect={gift.visualEffect}
      customBouquet={payload.customBouquet ?? null}
      musicPreset={payload.musicPreset}
      youtubeTrack={youtubeTrack}
      musicWaitForPlay={Boolean(payload.musicWaitForPlay)}
      songDedication={payload.songDedication}
      recipientName={gift.recipientName}
      senderName={gift.senderName}
      dedication={payload.dedication}
      letterTitle={payload.letterTitle}
      letterDate={payload.letterDate}
      letter={payload.letter}
      letterSignature={payload.letterSignature}
      letterFont={payload.letterFont}
      letterPaper={payload.letterPaper}
      closingMessage={payload.closingMessage}
      memories={payload.memories}
      mediaNotice={payload.mediaNotice}
      giftToken={gift.token}
      onFooterAction={() => navigate('/customize')}
      footerActionLabel={t.recipient.createOwn}
    />
  );
}
