import { parseStartTimeValue } from './start-time';

/**
 * Parsed pieces of a Vimeo source URL.
 *
 * @internal
 */
export interface ParsedVimeoSource {
  id: number;
  /** `'video'` for regular clips, `'event'` for live events. */
  kind: 'video' | 'event';
  /** Unlisted-video / event hash (the `h` parameter). */
  hash: string | null;
  /** Seconds to start from, from a share link's `#t=` (`#t=90`, `#t=1m30s`). */
  startTime: number | null;
}

/**
 * Extract a Vimeo video id from a numeric id, `vimeo/<id>` shorthand, vimeo.com URL, or player URL.
 *
 * @internal
 */
export function parseVimeoVideoId(src: string) {
  return parseVimeoSource(src)?.id ?? null;
}

/**
 * Parse a Vimeo source: a numeric id, a `vimeo/<id>` shorthand, `vimeo.com/<id>`, `vimeo.com/video/<id>`,
 * `player.vimeo.com/video/<id>`, or `vimeo.com/event/<id>` (live events), plus unlisted/event hashes from `?h=` or a
 * `/<hash>` segment, and a start time from `#t=`. Shorthands also take the hash from `?hash=`.
 *
 * @internal
 */
export function parseVimeoSource(src: string): ParsedVimeoSource | null {
  if (!src) return null;

  if (/^\d+$/.test(src)) return { id: Number(src), kind: 'video', hash: null, startTime: null };

  const shorthand = VIMEO_SHORTHAND_SRC.exec(src);
  if (shorthand) return { id: Number(shorthand[1]), kind: 'video', hash: shorthand[2] ?? null, startTime: null };

  const match = VIMEO_VIDEO_SRC.exec(src);
  if (!match) return null;

  const kind = match[1] === 'event/' ? 'event' : 'video';
  let queryHash: string | null = null;

  try {
    queryHash = new URL(src).searchParams.get('h');
  } catch {
    // Bare ids and paths are not valid URLs.
  }

  return { id: Number(match[2]), kind, hash: queryHash ?? match[3] ?? null, startTime: parseStartTime(src) };
}

function parseStartTime(src: string): number | null {
  const tValue = /#(?:.*&)?t=([\dhms]+)/i.exec(src)?.[1];

  return tValue ? parseStartTimeValue(tValue) : null;
}

const VIMEO_SHORTHAND_SRC = /^vimeo\/(?:video\/)?(\d+)(?:(?:\?hash=|\?h=|\/)([\w-]+))?$/;
const VIMEO_VIDEO_SRC = /vimeo\.com\/(video\/|event\/)?(\d+)(?:\/([\w-]+))?/;
