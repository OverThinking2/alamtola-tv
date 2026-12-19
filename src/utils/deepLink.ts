export type MediaType = 'movie' | 'tv';

export interface DeepLinkParams {
  hasIdParam: boolean;
  isValid: boolean;
  type: MediaType;
  id: string | null;
  title: string | null;
  deepLinkUri: string | null;
}

const VALID_TMDB_ID_PATTERN = /^\d{1,12}$/;

export function parseDeepLinkParams(search: string): DeepLinkParams {
  const params = new URLSearchParams(search);

  const rawType = params.get('type')?.trim().toLowerCase() ?? '';
  const type: MediaType = rawType === 'tv' ? 'tv' : 'movie';

  const rawId = params.get('id');
  const trimmedId = rawId?.trim() ?? '';
  const hasIdParam = rawId !== null && trimmedId.length > 0;
  const isValid = hasIdParam && VALID_TMDB_ID_PATTERN.test(trimmedId);

  const rawTitle = params.get('title')?.trim() ?? '';
  const title = rawTitle.length > 0 ? rawTitle.slice(0, 180) : null;

  const deepLinkUri = isValid ? buildDeepLinkUri(type, trimmedId) : null;

  return {
    hasIdParam,
    isValid,
    type,
    id: isValid ? trimmedId : null,
    title,
    deepLinkUri,
  };
}

export function buildDeepLinkUri(type: MediaType, id: string): string {
  const safeType: MediaType = type === 'tv' ? 'tv' : 'movie';
  const safeId = id.trim();
  return `alamtolatv://title/${safeType}/${safeId}`;
}

export function buildBridgeUrl(
  origin: string,
  pathname: string,
  type: MediaType,
  id: string,
  title?: string
): string {
  const url = new URL(pathname || '/', origin);
  url.searchParams.set('type', type === 'tv' ? 'tv' : 'movie');
  url.searchParams.set('id', id.trim());
  if (title && title.trim().length > 0) {
    url.searchParams.set('title', title.trim());
  }
  return url.toString();
}

export function getMediaTypeLabel(type: MediaType): string {
  return type === 'tv' ? 'TV Series' : 'Movie';
}

export function sanitizeIdInput(value: string): string {
  return value.replace(/\D/g, '').slice(0, 12);
}
