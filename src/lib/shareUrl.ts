const DEV_HOST_PREFIX = 'ais-dev-';
const SHARED_HOST_PREFIX = 'ais-pre-';

/**
 * Resolves the public-facing origin for shareable gift links.
 * Uses VITE_PUBLIC_APP_URL when configured; otherwise converts
 * preview dev hosts (ais-dev-) to their public counterpart (ais-pre-).
 */
export function getPublicOrigin(): string {
  const configured = import.meta.env.VITE_PUBLIC_APP_URL as string | undefined;
  if (configured && configured.trim().length > 0) {
    return configured.trim().replace(/\/+$/, '');
  }

  if (typeof window === 'undefined') {
    return '';
  }

  const origin = window.location.origin;
  if (origin.includes(`://${DEV_HOST_PREFIX}`)) {
    return origin.replace(`://${DEV_HOST_PREFIX}`, `://${SHARED_HOST_PREFIX}`);
  }
  return origin;
}

export function getPublicGiftUrl(token: string): string {
  const origin = getPublicOrigin();
  const safeToken = encodeURIComponent(token.trim());
  return `${origin}/gift/${safeToken}`;
}
