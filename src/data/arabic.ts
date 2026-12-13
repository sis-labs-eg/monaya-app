export interface ArabicLetter {
  char: string;
  name: string;
  sound: string;
  word: string;
  emoji: string;
  trace: string;
}

export const LETTERS: ArabicLetter[] = [
  { char: 'ا', name: 'ألف', sound: 'أَ', word: 'أَسَد', emoji: '🦁', trace: 'خط مستقيم من فوق لتحت' },
  { char: 'ب', name: 'باء', sound: 'بَ', word: 'بَطة', emoji: '🦆', trace: 'نقطة تحت وفيها بطن صغيرة' },
  { char: 'ت', name: 'تاء', sound: 'تَ', word: 'تُفاحة', emoji: '🍎', trace: 'زي الباء ونقطتين فوق' },
  { char: 'ث', name: 'ثاء', sound: 'ثَ', word: 'ثَعلب', emoji: '🦊', trace: 'زي التاء وتلات نقط فوق' },
  { char: 'ج', name: 'جيم', sound: 'جَ', word: 'جَمل', emoji: '🐪', trace: 'بطن من تحت ونقطة في النص' },
  { char: 'ح', name: 'حاء', sound: 'حَ', word: 'حِصان', emoji: '🐴', trace: 'زي الجيم من غير نقطة' },
  { char: 'خ', name: 'خاء', sound: 'خَ', word: 'خَروف', emoji: '🐑', trace: 'زي الحاء ونقطة فوق' },
  { char: 'د', name: 'دال', sound: 'دَ', word: 'دَجاجة', emoji: '🐔', trace: 'مثلث صغير قاعد على السطر' },
  { char: 'ذ', name: 'ذال', sound: 'ذَ', word: 'ذِئب', emoji: '🐺', trace: 'زي الدال ونقطة فوق' },
  { char: 'ر', name: 'راء', sound: 'رَ', word: 'رِيشة', emoji: '🪶', trace: 'خط بسيط ينزل تحت السطر' },
  { char: 'ز', name: 'زاي', sound: 'زَ', word: 'زَرافة', emoji: '🦒', trace: 'زي الراء ونقطة فوق' },
  { char: 'س', name: 'سين', sound: 'سَ', word: 'سَمكة', emoji: '🐟', trace: 'تلات سنون صغيرة' },
  { char: 'ش', name: 'شين', sound: 'شَ', word: 'شَمس', emoji: '☀️', trace: 'زي السين وتلات نقط فوق' },
  { char: 'ص', name: 'صاد', sound: 'صَ', word: 'صَقر', emoji: '🦅', trace: 'بطن كبيرة وفيها سن' },
  { char: 'ض', name: 'ضاد', sound: 'ضَ', word: 'ضِفدع', emoji: '🐸', trace: 'زي الصاد ونقطة فوق' },
  { char: 'ط', name: 'طاء', sound: 'طَ', word: 'طائر', emoji: '🐦', trace: 'خط فوق ومربع تحته' },
  { char: 'ظ', name: 'ظاء', sound: 'ظَ', word: 'ظَبي', emoji: '🦌', trace: 'زي الطاء ونقطة فوق' },
  { char: 'ع', name: 'عين', sound: 'عَ', word: 'عِنب', emoji: '🍇', trace: 'دائرة مفتوحة من فوق' },
  { char: 'غ', name: 'غين', sound: 'غَ', word: 'غَيمة', emoji: '☁️', trace: 'زي العين ونقطة فوق' },
  { char: 'ف', name: 'فاء', sound: 'فَ', word: 'فيل', emoji: '🐘', trace: 'دائرة صغيرة وفوقها خط' },
  { char: 'ق', name: 'قاف', sound: 'قَ', word: 'قَمر', emoji: '🌙', trace: 'زي الفاء ونقطتين فوق' },
  { char: 'ك', name: 'كاف', sound: 'كَ', word: 'كِتاب', emoji: '📖', trace: 'خط طويل وفي نصه زاوية' },
  { char: 'ل', name: 'لام', sound: 'لَ', word: 'لَيمون', emoji: '🍋', trace: 'خط طويل بينزل تحت السطر' },
  { char: 'م', name: 'ميم', sound: 'مَ', word: 'مَوز', emoji: '🍌', trace: 'دائرة مقفولة وذيل صغير' },
  { char: 'ن', name: 'نون', sound: 'نَ', word: 'نَحلة', emoji: '🐝', trace: 'نص داير ونقطة فوق' },
  { char: 'ه', name: 'هاء', sound: 'هَ', word: 'هَرَم', emoji: '🔺', trace: 'دائرة صغيرة ليها شكل تاني في النص' },
  { char: 'و', name: 'واو', sound: 'وَ', word: 'وَردة', emoji: '🌹', trace: 'زي حرف u انجليزي' },
  { char: 'ي', name: 'ياء', sound: 'يَ', word: 'يَد', emoji: '✋', trace: 'سن صغيرة وتنزل تحت السطر' },
];

export const LETTER_STEPS = [
  'بُصّي على الحرف',
  'قولي صوته',
  'اكتبيه في الهوا بإيدك',
  'اكتبيه في الكشكول',
  'صوّريه بالكاميرا',
];

export const SENTENCES_GRADE1 = [
  'أنا أُحِبُّ رَبِّي.',
  'كانَ القِطُّ نائِماً.',
  'ذَهَبَ عَلِيٌّ إلى المَدرَسة.',
  'لَعِبَتْ منى في الحَديقة.',
  'الوَردةُ جَميلةٌ.',
  'قَرَأتُ كِتابي.',
  'أُمي تُحِبُّني.',
  'الشَّمسُ مُشرِقةٌ.',
];

export const WRITING_WORDS = ['بَاب', 'قَلَم', 'مَاء', 'سَلام', 'نُور', 'أُم'];

/** Simple picture-word choices: pick the word that starts with the letter. */
export function letterChoices(correct: ArabicLetter, all: ArabicLetter[] = LETTERS): ArabicLetter[] {
  const others = all.filter((l) => l.char !== correct.char);
  const shuffled = [...others].sort(() => Math.random() - 0.5).slice(0, 2);
  return [correct, ...shuffled].sort(() => Math.random() - 0.5);
}
