export interface VideoTimestamp {
  seconds: number;
  videoNodeId: string;
}

export const VIDEO_SEEK_EVENT = 'WIKIFLOW_VIDEO_SEEK';

export function formatTimestamp(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export type VideoSourceData =
  | {
      kind: 'youtube';
      embedUrl: string;
      originalUrl: string;
      title: string;
    }
  | {
      kind: 'web';
      url: string;
      title: string;
    }
  | {
      kind: 'file';
      file: File;
      title: string;
    };

export function extractYouTubeId(rawUrl: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./, '').replace(/^m\./, '');

  if (host === 'youtu.be') {
    const id = parsed.pathname.split('/').filter(Boolean)[0];
    return id && /^[a-zA-Z0-9_-]{6,}$/.test(id) ? id : null;
  }

  if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    if (parsed.pathname === '/watch') {
      const id = parsed.searchParams.get('v');
      return id && /^[a-zA-Z0-9_-]{6,}$/.test(id) ? id : null;
    }

    const parts = parsed.pathname.split('/').filter(Boolean);
    if (
      parts.length >= 2 &&
      (parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live')
    ) {
      const id = parts[1];
      return id && /^[a-zA-Z0-9_-]{6,}$/.test(id) ? id : null;
    }
  }

  return null;
}

export function parseWebVideoUrl(input: string): {
  source: VideoSourceData | null;
  error: string | null;
} {
  const trimmed = input.trim();
  if (!trimmed) {
    return { source: null, error: 'Enter a YouTube or video URL.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { source: null, error: 'Enter a valid URL starting with https:// or http://.' };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { source: null, error: 'Only http:// and https:// URLs are supported.' };
  }

  const ytId = extractYouTubeId(trimmed);
  if (ytId) {
    return {
      source: {
        kind: 'youtube',
        embedUrl: `https://www.youtube.com/embed/${ytId}?enablejsapi=1&controls=0&rel=0&modestbranding=1&iv_load_policy=3&fs=0&cc_load_policy=0&disablekb=1&playsinline=1`,
        originalUrl: trimmed,
        title: 'youtube.com',
      },
      error: null,
    };
  }

  const lastSegment = parsed.pathname.split('/').filter(Boolean).pop();
  const title = lastSegment ? decodeURIComponent(lastSegment) : parsed.hostname;

  return {
    source: {
      kind: 'web',
      url: trimmed,
      title,
    },
    error: null,
  };
}
