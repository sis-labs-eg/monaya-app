/**
 * Egyptian-Arabic speech layer.
 *
 * The phone voice (Samsung/Google/Huawei) usually reads Arabic with fusha
 * vowels. The files in src/data/egyptian/ are an Egyptian lemma corpus
 * (downloaded from the Egyptian frequency dictionary project) with its
 * diacritics. Before we speak, every word that exists in that corpus gets its
 * Egyptian diacritics, and fusha words get their Egyptian equivalent.
 */

import PRON from '../data/egyptian/pron.json';

const PRON_MAP = PRON as Record<string, string>;

/** The girl's name must always be "mu-na-ya", never "ma-na-ya". */
export const NAME_SPOKEN = 'مُنَايَا';
const NAME_BARE = 'منايا';
const NAME_OLD = ['منية', 'منيّه', 'منيه'];

/** Fusha word -> Egyptian word, applied to spoken text only. */
const WORDS: Record<string, string> = {
  الآن: 'دلوقتي',
  الان: 'دلوقتي',
  ماذا: 'إيه',
  لماذا: 'ليه',
  كيف: 'إزاي',
  هذا: 'ده',
  هذه: 'دي',
  هؤلاء: 'دول',
  ذلك: 'ده',
  الذي: 'اللي',
  التي: 'اللي',
  الذين: 'اللي',
  اللاتي: 'اللي',
  لكن: 'بس',
  أيضا: 'كمان',
  أيضاً: 'كمان',
  جدا: 'أوي',
  جداً: 'أوي',
  جيد: 'كويس',
  جيدة: 'كويسة',
  حسنا: 'طيب',
  حسناً: 'طيب',
  نعم: 'أيوه',
  كلا: 'لأ',
  أريد: 'عايزة',
  نريد: 'عايزين',
  يجب: 'لازم',
  ينبغي: 'لازم',
  أنت: 'إنتي',
  أنتم: 'إنتوا',
  نحن: 'إحنا',
  ليس: 'مش',
  ليست: 'مش',
  إذن: 'يبقى',
  ربما: 'يمكن',
  كثيرا: 'كتير',
  كثيراً: 'كتير',
  قليلا: 'شوية',
  قليلاً: 'شوية',
  أفضل: 'أحسن',
  ممتاز: 'تمام',
  صحيح: 'صح',
  خطأ: 'غلط',
  ماء: 'ميه',
  طعام: 'أكل',
  جميل: 'حلو',
  جميلة: 'حلوة',
  فتاة: 'بنت',
  أصدقاء: 'صحاب',
  صديق: 'صاحب',
  سيارة: 'عربية',
  حاسوب: 'كمبيوتر',
};

/** Hand-checked Cairene vowels for the words the app uses most. */
const OVERRIDES: Record<string, string> = {
  'النهاردة': 'النَّهارْدَه',
  'النهارده': 'النَّهارْدَه',
  'حاسة': 'حاسَّة',
  'عايزة': 'عايْزة',
  'عايز': 'عايِز',
  'أوي': 'أَوي',
  'كويس': 'كُوَيِّس',
  'شوية': 'شُوَيَّة',
  'دلوقتي': 'دِلْوَقْتي',
  'إزاي': 'إِزّاي',
  'ازاي': 'إِزّاي',
  'أيوه': 'أَيُوَه',
  'خلاص': 'خَلاص',
  'معلش': 'مَعْلِش',
  'برافو': 'بَرافو',
  'تمام': 'تَمام',
  'مبسوطة': 'مَبْسوطة',
  'زعلانة': 'زَعْلانة',
  'تعبانة': 'تِعْبانة',
  'فخورة': 'فَخورة',
  'شاطرة': 'شاطْرة',
  'نجمة': 'نَجْمة',
  'يلا': 'يَلّا',
  'تاني': 'تاني',
  'كمان': 'كَمان',
  'قوي': 'قَوِيّ',
  'قوية': 'قَوِيّة',
  'ميه': 'مَيَّة',
  'جرّبي': 'جَرّبي',
  'جرّب': 'جَرّب',
  'خلّصتي': 'خَلّصْتي',
  'خلّصنا': 'خَلّصْنا',
  'عملتيها': 'عَمَلْتيها',
  'إنتي': 'إِنْتي',
  'انتي': 'إِنْتي',
  'إحنا': 'إِحْنا',
  'هنتكلم': 'هَنِتْكَلِّم',
  'هنتعلم': 'هَنِتْعَلِّم',
  'هنذاكر': 'هَنِذاكِر',
  'هساعدك': 'هَساعْدَك',
  'معاكي': 'مَعاكي',
  'عليكي': 'عَليكي',
  'عندك': 'عَنْدَك',
  'بيكي': 'بِيكي',
  'لكي': 'لِيكي',
  'فيكي': 'فِيكي',
  'بصّي': 'بُصّي',
  'دوسي': 'دوسي',
  'قوليلي': 'قوليلي',
  'اكتبي': 'اكْتبي',
  'اقري': 'اقْري',
  'اسمعي': 'اسْمَعي',
  'ردّدي': 'رَدّدي',
  'صوّري': 'صَوّري',
  'لوّني': 'لَوّني',
  'ارسمي': 'ارْسمي',
  'العبي': 'العَبي',
  'دقيقة': 'دَقيقة',
  'دقايق': 'دَقايِق',
  'نجوم': 'نُجوم',
  'مهمة': 'مِهْمّة',
  'مهام': 'مَهام',
  'تقرير': 'تَقْرير',
  'صور': 'صُوَر',
  'كتابة': 'كِتابة',
  'حرف': 'حَرْف',
  'حروف': 'حُروف',
  'كلمة': 'كِلْمة',
  'كلمات': 'كِلْمات',
  'مسألة': 'مَسْألة',
  'مسائل': 'مَسائِل',
  'أرقام': 'أَرْقام',
  'حساب': 'حِساب',
  'درس': 'دَرْس',
  'مذاكرة': 'مُذاكَرة',
  'كتاب': 'كِتاب',
  'كشكول': 'كَشْكول',
  'قلم': 'قَلَم',
};

/** Fusha phrases -> Egyptian phrases. Longer phrases first. */
const PHRASES: [RegExp, string][] = [
  [/هل\s+تريدين/g, 'عايزة'],
  [/هل\s+تريد/g, 'عايز'],
  [/هل\s+/g, ''],
  [/ما\s+هو/g, 'إيه'],
  [/ما\s+هي/g, 'إيه'],
  [/من\s+فضلك/g, 'لو سمحتي'],
  [/لا\s+أعرف/g, 'معرفش'],
  [/أنا\s+لا\s+أعرف/g, 'أنا معرفش'],
  [/إن\s+شاء\s+الله/g, 'إن شاء الله'],
];

const DIACRITICS = /[\u064B-\u0652\u0670\u0640]/;
const NAME_RE = new RegExp(`${NAME_BARE}|${NAME_OLD.join('|')}`, 'g');

const EMOJI =
  /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{20E3}]/gu;

export function stripDiacritics(word: string): string {
  return word.replace(/[\u064B-\u0652\u0670\u0640]/g, '');
}

/** True when the corpus knows this Egyptian word and gives it vowels. */
export function egyptianVowels(word: string): string | null {
  return PRON_MAP[stripDiacritics(word)] ?? null;
}

/**
 * Turn any mixed text into Egyptian-Arabic speech text:
 * - remove emoji and symbols the voice would read out loud
 * - swap fusha words for Egyptian ones
 * - put the Egyptian diacritics from the bundled corpus on each word
 * - say the name with damma: مُنَايَا
 */
export function forSpeech(text: string): string {
  let out = text.replace(EMOJI, ' ').replace(/[«»"]/g, ' ');

  for (const [re, rep] of PHRASES) out = out.replace(re, rep);
  out = out.replace(NAME_RE, NAME_SPOKEN);

  const words = out.split(/(\s+)/);
  const spoken = words.map((token) => {
    if (!token.trim()) return token;
    const clean = token.replace(/[.,!?؟،؛:()\[\]…ـ]/g, '').trim();
    if (!clean) return token;
    if (/[\u0600-\u06FF]/.test(clean)) {
      if (clean === NAME_SPOKEN) return token;
      if (DIACRITICS.test(clean)) return token;
      const egy = WORDS[clean] ?? OVERRIDES[clean];
      if (egy) return token.replace(clean, egy);
      const voweled = PRON_MAP[clean];
      if (voweled) return token.replace(clean, voweled);
      return token;
    }
    return token;
  });

  return spoken.join('').replace(/\s{2,}/g, ' ').replace(/\s+([.,!?؟،])/g, '$1').trim();
}
