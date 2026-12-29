export const TIME_ZONE = 'Asia/Karachi';
export const money = value => new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', currencyDisplay: 'code', maximumFractionDigits: 0 }).format(value ?? 0);
export function datePKT(value = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(value);
  const part = type => parts.find(p => p.type === type).value;
  return [part('year'), part('month'), part('day')].join('-');
}
export function timeLabel(minutes) {
  if (!Number.isInteger(minutes) || minutes < 0 || minutes > 1800) return '—';
  const h = Math.floor(minutes / 60) % 24, m = minutes % 60;
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}${minutes >= 1440 ? ' (next day)' : ''}`;
}
export function absolutePKT(date, minutes) {
  const start = Date.parse(date + 'T00:00:00+05:00');
  return start + minutes * 60_000;
}
export function canComplete(booking, now = Date.now()) {
  return booking.status === 'confirmed' && now >= absolutePKT(booking.date, booking.endMin);
}
export const statusLabel = status => String(status || '').replaceAll('_', ' ').replace(/^./, s => s.toUpperCase());
