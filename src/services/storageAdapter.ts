import { ValidatedMediaItem } from '../types/eterna';

/**
 * Strict validation rules for personalized media uploads.
 * Keeps large binary blobs out of Firestore documents (1MB doc limit)
 * and prevents invalid MIME types or oversized files from being accepted.
 */
export const MEDIA_LIMITS = {
  photo: {
    maxBytes: 5 * 1024 * 1024, // 5 MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
  },
  audio: {
    maxBytes: 10 * 1024 * 1024, // 10 MB
    allowedMimeTypes: ['audio/mpeg', 'audio/mp4', 'audio/wav', 'audio/webm', 'audio/ogg'],
    allowedExtensions: ['.mp3', '.m4a', '.wav', '.webm', '.ogg'],
  },
  video: {
    maxBytes: 25 * 1024 * 1024, // 25 MB
    allowedMimeTypes: ['video/mp4', 'video/webm', 'video/quicktime'],
    allowedExtensions: ['.mp4', '.webm', '.mov'],
  },
} as const;

export type MediaValidationError =
  | 'INVALID_TYPE'
  | 'FILE_TOO_LARGE'
  | 'LIMIT_REACHED';

export function validateMediaFile(
  file: File,
  kind: 'photo' | 'audio' | 'video'
): { ok: true; item: ValidatedMediaItem } | { ok: false; error: MediaValidationError; maxBytes: number } {
  const rules = MEDIA_LIMITS[kind];
  const lowerName = file.name.toLowerCase();
  const hasAllowedExt = rules.allowedExtensions.some((ext) => lowerName.endsWith(ext));
  const hasAllowedMime = (rules.allowedMimeTypes as readonly string[]).includes(file.type);

  if (!hasAllowedMime && !hasAllowedExt) {
    return { ok: false, error: 'INVALID_TYPE', maxBytes: rules.maxBytes };
  }

  if (file.size <= 0 || file.size > rules.maxBytes) {
    return { ok: false, error: 'FILE_TOO_LARGE', maxBytes: rules.maxBytes };
  }

  const objectUrl = URL.createObjectURL(file);
  const id = `${kind}_${crypto.randomUUID()}`;

  return {
    ok: true,
    item: {
      id,
      kind,
      name: file.name.replace(/[^\w.\- ]/g, '').slice(0, 80) || `${kind}-attachment`,
      sizeBytes: file.size,
      mimeType: file.type || (kind === 'photo' ? 'image/jpeg' : kind === 'audio' ? 'audio/webm' : 'video/mp4'),
      objectUrl,
      // Prepared for private signed-URL upload to Firebase Storage / S3 in production
      storageStatus: 'session-only',
    },
  };
}

export function revokeMediaPreview(item: ValidatedMediaItem | null | undefined) {
  if (item?.objectUrl && item.objectUrl.startsWith('blob:')) {
    URL.revokeObjectURL(item.objectUrl);
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
