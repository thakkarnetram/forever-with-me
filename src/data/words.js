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
