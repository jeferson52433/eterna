/**
 * Generates an unpredictable 256-bit URL-safe gift token (43 chars).
 * Uses Web Crypto CSPRNG so gift URLs cannot be guessed or enumerated.
 */
export function generateGiftToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Generates a compact URL-safe order identifier prefixed with ETR.
 */
export function generateOrderId(): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  const stamp = Date.now().toString(36).toUpperCase();
  return `ETR-${stamp}-${hex}`;
}

/**
 * Validates that a dynamic share token matches safe URL-safe token syntax.
 */
export function isValidGiftTokenFormat(token: string | undefined): token is string {
  if (!token) return false;
  return /^[a-zA-Z0-9_-]{32,128}$/.test(token);
}
