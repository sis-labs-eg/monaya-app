/** Egyptian-Arabic friendly lines. Short, warm, always with the girl's name. */
export function greeting(name: string, hour = new Date().getHours()): string {
  if (hour < 12) return `صباح الفل يا ${name} 🌸`;
  if (hour < 17) return `إزيك يا ${name}؟ 🌷`;
  return `مساء السكر يا ${name} ✨`;
}

export const praise = [
  'برافو عليكي يا {name}! إنتي شاطرة أوي 💖',
  'يا سلام يا {name}! عملتيها صح 🎉',
  'إنتي نجمة يا {name} ⭐',
  'حلو أوي يا {name}، كمّلي كده 🌸',
  'ماشاء الله عليكي يا {name} 💗',
];

export const tryAgain = [
  'قربتي أوي يا {name}، جرّبي تاني 💪',
  'معلش يا {name}، الغلط بيعلّمنا. جرّبي كمان مرة 🌷',
  'إنتي قدها يا {name}، فكري شوية وجرّبي 🎈',
  'مش مشكلة يا {name}، خلينا نشوفها سوا 💕',
];

export const welcomes = [
  'أنا مُنايا، صحبتك. هنلعب ونتعلم سوا يا {name} 💖',
  'يلا يا {name}، عندنا حاجات حلوة النهاردة 🌸',
  'أنا مبسوطة إنك جيتي يا {name} ✨',
];

export const moods: { emoji: string; label: string; say: string }[] = [
  { emoji: '😄', label: 'مبسوطة', say: 'الحمد لله يا {name}، مبسوطة كده حلو أوي 💖' },
  { emoji: '🙂', label: 'كويسة', say: 'تمام يا {name}، ويومك يبقى أحلى وأحلى 🌸' },
  { emoji: '😴', label: 'تعبانة', say: 'خدي راحة شوية يا {name}، وأنا هساعدك 💗' },
  { emoji: '😢', label: 'زعلانة', say: 'تعالي أحضنك يا {name}. إنتي قوية وأنا معاكي 💕' },
];

export function pick(list: string[], fallback = ''): string {
  if (!list.length) return fallback;
  return list[Math.floor(Math.random() * list.length)];
}

export function fill(text: string, name: string): string {
  return text.replaceAll('{name}', name);
}

export const timeOfDayPlan = (hour = new Date().getHours()): string => {
  if (hour < 12) return 'الصبح بنذاكر شوية ونسمع قرآن';
  if (hour < 16) return 'بعد المدرسة بنرتاح وبنغدى';
  if (hour < 19) return 'العصر واجب ومذاكرة';
  return 'بالليل قرآن وحكاية قبل النوم';
};
