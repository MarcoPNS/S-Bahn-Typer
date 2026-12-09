/**
 * Locale-aware number formatting helpers.
 *
 * The UI is German-flavored but the app ships in English, so numbers follow the
 * viewer's locale rather than a hardcoded format. `Intl.NumberFormat` is
 * instantiated lazily because these modules are also imported on the server.
 */

let decimalFormatter: Intl.NumberFormat | null = null;
let integerFormatter: Intl.NumberFormat | null = null;

function getDecimalFormatter(): Intl.NumberFormat {
  if (!decimalFormatter) {
    decimalFormatter = new Intl.NumberFormat(undefined, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
  }
  return decimalFormatter;
}

function getIntegerFormatter(): Intl.NumberFormat {
  if (!integerFormatter) {
    integerFormatter = new Intl.NumberFormat(undefined, {
      maximumFractionDigits: 0,
    });
  }
  return integerFormatter;
}

/** Formats a number with a single decimal place, e.g. "12.4". */
export function formatDecimal(value: number): string {
  return getDecimalFormatter().format(value);
}

/** Formats a whole number, e.g. "1,234". */
export function formatInteger(value: number): string {
  return getIntegerFormatter().format(value);
}

/**
 * Formats a duration as `mm:ss`, using a non-breaking space between the
 * minutes and seconds so the value never breaks across lines.
 */
export function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const paddedSeconds = String(seconds).padStart(2, '0');
  return `${minutes}:${paddedSeconds}`.replace(':', ':\u00A0');
}
