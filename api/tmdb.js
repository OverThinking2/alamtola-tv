const TMDB_ORIGIN = 'https://api.themoviedb.org';
const TMDB_BASE_PREFIX = '/3/';
const REQUEST_TIMEOUT_MS = 10000;

const ALLOWED_ROOTS = new Set([
  'trending',
  'discover',
  'search',
  'movie',
  'tv',
  'genre',
  'person',
  'configuration',
]);

const SAFE_SEGMENT_PATTERN = /^[A-Za-z0-9_-]+$/;

function extractRawPath(req, parsedUrl) {
  const marker = '/api/tmdb/';
  const pathname = parsedUrl.pathname ?? '';
  const idx = pathname.indexOf(marker);
  if (idx !== -1) {
    const rest = pathname.slice(idx + marker.length);
    if (rest) {
      return rest;
    }
  }

  const queryPath = req.query?.path;
  if (Array.isArray(queryPath) && queryPath.length > 0) {
    return queryPath.join('/');
  }
  if (typeof queryPath === 'string' && queryPath.length > 0) {
    return queryPath;
  }

  const urlPathParam = parsedUrl.searchParams.get('path');
  if (urlPathParam && urlPathParam.length > 0) {
    return urlPathParam;
  }

  return '';
}

function parseAndValidateSegments(rawPath) {
  if (!rawPath || typeof rawPath !== 'string') {
    return { error: 'Missing TMDB path', status: 400 };
  }

  // Block raw traversal, backslashes, or null bytes before decoding
  if (
    /(?:^|\/)\.\.(?:\/|$)/.test(rawPath) ||
    /%2e%2e/i.test(rawPath) ||
    rawPath.includes('\\') ||
    rawPath.includes('\0')
  ) {
    return { error: 'Invalid TMDB path', status: 400 };
  }

  const trimmed = rawPath.replace(/^\/+|\/+$/g, '');
  if (!trimmed) {
    return { error: 'Missing TMDB path', status: 400 };
  }

  const rawParts = trimmed.split('/');
  const segments = [];

  for (const part of rawParts) {
    if (!part) {
      return { error: 'Invalid TMDB path segment', status: 400 };
    }

    let decoded;
    try {
      decoded = decodeURIComponent(part);
    } catch {
      return { error: 'Malformed URL encoding in path', status: 400 };
    }

    if (
      decoded === '.' ||
      decoded === '..' ||
      decoded.includes('..') ||
      decoded.includes('/') ||
      decoded.includes('\\') ||
      decoded.includes('\0') ||
      !SAFE_SEGMENT_PATTERN.test(decoded)
    ) {
      return { error: 'Invalid TMDB path segment', status: 400 };
    }

    segments.push(decoded);
  }

  if (segments.length === 0) {
    return { error: 'Missing TMDB path', status: 400 };
  }

  if (!ALLOWED_ROOTS.has(segments[0])) {
    return { error: 'Endpoint is not allowed', status: 403 };
  }

  return { segments };
}

export default async function handler(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.TMDB_API_KEY?.trim();
  if (!apiKey) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(500).json({ error: 'TMDB_API_KEY is not configured' });
  }

  const rawReqUrl = req.url || '/';
  const rawPathname = rawReqUrl.split(/[?#]/, 1)[0];
  if (
    /(?:^|\/)\.\.(?:\/|$)/.test(rawPathname) ||
    /%2e%2e/i.test(rawPathname) ||
    rawPathname.includes('\\') ||
    rawPathname.includes('\0')
  ) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(400).json({ error: 'Invalid TMDB path' });
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(rawReqUrl, 'https://alamtola-tv.vercel.app');
  } catch {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(400).json({ error: 'Invalid request URL' });
  }

  const rawPath = extractRawPath(req, parsedUrl);
  const validation = parseAndValidateSegments(rawPath);
  if (validation.error) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(validation.status).json({ error: validation.error });
  }

  const upstreamUrl = new URL(
    `${TMDB_BASE_PREFIX}${validation.segments.join('/')}`,
    TMDB_ORIGIN
  );

  // Defensive confinement check against unexpected URL resolution
  if (
    upstreamUrl.origin !== TMDB_ORIGIN ||
    !upstreamUrl.pathname.startsWith(TMDB_BASE_PREFIX)
  ) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(400).json({ error: 'Invalid TMDB destination' });
  }

  // Forward extra query params while stripping internal path param and any client api_key
  for (const [key, value] of parsedUrl.searchParams.entries()) {
    const lowerKey = key.toLowerCase();
    if (lowerKey === 'api_key' || lowerKey === 'path') {
      continue;
    }
    upstreamUrl.searchParams.append(key, value);
  }

  upstreamUrl.searchParams.set('api_key', apiKey);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const upstreamResponse = await fetch(upstreamUrl.toString(), {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      signal: controller.signal,
    });

    const contentType = upstreamResponse.headers.get('content-type') || '';
    let payload;
    if (contentType.includes('application/json')) {
      payload = await upstreamResponse.json();
    } else {
      const text = await upstreamResponse.text();
      try {
        payload = JSON.parse(text);
      } catch {
        payload = {
          error:
            upstreamResponse.status >= 400
              ? 'Upstream TMDB request failed'
              : 'Unexpected response format from TMDB',
        };
      }
    }

    if (upstreamResponse.status === 200) {
      res.setHeader(
        'Cache-Control',
        's-maxage=300, stale-while-revalidate=600'
      );
    } else {
      res.setHeader('Cache-Control', 'no-store');
    }

    return res.status(upstreamResponse.status).json(payload);
  } catch (err) {
    res.setHeader('Cache-Control', 'no-store');
    if (err && err.name === 'AbortError') {
      return res.status(504).json({ error: 'Upstream TMDB request timed out' });
    }
    return res.status(502).json({ error: 'Failed to reach TMDB API' });
  } finally {
    clearTimeout(timeoutId);
  }
}
