import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { HelpCircle, Mail, X, ArrowRight, ShieldCheck, FileText, Scale } from 'lucide-react';
import { useLocale } from '../../context/LocaleContext';

interface HelpContactModalProps {
  open: boolean;
  onClose: () => void;
}

export const HelpContactModal: React.FC<HelpContactModalProps> = ({ open, onClose }) => {
  const { t } = useLocale();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060305]/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="eterna-help-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-lg border border-[#D4AF7A]/25 bg-[#120A0E] p-6 sm:p-8 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label={t.help.close}
              className="absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center border border-[#F5EFE8]/15 text-[#F5EFE8]/70 transition-colors hover:border-[#D4AF7A]/60 hover:text-[#D4AF7A]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-6 flex items-center gap-3 pr-12">
              <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[#D4AF7A]/35 bg-[#D4AF7A]/10 text-[#D4AF7A]">
                <HelpCircle className="h-4 w-4" />
              </div>
              <div>
                <h2 id="eterna-help-title" className="font-serif text-2xl text-[#F5EFE8]">
                  {t.help.title}
                </h2>
                <p className="mt-1 text-sm text-[#B8A89A]">{t.help.subtitle}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="border border-[#D4AF7A]/20 bg-[#0A0608]/70 p-4">
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#D4AF7A]">
                  {t.help.emailLabel}
                </p>
                <a
                  href={`mailto:${t.help.emailAddress}`}
                  className="mt-2 inline-flex min-h-[44px] items-center gap-2 text-sm text-[#F5EFE8] transition-colors hover:text-[#D4AF7A]"
                >
                  <Mail className="h-4 w-4 text-[#D4AF7A]" />
                  <span>{t.help.emailAddress}</span>
                </a>
                <p className="mt-1 text-xs leading-relaxed text-[#B8A89A]">
                  {t.help.responseNote}
                </p>
              </div>

              <div className="border border-[#F5EFE8]/10 bg-[#0A0608]/40 p-4">
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#B8A89A]">
                  {t.help.quickLinksTitle}
                </p>
                <div className="mt-3 grid gap-2">
                  <Link
                    to="/#faq"
                    onClick={onClose}
                    className="flex min-h-[44px] items-center justify-between border border-[#F5EFE8]/10 px-3 text-sm text-[#F5EFE8]/85 transition-colors hover:border-[#D4AF7A]/40 hover:text-[#D4AF7A]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <HelpCircle className="h-4 w-4 text-[#D4AF7A]/80" />
                      {t.help.linkFaq}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to="/privacy"
                    onClick={onClose}
                    className="flex min-h-[44px] items-center justify-between border border-[#F5EFE8]/10 px-3 text-sm text-[#F5EFE8]/85 transition-colors hover:border-[#D4AF7A]/40 hover:text-[#D4AF7A]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-[#D4AF7A]/80" />
                      {t.footer.privacy}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to="/terms"
                    onClick={onClose}
                    className="flex min-h-[44px] items-center justify-between border border-[#F5EFE8]/10 px-3 text-sm text-[#F5EFE8]/85 transition-colors hover:border-[#D4AF7A]/40 hover:text-[#D4AF7A]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <FileText className="h-4 w-4 text-[#D4AF7A]/80" />
                      {t.footer.terms}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to="/refunds"
                    onClick={onClose}
                    className="flex min-h-[44px] items-center justify-between border border-[#F5EFE8]/10 px-3 text-sm text-[#F5EFE8]/85 transition-colors hover:border-[#D4AF7A]/40 hover:text-[#D4AF7A]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <FileText className="h-4 w-4 text-[#D4AF7A]/80" />
                      {t.footer.refunds}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to="/legal"
                    onClick={onClose}
                    className="flex min-h-[44px] items-center justify-between border border-[#F5EFE8]/10 px-3 text-sm text-[#F5EFE8]/85 transition-colors hover:border-[#D4AF7A]/40 hover:text-[#D4AF7A]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Scale className="h-4 w-4 text-[#D4AF7A]/80" />
                      {t.footer.legalNotice}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] border border-[#D4AF7A]/40 px-6 text-xs uppercase tracking-[0.2em] text-[#D4AF7A] transition-colors hover:bg-[#D4AF7A]/10"
              >
                {t.help.close}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
