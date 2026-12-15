const HU_MONTHS = [
  'jan.', 'febr.', 'márc.', 'ápr.', 'máj.', 'jún.',
  'júl.', 'aug.', 'szept.', 'okt.', 'nov.', 'dec.'
];

export function toIsoDate(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseLocalDate(str) {
  if (!str) return null;
  if (str instanceof Date) return Number.isNaN(str.getTime()) ? null : new Date(str.getTime());
  const cleaned = String(str).trim().replace(' ', 'T');
  const match = cleaned.match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2}))?)?/);
  if (match) {
    const [, y, m, d, hh = '0', mm = '0', ss = '0'] = match;
    const dt = new Date(Number(y), Number(m) - 1, Number(d), Number(hh), Number(mm), Number(ss));
    return Number.isNaN(dt.getTime()) ? null : dt;
  }
  const fallback = new Date(cleaned);
  return Number.isNaN(fallback.getTime()) ? null : fallback;
}

export function addDaysLite(date, days) {
  const d = date instanceof Date ? new Date(date.getTime()) : parseLocalDate(date);
  if (!d) return null;
  d.setDate(d.getDate() + days);
  return d;
}

export function diffSecondsLite(target, base) {
  if (!target || !base) return 0;
  return Math.floor((target.getTime() - base.getTime()) / 1000);
}

export function diffCalendarDaysLite(target, base) {
  if (!target || !base) return 0;
  const tMid = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime();
  const bMid = new Date(base.getFullYear(), base.getMonth(), base.getDate()).getTime();
  return Math.round((tMid - bMid) / 86400000);
}

export function formatHuShortDate(date) {
  if (!date) return '';
  return `${HU_MONTHS[date.getMonth()]} ${date.getDate()}.`;
}

export function formatHuDateRange(start, end) {
  if (!start || !end) return '';
  if (start.getFullYear() === end.getFullYear() && start.getMonth() === end.getMonth()) {
    return `${HU_MONTHS[start.getMonth()]} ${start.getDate()}–${end.getDate()}.`;
  }
  return `${formatHuShortDate(start)} – ${formatHuShortDate(end)}`;
}
