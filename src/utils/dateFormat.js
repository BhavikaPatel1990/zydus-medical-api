export const INDIAN_LOCALE = 'en-IN';
export const INDIAN_TIMEZONE = 'Asia/Kolkata';

const pad2 = (n) => String(n).padStart(2, '0');

/**
 * Format a calendar date (e.g., date_of_incident, date_of_reporting) as DD-MM-YYYY
 * without timezone-induced day shifts.
 */
export const formatCalendarDate = (value, fallback = '') => {
  if (!value) return fallback;

  if (typeof value === 'string') {
    const trimmed = value.trim();
    const dmy = trimmed.match(/^(\d{2})[-/](\d{2})[-/](\d{4})$/);
    if (dmy) return `${dmy[1]}-${dmy[2]}-${dmy[3]}`;

    const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (isoMatch) return `${isoMatch[3]}-${isoMatch[2]}-${isoMatch[1]}`;
  }

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  // Date-only fields created from YYYY-MM-DD are stored at UTC midnight
  if (
    date.getUTCHours() === 0 &&
    date.getUTCMinutes() === 0 &&
    date.getUTCSeconds() === 0 &&
    date.getUTCMilliseconds() === 0
  ) {
    return `${pad2(date.getUTCDate())}-${pad2(date.getUTCMonth() + 1)}-${date.getUTCFullYear()}`;
  }

  const parts = new Intl.DateTimeFormat(INDIAN_LOCALE, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: INDIAN_TIMEZONE,
  }).formatToParts(date);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.day}-${map.month}-${map.year}`;
};

/**
 * Format a 24-hour ("14:30", "14:30:00") or 12-hour ("2:30 pm") time string
 * or Date/ISO timestamp into 12-hour "hh:mm AM/PM".
 */
export const formatTime12 = (value, fallback = '') => {
  if (!value) return fallback;

  if (typeof value === 'string') {
    const str = value.trim();
    if (!str) return fallback;

    const match12 = str.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)$/i);
    if (match12) {
      const h12 = Number(match12[1]);
      const min = Number(match12[2]);
      const period = match12[3].toUpperCase();
      if (h12 >= 1 && h12 <= 12 && min >= 0 && min <= 59) {
        return `${pad2(h12)}:${pad2(min)} ${period}`;
      }
    }

    const match24 = str.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
    if (match24) {
      const h24 = Number(match24[1]);
      const min = Number(match24[2]);
      if (h24 >= 0 && h24 <= 23 && min >= 0 && min <= 59) {
        const period = h24 >= 12 ? 'PM' : 'AM';
        const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
        return `${pad2(h12)}:${pad2(min)} ${period}`;
      }
    }
  }

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  const parts = new Intl.DateTimeFormat(INDIAN_LOCALE, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: INDIAN_TIMEZONE,
  }).formatToParts(date);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const hourNum = Number(map.hour);
  const hourStr = pad2(Number.isNaN(hourNum) ? map.hour : (hourNum === 0 ? 12 : hourNum));
  const period = String(map.dayPeriod || '').toUpperCase() || 'AM';
  return `${hourStr}:${map.minute} ${period}`;
};

/**
 * Format a timestamp (Date or ISO string) into "DD-MM-YYYY, hh:mm AM/PM" in IST (en-IN).
 */
export const formatDateTime = (value, fallback = '') => {
  if (!value) return fallback;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  const parts = new Intl.DateTimeFormat(INDIAN_LOCALE, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: INDIAN_TIMEZONE,
  }).formatToParts(date);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const datePart = `${map.day}-${map.month}-${map.year}`;
  const timePart = formatTime12(date);
  return `${datePart}, ${timePart}`;
};

/**
 * Combine separate calendar date and time fields into "DD-MM-YYYY hh:mm AM/PM".
 */
export const combineDateTime = (dateVal, timeVal, separator = ' ') => {
  const dStr = formatCalendarDate(dateVal);
  const tStr = formatTime12(timeVal);
  if (dStr && tStr) return `${dStr}${separator}${tStr}`;
  if (dStr) return dStr;
  return tStr;
};

/**
 * Today's date in IST formatted as DD-MM-YYYY (for export filenames, etc.).
 */
export const getTodayDisplayDate = () => formatCalendarDate(new Date());
