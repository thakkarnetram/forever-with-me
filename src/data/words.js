export const LANGUAGES = [
  {code: 'en', name: 'English', label: 'English'},
  {code: 'hi', name: 'Hindi', label: 'हिंदी'},
  {code: 'gu', name: 'Gujarati', label: 'ગુજરાતી'},
  {code: 'other', name: 'Another language', label: 'Other'},
];

export const languageName = code =>
  LANGUAGES.find(l => l.code === code)?.name || '';

// By name unless the user chose a pronoun.
export const refer = person =>
  ['she', 'he', 'they'].includes(person.pronouns)
    ? person.pronouns
    : person.name;

const year = date => (date ? date.slice(0, 4) : '');

export const lifeYears = ({birthDate, passedDate}) => {
  if (birthDate && passedDate) {
    return `${year(birthDate)}–${year(passedDate)}`;
  }
  if (birthDate) {
    return `Born ${year(birthDate)}`;
  }
  return passedDate ? `Passed ${year(passedDate)}` : '';
};

export const capital = text =>
  text ? text[0].toUpperCase() + text.slice(1) : '';

export const personLine = person =>
  [capital(person.relationship), lifeYears(person)].filter(Boolean).join(' · ');

export const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const DAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

// '2019-10' as 'Oct 2019', and '2019' as it is.
export const shortDate = date => {
  const [y, m, d] = (date || '').split('-');
  return [d && Number(d), m && MONTHS[m - 1].slice(0, 3), y]
    .filter(Boolean)
    .join(' ');
};

// The way you'd write it at the top of a letter.
export const letterDate = (iso, now = new Date()) => {
  const date = new Date(iso);
  const day = `${DAYS[date.getDay()]} ${date.getDate()} ${
    MONTHS[date.getMonth()]
  }`;
  return date.getFullYear() === now.getFullYear()
    ? day
    : `${day} ${date.getFullYear()}`;
};

// The first line that says something, and what follows it.
export const firstLine = text => {
  const [title = '', ...rest] = (text || '')
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean);
  return {title, rest: rest.join(' ')};
};
