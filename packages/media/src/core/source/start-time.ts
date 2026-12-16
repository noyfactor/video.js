/**
 * Convert a start-time value as YouTube and Vimeo share links write it to seconds: `171`, `171s`, `2m51s`, `2m`,
 * `1h30m15s`.
 *
 * @internal
 */
export function parseStartTimeValue(value: string): number | null {
  const lower = value.toLowerCase();
  if (!/^[\dhms]+$/.test(lower)) return null;

  let totalSeconds = 0;
  let hasValue = false;
  const hours = /(\d+)h/.exec(lower)?.[1];

  if (hours) {
    totalSeconds += Number.parseInt(hours, 10) * 3600;
    hasValue = true;
  }

  const minutes = /(\d+)m/.exec(lower)?.[1];

  if (minutes) {
    totalSeconds += Number.parseInt(minutes, 10) * 60;
    hasValue = true;
  }

  const seconds = /(\d+)s?$/.exec(lower)?.[1];

  if (seconds) {
    totalSeconds += Number.parseInt(seconds, 10);
    hasValue = true;
  }

  return hasValue ? totalSeconds : null;
}
