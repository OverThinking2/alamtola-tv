export interface VersionManifest {
  latestVersionCode: number;
  versionName: string;
  apkUrl: string;
  changelog: string;
  forceUpdate: boolean;
}

export const DEFAULT_VERSION_MANIFEST: VersionManifest = {
  latestVersionCode: 9,
  versionName: '6',
  apkUrl:
    'https://github.com/OverThinking2/alamtola-tv/releases/download/v6/Alamtola.TV.apk',
  changelog:
    'Poster rating badges, extended frosted top blur, ambient hero glow polish, cleanup, and stability updates.',
  forceUpdate: false,
};

export function isSafeHttpsUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export async function fetchVersionManifest(
  signal?: AbortSignal
): Promise<VersionManifest> {
  const response = await fetch('/version.json', {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch version manifest (${response.status})`);
  }

  const data: unknown = await response.json();
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid version manifest payload');
  }

  const record = data as Record<string, unknown>;
  const apkUrl =
    typeof record.apkUrl === 'string' && isSafeHttpsUrl(record.apkUrl)
      ? record.apkUrl
      : DEFAULT_VERSION_MANIFEST.apkUrl;

  return {
    latestVersionCode:
      typeof record.latestVersionCode === 'number'
        ? record.latestVersionCode
        : DEFAULT_VERSION_MANIFEST.latestVersionCode,
    versionName:
      typeof record.versionName === 'string' && record.versionName.trim()
        ? record.versionName.trim()
        : DEFAULT_VERSION_MANIFEST.versionName,
    apkUrl,
    changelog:
      typeof record.changelog === 'string' && record.changelog.trim()
        ? record.changelog.trim()
        : DEFAULT_VERSION_MANIFEST.changelog,
    forceUpdate: Boolean(record.forceUpdate),
  };
}
