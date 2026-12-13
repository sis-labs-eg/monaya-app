/** Photo checking: optional Gemini vision key, friendly fallback without a key. */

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
  key: string;
}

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
  if (start === -1 || end === -1) throw new Error('no-json');
  return JSON.parse(cleaned.slice(start, end + 1));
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
    'لوّلني الألوان على الورق من غير ما تطلع بره الرسمة.',
  ],
  quran: [
    'اقري الآية بصوت عالي أول مرة، وبعدها اكتبيها.',
    'راجعي كل كلمة مع المصحف، من اليمين للشمال.',
    'الكلمة الناقصة كمّليها واقري الآية تاني في الآخر.',
  ],
};

/** Help without an AI key: a short, true checklist the girl can do alone. */
export function localReview(kind: PhotoKind, name: string): PhotoReview {
  const steps = CHECKS[kind];
  return {
    ok: false,
    ai: false,
    stars: 2,
    good: `برافو يا ${name}، كتبتي وورّيتيني شغلك 💗`,
    fix: steps.join(' '),
    cheer: `جرّبي الحاجة اللي فوق، وبعدها صوّريها تاني وأنا أشوفها يا ${name}.`,
  };
}

const PROMPT = (i: ReviewInput) => `أنتِ "مُنايا"، معلمة وصديقة لطفلة اسمها ${i.name}، عندها ٧ سنين، في الصف الأول الابتدائي (أزهري لغات)، ولسه بتتعلم القراءة والكتابة وأساسيات الحساب.

المطلوب منها في الصورة: ${i.prompt}
نوع الصورة: ${KIND_AR[i.kind]}.

انظري للصورة بعناية: هل الكتابة/الرسم صح؟ هل الحروف مكتوبة في اتجاهها الصحيح (من اليمين للشمال)؟ هل الرقم أو النتيجة صحيحة؟ ما الأخطاء بالضبط؟ ما نقاط القوة؟

قواعد الرد:
- اكتبي بالعامية المصرية الحقيقية زي ما المصريين بيتكلموا (مثال: "برافو يا منايا، كتابتك حلوة أوي" و"تعالي نصححها سوا")، بكلام بسيط جدًا لطفلة عندها ٧ سنين، وجمل قصيرة.
- ممنوع تستخدمي الفصحى أو كلام غريب عن العامية.
- ابدئي بكلمة تشجيع حقيقية، ثم ملاحظة واحدة أو اثنتين بس عشان متتلخبطش.
- لو فيه خطأ، اشرحي الفرق ببساطة وقدّمي طريقة تصحيح واحدة واضحة.
- امنعي أي كلام محبط أو مقارنة بأطفال تانيين.
- راعِي إنها بتحب اللون البينك وشخصيات كرتون لطيفة، ومسموح إشارة صغيرة ليهم.
- لو الصورة مش واضحة اكتبي ده في خانة fix واطلبي صورة أوضح.

ردّي JSON فقط بالشكل ده:
{"stars": رقم من 1 إلى 5, "good": "جملة قصيرة عن الحاجة الحلوة", "fix": "جملة أو جملتين عن التصحيح", "cheer": "جملة تشجيع أخيرة باسمها"}`;

export async function reviewPhoto(input: ReviewInput): Promise<PhotoReview> {
  if (!input.key.trim()) return localReview(input.kind, input.name);

  const base64 = input.image.split(',')[1];
  const mime = input.image.slice(5, input.image.indexOf(';')) || 'image/jpeg';

  const body = {
    contents: [
      {
        role: 'user',
        parts: [{ text: PROMPT(input) }, { inline_data: { mime_type: mime, data: base64 } }],
      },
    ],
    generationConfig: { temperature: 0.6, maxOutputTokens: 700 },
  };

  const models = ['gemini-2.5-flash', 'gemini-2.0-flash'];

  for (const model of models) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(input.key.trim())}`,
        { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
      );
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(`api-${res.status}: ${txt.slice(0, 160)}`);
      }
      const data = await res.json();
      const text =
        data?.candidates?.[0]?.content?.parts?.map((p: any) => p?.text ?? '').join('\n') ?? '';
      const json = extractJson(text);
      return {
        ok: true,
        ai: true,
        stars: Math.max(1, Math.min(5, Number(json.stars) || 3)),
        good: String(json.good ?? 'شغل حلو يا ' + input.name).slice(0, 300),
        fix: String(json.fix ?? '').slice(0, 300),
        cheer: String(json.cheer ?? 'كمّلي يا ' + input.name + ' 💖').slice(0, 200),
      };
    } catch {
      /* try the next model */
    }
  }

  const fallback = localReview(input.kind, input.name);
  return { ...fallback, fix: 'النت مش راضي يشتغل دلوقتي. ' + fallback.fix };
}
