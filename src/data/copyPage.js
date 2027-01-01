import {
  firstLine,
  languageName,
  letterDate,
  personLine,
  shortDate,
} from './words';

const SAFE = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'};
const safe = text => String(text ?? '').replace(/[&<>"]/g, c => SAFE[c]);
const line = (tag, text, name) =>
  text ? `<${tag}${name ? ` class="${name}"` : ''}>${safe(text)}</${tag}>` : '';

// The same paper, ink and photo corners as the app (see theme.js).
const corner = (angle, place) =>
  `linear-gradient(${angle}deg,#2A3044 50%,transparent 50%) ${place}/20px 20px no-repeat`;
const STYLE = `
*{box-sizing:border-box}
body{margin:0;background:#F4F3EF;color:#1D2130;font:18px/1.65 Georgia,'Noto Serif',serif;-webkit-text-size-adjust:100%}
main{max-width:860px;margin:0 auto;padding:0 24px 72px}
h1,h2,h3,p,figure,nav{margin:0}
h1{font-weight:400;font-size:clamp(40px,9vw,60px);line-height:1.15;overflow-wrap:anywhere}
h2{font-weight:400;font-size:27px;line-height:1.3;margin:64px 0 20px}
h3{font-size:17px;margin:32px 0 16px}
p{white-space:pre-wrap;overflow-wrap:anywhere}
.small{color:#5A5F6C;font:15px/1.5 system-ui,sans-serif}
nav{display:flex;flex-wrap:wrap;gap:4px 24px;padding-top:32px}
nav a{color:#3E5384;font:600 16px/44px system-ui,sans-serif;text-decoration:none}
.person{padding-top:56px}
.person+.person,.own{margin-top:72px;border-top:1px solid #DEDBD3}
.head{display:flex;flex-wrap:wrap;align-items:flex-end;gap:32px}
.head>div{flex:1 1 260px}
.head .print{flex:0 0 220px;transform:rotate(-2deg)}
.print{position:relative;background:#fff;padding:8px;box-shadow:0 1px 4px rgba(20,24,33,.18)}
.print img{display:block;width:100%;height:auto}
.print::after{content:"";position:absolute;inset:-6px;background:${[
  corner(135, 'left top'),
  corner(225, 'right top'),
  corner(45, 'left bottom'),
  corner(315, 'right bottom'),
].join(',')}}
.card{background:#fff;margin:0 0 20px;box-shadow:0 1px 4px rgba(20,24,33,.14);break-inside:avoid}
.card .small{padding:12px 22px;border-bottom:1px solid rgba(163,50,45,.28)}
.card .words{font-size:23px;line-height:36px;padding:14px 22px 0}
.card .meaning{font-style:italic;color:#5A5F6C;padding:6px 22px 0}
.card::after{content:"";display:block;height:18px}
.album{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:40px 36px;align-items:start;padding:6px}
.album figure{break-inside:avoid}
.album figcaption{padding:16px 4px 0}
.album .note{background:#fff;padding:20px 22px;box-shadow:0 1px 4px rgba(20,24,33,.14)}
.album .small{margin-top:6px}
.letter{background:#fff;padding:32px clamp(22px,6vw,52px) 40px;margin:0 0 24px;box-shadow:0 1px 4px rgba(20,24,33,.14)}
.letter .small{margin-bottom:20px}
footer{margin-top:80px;padding-top:20px;border-top:1px solid #DEDBD3}
@media print{body{background:#fff}nav{display:none}.person+.person,.own{break-before:page}h2,h3{break-after:avoid}}`;

const oldestFirst = (a, b) => a.createdAt.localeCompare(b.createdAt);
const details = parts => line('p', parts.filter(Boolean).join(' · '), 'small');
const section = (title, items) =>
  items.length ? `<h2>${safe(title)}</h2>${items.join('')}` : '';

const sayingItem = s =>
  `<article class="card">${details([
    s.context,
    languageName(s.language),
  ])}${line('p', s.text, 'words')}${line('p', s.meaning, 'meaning')}</article>`;

const letterItem = letter =>
  `<article class="letter">${line(
    'p',
    letterDate(letter.createdAt, new Date(0)),
    'small',
  )}${line('p', letter.text)}</article>`;

// From the earliest year on, like a life. Undated ones come last.
const byYear = memories => {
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

// One page that opens in any browser. Where a photo belongs it says
// src="photo:<id>", so the photos can be added one at a time (see makeCopy.js).
export const copyPage = ({
  people,
  sayings,
  memories,
  letters,
  hasPhoto,
  now = new Date(),
}) => {
  const picture = (id, alt) => {
    if (!id) {
      return '';
    }
    return hasPhoto(id)
      ? `<div class="print"><img src="photo:${safe(id)}" alt="${safe(
          alt,
        )}"></div>`
      : line('p', 'This photo could not be found.', 'small');
  };
  const memoryItem = m => {
    const date = m.date?.length > 4 ? shortDate(m.date) : ''; // the year is above
    const about = line('p', m.text) + details([date, m.place]);
    const photo = picture(m.photoId, firstLine(m.text).title || 'A photo');
    return m.photoId && hasPhoto(m.photoId)
      ? `<figure>${photo}<figcaption>${about}</figcaption></figure>`
      : `<figure class="note">${photo}${about}</figure>`;
  };
  const pages = people.map((person, i) => {
    const theirs = list =>
      list.filter(r => r.lovedOneId === person.id).sort(oldestFirst);
    return `<section class="person" id="person-${i}"><div class="head">${picture(
      person.photoId,
      person.name,
    )}<div>${line('h1', person.name)}${details([
      personLine(person),
    ])}</div></div>${section(
      `Things ${person.name} used to say`,
      theirs(sayings).map(sayingItem),
    )}${section(
      'Photos and memories',
      byYear(theirs(memories)).map(
        ([year, items]) =>
          `<h3>${safe(year)}</h3><div class="album">${items
            .map(memoryItem)
            .join('')}</div>`,
      ),
    )}${section(
      `Letters to ${person.name}`,
      theirs(letters).map(letterItem),
    )}</section>`;
  });
  const own = letters.filter(l => !l.lovedOneId).sort(oldestFirst);
  if (own.length) {
    pages.push(
      `<section class="own" id="own">${section(
        'Letters to myself',
        own.map(letterItem),
      )}</section>`,
    );
  }
  const links = [
    ...people.map((p, i) => `<a href="#person-${i}">${safe(p.name)}</a>`),
    ...(own.length ? ['<a href="#own">Letters to myself</a>'] : []),
  ];
  const nav = links.length > 1 ? `<nav>${links.join('')}</nav>` : '';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Forever With Me</title><style>${STYLE}</style></head><body><main>${nav}${pages.join(
    '',
  )}<footer class="small">Kept with Forever With Me. Copy made on ${letterDate(
    now.toISOString(),
    new Date(0),
  )}.</footer></main></body></html>`;
};
