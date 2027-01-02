import {
  about,
  byYear,
  corner,
  details,
  line,
  oldestFirst,
  safe,
} from './pageParts';
import {languageName, letterDate, personLine} from './words';

// Made for paper, so it's sized in millimetres and points.
const STYLE = `
@page{margin:15mm}
*{box-sizing:border-box}
body{margin:0;color:#1D2130;font:13pt/1.6 Georgia,'Noto Serif',serif;-webkit-print-color-adjust:exact}
h1,h2,h3,p,figure{margin:0}
h1,h2{font-weight:400;text-align:center;overflow-wrap:anywhere}
h1{font-size:42pt;line-height:1.15;margin-top:16mm}
h2{font-size:25pt;line-height:1.3;padding:14mm 0 12mm}
h3{font-size:15pt;text-align:center;padding:8mm 0 7mm}
h2,h3{break-after:avoid}
p{white-space:pre-wrap;overflow-wrap:anywhere;orphans:3;widows:3}
.small{color:#5A5F6C;font-size:11pt;margin-top:2mm}
.cover{text-align:center;padding:30mm 2mm 0;break-after:page}
.cover.plain{padding-top:80mm}
.cover .small{font-size:14pt;margin-top:4mm}
.chapter{break-before:page}
.cover+.chapter{break-before:auto}
.print{display:inline-block;position:relative;background:#fff;padding:3mm;border:.3mm solid #DEDBD3}
.print img{display:block;max-width:100%;max-height:115mm}
.print::after{content:"";position:absolute;inset:-2mm;background:${[
  corner(135, 'left top'),
  corner(225, 'right top'),
  corner(45, 'left bottom'),
  corner(315, 'right bottom'),
].join(',')}}
.cover .print img{max-height:110mm}
.saying{text-align:center;padding:0 12mm 15mm;break-inside:avoid}
.saying .words{font-size:20pt;line-height:1.5}
.saying .meaning{font-style:italic;margin-top:2mm}
.memory{text-align:center;padding:2mm 2mm 13mm;break-inside:avoid}
.memory.long{break-inside:auto}
.memory .text{max-width:145mm;margin:0 auto}
.memory .print+.text{margin-top:6mm}
.memory.long .text{text-align:left}
.letter{max-width:150mm;margin:0 auto;padding-bottom:16mm}
.letter .small{margin-bottom:5mm;break-after:avoid}
.end{text-align:center;padding-top:20mm;break-inside:avoid}`;

const LONG = 900; // a story that may need more than one page

// A book about one person. `photoUrl` gives where a photo is on this phone, or
// nothing if it isn't here.
export const bookPage = ({
  person,
  sayings,
  memories,
  letters = [],
  photoUrl,
  now = new Date(),
}) => {
  const picture = id => {
    const url = id && photoUrl(id);
    return url
      ? `<div class="print"><img src="${safe(url)}" alt=""></div>`
      : '';
  };
  const chapter = (title, items) =>
    items.length
      ? `<section class="chapter"><h2>${safe(title)}</h2>${items.join(
          '',
        )}</section>`
      : '';
  const portrait = picture(person.photoId);

  const said = [...sayings]
    .sort(oldestFirst)
    .map(
      s =>
        `<article class="saying">${line('p', s.text, 'words')}${line(
          'p',
          s.meaning,
          'meaning',
        )}${details([s.context, languageName(s.language)])}</article>`,
    );
  const kept = byYear(memories).map(
    ([year, items]) =>
      `<h3>${safe(year)}</h3>${items
        .map(
          m =>
            `<figure class="memory${
              m.text?.length > LONG ? ' long' : ''
            }">${picture(m.photoId)}<div class="text">${about(
              m,
            )}</div></figure>`,
        )
        .join('')}`,
  );
  const written = [...letters]
    .sort(oldestFirst)
    .map(
      l =>
        `<article class="letter">${details([
          letterDate(l.createdAt, new Date(0)),
        ])}${line('p', l.text)}</article>`,
    );

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${safe(
    person.name,
  )}</title><style>${STYLE}</style></head><body><section class="cover${
    portrait ? '' : ' plain'
  }">${portrait}${line('h1', person.name)}${details([
    personLine(person),
  ])}</section>${chapter(`Things ${person.name} used to say`, said)}${chapter(
    'Photos and memories',
    kept,
  )}${chapter(`Letters to ${person.name}`, written)}<div class="end">${details([
    `Made on ${letterDate(now.toISOString(), new Date(0))}`,
  ])}</div></body></html>`;
};
