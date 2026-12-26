import React from 'react';

interface State {
  hasError: boolean;
}

const FALLBACK_COPY = {
  es: {
    title: 'Algo interrumpió esta vista',
    body: 'Por favor, recarga la página para continuar con normalidad.',
    button: 'Recargar página',
  },
  de: {
    title: 'Diese Ansicht wurde unterbrochen',
    body: 'Bitte lade die Seite neu, um sicher fortzufahren.',
    button: 'Seite neu laden',
  },
  en: {
    title: 'Something interrupted this view',
    body: 'Please reload the page to continue safely.',
    button: 'Reload page',
  },
};

function detectLocale(): 'es' | 'de' | 'en' {
  if (typeof window !== 'undefined') {
    const saved = window.localStorage.getItem('eterna_locale');
    if (saved === 'es' || saved === 'de' || saved === 'en') return saved;
  }
  const lang = typeof navigator !== 'undefined' ? navigator.language.toLowerCase() : 'en';
  if (lang.startsWith('es')) return 'es';
  if (lang.startsWith('de')) return 'de';
  return 'en';
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('ETERNA boundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      const copy = FALLBACK_COPY[detectLocale()];
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#0A0608] px-6 text-center text-[#F5EFE8]">
          <p className="font-serif text-3xl tracking-[0.2em] text-[#D4AF7A]">ETERNA</p>
          <h1 className="mt-4 font-serif text-3xl font-normal">{copy.title}</h1>
          <p className="mt-2 max-w-md text-sm text-[#C4B3A8]">{copy.body}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 min-h-[44px] bg-[#D4AF7A] px-6 py-2.5 text-xs font-medium text-[#0A0608]"
          >
            {copy.button}
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
