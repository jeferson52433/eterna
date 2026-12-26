const YT_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

const ALLOWED_YT_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
  'youtu.be',
]);

/**
 * Extracts and strictly validates an 11-character YouTube videoId from:
 * - youtube.com/watch?v=...
 * - music.youtube.com/watch?v=...
 * - youtube.com/shorts/...
 * - youtube.com/embed/...
 * - youtu.be/...
 * Rejects any non-YouTube host, invalid scheme, or malformed ID.
 */
export function parseYouTubeVideoId(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  // Allow direct 11-char ID only if user pasted it cleanly, otherwise require valid URL
  const withScheme =
    /^https?:\/\//i.test(trimmed)
      ? trimmed
      : /^(www\.|m\.|music\.)?(youtube\.com|youtu\.be)\//i.test(trimmed)
        ? `https://${trimmed}`
        : trimmed;

  let parsed: URL;
  try {
    parsed = new URL(withScheme);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_YT_HOSTS.has(host)) {
    return null;
  }

  let candidate: string | null = null;

  if (host === 'youtu.be') {
    const seg = parsed.pathname.split('/').filter(Boolean)[0] || '';
    candidate = seg;
  } else {
    const parts = parsed.pathname.split('/').filter(Boolean);
    if (parts[0] === 'shorts' || parts[0] === 'embed' || parts[0] === 'live') {
      candidate = parts[1] || '';
    } else {
      candidate = parsed.searchParams.get('v') || '';
    }
  }

  if (!candidate || !YT_ID_REGEX.test(candidate)) {
    return null;
  }

  return candidate;
}

export function isValidYouTubeVideoId(videoId: string): boolean {
  return YT_ID_REGEX.test(videoId);
}
