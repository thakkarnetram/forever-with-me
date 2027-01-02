import {shortDate} from './words';

// Pieces shared by the exported page and the memory book.
const SAFE = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'};
export const safe = text => String(text ?? '').replace(/[&<>"]/g, c => SAFE[c]);
export const line = (tag, text, name) =>
  text ? `<${tag}${name ? ` class="${name}"` : ''}>${safe(text)}</${tag}>` : '';

// The same paper, ink and photo corners as the app (see theme.js).
export const corner = (angle, place) =>
  `linear-gradient(${angle}deg,#2A3044 50%,transparent 50%) ${place}/20px 20px no-repeat`;

export const oldestFirst = (a, b) => a.createdAt.localeCompare(b.createdAt);
export const details = parts =>
  line('p', parts.filter(Boolean).join(' · '), 'small');
// From the earliest year on, like a life. Undated ones come last.
export const byYear = memories => {
  const years = new Map();
  const when = m => m.date || '9999';
  for (const memory of [...memories].sort(
    (a, b) => when(a).localeCompare(when(b)) || oldestFirst(a, b),
  )) {
    const year = memory.date?.slice(0, 4) ?? 'Some time';
    years.set(year, [...(years.get(year) ?? []), memory]);
  }
  return [...years];
};

// The year is left out of a memory's own line, because it's the heading above.
export const about = memory =>
  line('p', memory.text) +
  details([
    memory.date?.length > 4 ? shortDate(memory.date) : '',
    memory.place,
  ]);
