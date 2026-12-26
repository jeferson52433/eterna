import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LetterFontId, LetterPaperId } from '../../types/eterna';

interface RomanticLetterCardProps {
  title?: string;
  date?: string;
  body: string;
  signature?: string;
  senderName?: string;
  recipientName?: string;
  font: LetterFontId;
  paper: LetterPaperId;
  startSealed?: boolean;
  openLabel?: string;
  sealCaption?: string;
  compact?: boolean;
}

const PAPER_STYLES: Record<
  LetterPaperId,
  { container: string; rule: string; muted: string; bodyText: string; envelopeBg: string }
> = {
  'warm-ivory': {
    container: 'bg-[#F5EFE6] text-[#2A1C1E] border-[#DFD2C0]',
    rule: 'bg-[#B8935F]/45',
    muted: 'text-[#735C56]',
    bodyText: 'text-[#2D1F21]',
    envelopeBg: 'bg-[#E9DFD2] border-[#CBBBA6] text-[#2A1C1E]',
  },
  'blush-parchment': {
    container: 'bg-[#F5E7EA] text-[#351B22] border-[#DFC2C9]',
    rule: 'bg-[#A66577]/45',
    muted: 'text-[#7D525E]',
    bodyText: 'text-[#3A1E26]',
    envelopeBg: 'bg-[#EAD5DA] border-[#CFAAB4] text-[#351B22]',
  },
  'midnight-burgundy': {
    container: 'bg-[#210C14] text-[#F5EFE8] border-[#D4AF7A]/30',
    rule: 'bg-[#D4AF7A]/45',
    muted: 'text-[#C4B3A8]',
    bodyText: 'text-[#EFE6DC]',
    envelopeBg: 'bg-[#2B0E18] border-[#D4AF7A]/40 text-[#F5EFE8]',
  },
  'champagne-linen': {
    container: 'bg-[#ECE1CE] text-[#2D2116] border-[#C9B390]',
    rule: 'bg-[#8F6E3E]/45',
    muted: 'text-[#6D563B]',
    bodyText: 'text-[#312418]',
    envelopeBg: 'bg-[#E0D2B8] border-[#BFA57D] text-[#2D2116]',
  },
};

const FONT_CLASSES: Record<LetterFontId, string> = {
  'editorial-serif': 'font-serif text-lg sm:text-xl leading-[1.72]',
  'classic-literary': 'font-literary text-base sm:text-[17px] leading-[1.82]',
  'minimal-sans': 'font-sans text-[15px] leading-[1.8]',
  'handwritten-script': 'font-signature text-2xl sm:text-3xl leading-[1.5]',
};

export function RomanticLetterCard({
  title,
  date,
  body,
  signature,
  senderName,
  recipientName,
  font,
  paper,
  startSealed = false,
  openLabel = 'Break the Wax Seal',
  sealCaption = 'A private letter for',
  compact = false,
}: RomanticLetterCardProps) {
  const [opened, setOpened] = useState(!startSealed);
  const style = PAPER_STYLES[paper] ?? PAPER_STYLES['warm-ivory'];
  const fontClass = FONT_CLASSES[font] ?? FONT_CLASSES['editorial-serif'];

  return (
    <div className="w-full">
      <AnimatePresence mode="wait">
        {!opened ? (
          <motion.div
            key="sealed-envelope"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto max-w-lg text-center"
          >
            <div className={`relative overflow-hidden border px-8 py-14 shadow-2xl ${style.envelopeBg}`}>
              {/* Subtle envelope flap fold lines */}
              <svg
                aria-hidden="true"
                viewBox="0 0 400 140"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-x-0 top-0 h-28 w-full opacity-25"
              >
                <path d="M0,0 L200,115 L400,0" fill="none" stroke="currentColor" strokeWidth="1" />
              </svg>

              <p className={`text-xs tracking-wide ${style.muted}`}>{sealCaption}</p>
              <h3 className="mt-2 font-serif text-4xl font-normal italic">
                {recipientName || 'You'}
              </h3>

              {/* Champagne-burgundy embossed wax seal button */}
              <button
                type="button"
                onClick={() => setOpened(true)}
                className="mx-auto mt-8 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#D4AF7A]/70 bg-[#6B1528] font-serif text-xl text-[#EED9B7] shadow-lg transition-transform duration-200 hover:scale-105"
                aria-label={openLabel}
              >
                E
              </button>
              <button
                type="button"
                onClick={() => setOpened(true)}
                className="mt-4 inline-block border-b border-current/45 pb-0.5 text-xs opacity-90 hover:opacity-100"
              >
                {openLabel}
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.article
            key="open-letter"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className={`mx-auto w-full border shadow-2xl ${style.container} ${
              compact ? 'p-6 sm:p-8' : 'max-w-2xl px-7 py-10 sm:px-14 sm:py-14'
            }`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              {title ? (
                <h3 className="font-serif text-2xl font-normal italic sm:text-3xl">
                  {title}
                </h3>
              ) : (
                <span />
              )}
              {date && (
                <span className={`text-xs tabular-nums ${style.muted}`}>{date}</span>
              )}
            </div>

            <div className={`my-5 h-px w-14 ${style.rule}`} />

            <p className={`whitespace-pre-line ${fontClass} ${style.bodyText}`}>
              {body || 'Write something unforgettable...'}
            </p>

            {(signature || senderName) && (
              <div className="mt-10 flex flex-col items-end">
                <p className="font-signature text-4xl leading-none sm:text-5xl">
                  {signature || senderName}
                </p>
                {signature && senderName && signature.trim() !== senderName.trim() && (
                  <p className={`mt-1 text-xs ${style.muted}`}>{senderName}</p>
                )}
              </div>
            )}
          </motion.article>
        )}
      </AnimatePresence>
    </div>
  );
}
