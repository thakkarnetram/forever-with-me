// From design/phase-1-ui-v5.html
export const colors = {
  paper: '#F4F3EF',
  paperDeep: '#EBE9E3',
  card: '#FFFFFF',
  ink: '#1D2130',
  inkSoft: '#5A5F6C',
  inkFaint: '#6F737E', // darker than the mockup so small text stays readable
  line: '#DEDBD3',
  outline: '#A3A299',
  corner: '#2A3044',
  blue: '#3E5384', // anything you can tap
  blueSoft: '#E4E8F1',
  seal: '#A3322D', // only for "private", and for deleting
  cardRule: 'rgba(163,50,45,0.28)',
  cardLine: 'rgba(62,83,132,0.09)',
  scrim: 'rgba(20,24,33,0.42)',
};

// The album's cover: for Calm, and for letters written late.
export const night = {
  paper: '#141821',
  paperRaised: '#1C2130',
  ink: '#E7E4DD',
  inkSoft: '#A3A6B0',
  inkFaint: '#868B9C', // lighter than the mockup so tab names stay readable
  line: '#2C3243',
  blue: '#8D9FC8',
  seal: '#DD8A82', // readable on the dark page
  flame: '#F2C77A',
};

// Names match the files in android/app/src/main/assets/fonts.
export const fonts = {
  serifLight: 'Spectral-Light',
  serif: 'Spectral-Regular',
  serifItalic: 'Spectral-Italic',
  sans: 'SourceSans3-Regular',
  sansBold: 'SourceSans3-Semibold',
  gujarati: 'NotoSerifGujarati-Regular',
  devanagari: 'NotoSerifDevanagari-Regular',
};

export const type = {
  hero: {
    fontFamily: fonts.serifLight,
    fontSize: 33,
    lineHeight: 39,
    color: colors.ink,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 25,
    lineHeight: 32,
    color: colors.ink,
  },
  heading: {
    fontFamily: fonts.serif,
    fontSize: 22,
    lineHeight: 29,
    color: colors.ink,
  },
  body: {
    fontFamily: fonts.sans,
    fontSize: 15.5,
    lineHeight: 23,
    color: colors.inkSoft,
  },
  item: {
    fontFamily: fonts.sans,
    fontSize: 16,
    lineHeight: 22,
    color: colors.ink,
  },
  small: {
    fontFamily: fonts.sans,
    fontSize: 13.5,
    lineHeight: 19,
    color: colors.inkFaint,
  },
  link: {
    fontFamily: fonts.sansBold,
    fontSize: 15.5,
    lineHeight: 22,
    color: colors.blue,
  },
};

export const shadow = {
  shadowColor: '#141821',
  shadowOffset: {width: 0, height: 3},
  shadowOpacity: 0.14,
  shadowRadius: 6,
  elevation: 2,
};

// Their words are set in the script they were said in.
export const fontForWords = text => {
  if (/[\u0A80-\u0AFF]/.test(text)) {
    return fonts.gujarati;
  }
  if (/[\u0900-\u097F]/.test(text)) {
    return fonts.devanagari;
  }
  return fonts.serif;
};
