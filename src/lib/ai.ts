/**
 * تصحيح الصور: بيتبعت للسيرفر بتاعنا (Cloudflare Worker) اللي بيفهم الصورة ويرد بمصري.
 * مفيش مفتاح ولا إعدادات من ناحية المستخدم — محتاج نت بس.
 */

export type PhotoKind = 'writing' | 'drawing' | 'math' | 'quran';

export interface PhotoReview {
  ok: boolean;
  stars: number;
  good: string;
  fix: string;
  cheer: string;
  ai: boolean;
}

export interface ReviewInput {
  image: string;
  kind: PhotoKind;
  prompt: string;
  name: string;
  grade: number;
}

const ENDPOINT = 'https://monaya-review.sis-support-eg.workers.dev/review';

const KIND_AR: Record<PhotoKind, string> = {
  writing: 'كتابة',
  drawing: 'رسم أو تلوين',
  math: 'مسائل حساب',
  quran: 'كتابة آية قرآنية',
};

function extractJson(text: string): any {
  const cleaned = text.replace(/```json/gi, '').replace(/```/g, '');
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1) return null;
  try {
    return JSON.parse(cleaned.slice(start, end + 1));
  } catch {
    return null;
  }
}

/** Resize and compress a photo before saving or sending. */
export function compressImage(src: string, max = 1000, quality = 0.82): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(src);
        return;
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });
}

const CHECKS: Record<PhotoKind, string[]> = {
  writing: [
    'بصّي على كل حرف: هل شكله زي اللي في الكتاب؟',
    'الحروف بتمشي من اليمين للشمال، واحدة ورا التانية.',
    'الحرف اللي مش عاجبك امسحيه واكتبيه تاني بالراحة.',
  ],
  math: [
    'عدّي الأرقام بصوت واطي قبل ما تجمعي.',
    'راجعي كل مسألة لوحدها، واحدة واحدة.',
    'المسألة الغلط، اكتبيها تاني تحت وقولي النتيجة بصوت عالي.',
  ],
  drawing: [
    'بصّي على الرسمة: إيه أحلى حاجة فيها؟',
    'زوّدي تفصيلة صغيرة تخلّيها أحلى، زي شمس أو وردة.',
    'لوّني الألوان على الورق من غير ما تطلع بره الرسمة.',
  ],
  quran: [
    'اقري الآية بصوت عالي أول مرة، وبعدها اكتبيها.',
    'راجعي كل كلمة مع المصحف، من اليمين للشمال.',
    'الكلمة الناقصة كمّليها واقري الآية تاني في الآخر.',
  ],
};

/** Help when the net is down: a short, true checklist she can do alone. */
export function localReview(kind: PhotoKind, name: string): PhotoReview {
  return {
    ok: false,
    ai: false,
    stars: 2,
    good: `برافو يا ${name}، كتبتي وورّيتيني شغلك 💗`,
    fix: CHECKS[kind].join(' '),
    cheer: `جرّبي الحاجة اللي فوق، وبعدها صوّريها تاني وأنا أشوفها يا ${name}.`,
  };
}

const PROMPT = (i: ReviewInput) => `المطلوب منها في الصورة: ${i.prompt}
نوع الصورة: ${KIND_AR[i.kind]}.
اسمها ${i.name}، عندها ٧ سنين، أولى ابتدائي.

شوفي الصورة كويس واقري كل كلمة وكل رقم زي ما هو مكتوب، وبعدين قارني:
- في الكتابة: الحرف ناقص ولا زيادة؟ النقط صح؟ الحرف في اتجاهه؟ الكلمة ناقصة حرف؟
- في الحساب: الرقم ده كام؟ والنتيجة اللي كتبتها كام؟ والصح كام؟
fix لازم يسمّي الغلط بالظبط: «كلمة كذا ناقصة حرف»، «المسألة كذا بتساوي كذا مش كذا». ممنوع تقولي «كله صح» غير لو قريتي كل حاجة ولقيتيها صح فعلاً.

اكتبي الرد كأنك ماشا صاحبتها قاعدة جنبها، مصري بلدي بسيط:
- good: حاجة حلوة واحدة بس، ٦ كلمات على الأقصى.
- fix: غلطة واحدة بس والصح بتاعها، ١٤ كلمة على الأقصى.
- cheer: تشجيع قصير، ٦ كلمات على الأقصى.
- كلام مصري بس: «برافو» مش «أحسنتِ»، «تسلم إيدك» مش «شكرًا»، «شاطرة» مش «ممتازة».
- لو الصورة نفسها مش واضحة قوليها في fix واطلبي صورة تانية.
- ناديها باسمها مرة واحدة على الأقصى، ومتخترعيش ألقاب.

ردّي JSON بس بالمفاتيح: stars (رقم من ١ لـ ٥)، good، fix، cheer`;

export async function reviewPhoto(input: ReviewInput): Promise<PhotoReview> {
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        image: input.image.split(',')[1] || '',
        prompt: PROMPT(input),
        max_tokens: 400,
      }),
    });
    if (!res.ok) throw new Error('http-' + res.status);
    const data = (await res.json()) as { ok?: boolean; text?: string };
    const text = String(data.text || '');
    const json = extractJson(text);
    const tidy = (v: unknown) =>
      String(v ?? '')
        .replace(/\b(stars|good|fix|cheer|json)\b\s*[:：]?/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    if (json && (json.good || json.fix)) {
      return {
        ok: true,
        ai: true,
        stars: Math.max(1, Math.min(5, Number(json.stars) || 3)),
        good: tidy(json.good).slice(0, 300),
        fix: tidy(json.fix).slice(0, 300),
        cheer: tidy(json.cheer || 'كمّلي يا ' + input.name + ' 💖').slice(0, 200),
      };
    }
    if (text.trim().length > 10) {
      // مفيش JSON بس فيه كلام مفيد — بنستخدمه بعد تنضيفه من أسماء الحقول
      const cleaned = text
        .replace(/\b(stars|good|fix|cheer)\b\s*[:：]?/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      return {
        ok: true,
        ai: true,
        stars: 3,
        good: cleaned.slice(0, 300),
        fix: '',
        cheer: `كمّلي يا ${input.name} 💖`,
      };
    }
    throw new Error('empty');
  } catch {
    const fallback = localReview(input.kind, input.name);
    return { ...fallback, fix: 'النت مش راضي يشتغل دلوقتي. ' + fallback.fix };
  }
}
