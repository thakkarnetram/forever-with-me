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

const STYLE = `
body{margin:0;background:#F4F3EF;color:#1D2130;font:17px/1.6 Georgia,'Noto Serif',serif}
main{max-width:720px;margin:0 auto;padding:40px 22px 80px}
h1{font-weight:400;font-size:38px;margin:56px 0 0}h2{font-weight:400;font-size:24px;margin:40px 0 12px}
article{background:#fff;padding:20px;margin:16px 0;box-shadow:0 1px 3px rgba(20,24,33,.15);break-inside:avoid}
img{max-width:100%;display:block;margin-bottom:14px}img.portrait{max-width:220px;margin-top:16px}
p{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}.words{font-size:21px}.meaning{font-style:italic}
.small{color:#5A5F6C;font-size:15px;margin-top:8px}`;

const oldestFirst = (a, b) => a.createdAt.localeCompare(b.createdAt);
const section = (title, items) =>
  items.length ? `<h2>${title}</h2>${items.join('')}` : '';
const details = parts => line('p', parts.filter(Boolean).join(' · '), 'small');

const letterItem = letter =>
  `<article>${line(
    'p',
    letterDate(letter.createdAt, new Date(0)),
    'small',
  )}${line('p', letter.text)}</article>`;

// One page that opens in any browser. `photoName` gives a photo's file name, or
// nothing if the photo isn't in the copy.
export const copyPage = ({people, sayings, memories, letters, photoName}) => {
  const picture = (id, alt, name = '') => {
    if (!id) {
      return '';
    }
    const file = photoName(id);
    return file
      ? `<img class="${name}" src="${safe(file)}" alt="${safe(alt)}">`
      : line('p', 'This photo could not be found.', 'small');
  };
  const pages = people.map(person => {
    const theirs = list =>
      list.filter(r => r.lovedOneId === person.id).sort(oldestFirst);
    const said = theirs(sayings).map(
      s =>
        `<article>${line('p', s.text, 'words')}${line(
          'p',
          s.meaning,
          'meaning',
        )}${details([s.context, languageName(s.language)])}</article>`,
    );
    const kept = theirs(memories).map(
      m =>
        `<article>${picture(m.photoId, firstLine(m.text).title)}${line(
          'p',
          m.text,
        )}${details([shortDate(m.date), m.place])}</article>`,
    );
    return `<section>${line('h1', person.name)}${details([
      personLine(person),
    ])}${picture(person.photoId, person.name, 'portrait')}${section(
      'Things they used to say',
      said,
    )}${section('Photos and memories', kept)}${section(
      'Letters',
      theirs(letters).map(letterItem),
    )}</section>`;
  });
  const own = letters.filter(l => !l.lovedOneId).sort(oldestFirst);
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Forever With Me</title><style>${STYLE}</style></head><body><main>${pages.join(
    '',
  )}${section('Letters to myself', own.map(letterItem))}</main></body></html>`;
};
