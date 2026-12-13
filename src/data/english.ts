export interface EnglishWord {
  letter: string;
  word: string;
  ar: string;
  emoji: string;
}

export const ALPHABET: EnglishWord[] = [
  { letter: 'A', word: 'Apple', ar: 'تفاحة', emoji: '🍎' },
  { letter: 'B', word: 'Ball', ar: 'كورة', emoji: '⚽' },
  { letter: 'C', word: 'Cat', ar: 'قطة', emoji: '🐱' },
  { letter: 'D', word: 'Dog', ar: 'كلب', emoji: '🐶' },
  { letter: 'E', word: 'Egg', ar: 'بيضة', emoji: '🥚' },
  { letter: 'F', word: 'Fish', ar: 'سمكة', emoji: '🐟' },
  { letter: 'G', word: 'Goat', ar: 'عنزة', emoji: '🐐' },
  { letter: 'H', word: 'Hand', ar: 'يد', emoji: '✋' },
  { letter: 'I', word: 'Ice', ar: 'تلج', emoji: '🧊' },
  { letter: 'J', word: 'Juice', ar: 'عصير', emoji: '🧃' },
  { letter: 'K', word: 'Key', ar: 'مفتاح', emoji: '🔑' },
  { letter: 'L', word: 'Lion', ar: 'أسد', emoji: '🦁' },
  { letter: 'M', word: 'Moon', ar: 'قمر', emoji: '🌙' },
  { letter: 'N', word: 'Nose', ar: 'أنف', emoji: '👃' },
  { letter: 'O', word: 'Orange', ar: 'برتقالة', emoji: '🍊' },
  { letter: 'P', word: 'Pen', ar: 'قلم', emoji: '🖊️' },
  { letter: 'Q', word: 'Queen', ar: 'ملكة', emoji: '👑' },
  { letter: 'R', word: 'Rabbit', ar: 'أرنب', emoji: '🐰' },
  { letter: 'S', word: 'Sun', ar: 'شمس', emoji: '☀️' },
  { letter: 'T', word: 'Tree', ar: 'شجرة', emoji: '🌳' },
  { letter: 'U', word: 'Umbrella', ar: 'شمسية', emoji: '☂️' },
  { letter: 'V', word: 'Van', ar: 'عربية', emoji: '🚐' },
  { letter: 'W', word: 'Water', ar: 'ميه', emoji: '💧' },
  { letter: 'X', word: 'Box', ar: 'صندوق', emoji: '📦' },
  { letter: 'Y', word: 'Yellow', ar: 'أصفر', emoji: '💛' },
  { letter: 'Z', word: 'Zebra', ar: 'حمار وحشي', emoji: '🦓' },
];

export const COLOR_WORDS = [
  { word: 'Pink', ar: 'بينك', color: '#ff7eb3' },
  { word: 'Red', ar: 'أحمر', color: '#ff5a5a' },
  { word: 'Blue', ar: 'أزرق', color: '#5a9bff' },
  { word: 'Yellow', ar: 'أصفر', color: '#ffd93d' },
  { word: 'Green', ar: 'أخضر', color: '#5cc98d' },
  { word: 'Purple', ar: 'موف', color: '#b783f0' },
  { word: 'Orange', ar: 'برتقالي', color: '#ffa552' },
  { word: 'White', ar: 'أبيض', color: '#f7f7f7' },
];

export const NUMBERS_EN = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

export const PHRASES = [
  { en: 'Good morning', ar: 'صباح الخير' },
  { en: 'Thank you', ar: 'شكرًا' },
  { en: 'How are you?', ar: 'إزيك؟' },
  { en: 'My name is Monaya', ar: 'اسمي مُنايا' },
  { en: 'I am seven years old', ar: 'عندي سبع سنين' },
  { en: 'Please', ar: 'لو سمحت' },
  { en: 'I love you', ar: 'أنا بحبك' },
  { en: 'Good night', ar: 'تصبح على خير' },
];
