import { LanguageLayout } from '../types/typing';

export const ENGLISH_WORDS: string[] = [
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'it',
  'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at', 'this',
  'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she', 'or',
  'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what', 'so',
  'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me', 'when',
  'make', 'can', 'like', 'time', 'no', 'just', 'him', 'know', 'take', 'people',
  'into', 'year', 'your', 'good', 'some', 'could', 'them', 'see', 'other', 'than',
  'then', 'now', 'look', 'only', 'come', 'its', 'over', 'think', 'also', 'back',
  'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way', 'even',
  'new', 'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us', 'great',
  'between', 'need', 'large', 'often', 'hand', 'high', 'place', 'hold', 'turn', 'still',
  'world', 'next', 'below', 'while', 'might', 'close', 'night', 'real', 'life', 'few',
  'north', 'open', 'seem', 'together', 'white', 'begin', 'got', 'walk', 'example', 'ease',
  'paper', 'group', 'always', 'music', 'those', 'both', 'mark', 'book', 'letter', 'until',
  'mile', 'river', 'care', 'second', 'enough', 'plain', 'usual', 'young', 'ready', 'above',
  'ever', 'red', 'list', 'though', 'feel', 'talk', 'bird', 'soon', 'body', 'family',
  'direct', 'leave', 'song', 'measure', 'door', 'product', 'short', 'class', 'wind', 'question',
  'happen', 'complete', 'ship', 'area', 'half', 'rock', 'order', 'fire', 'south', 'problem',
  'piece', 'told', 'knew', 'pass', 'since', 'top', 'whole', 'king', 'space', 'heard',
  'best', 'hour', 'better', 'true', 'during', 'hundred', 'five', 'remember', 'step', 'early',
  'west', 'ground', 'interest', 'reach', 'fast', 'verb', 'sing', 'listen', 'table', 'travel',
  'less', 'morning', 'simple', 'several', 'vowel', 'toward', 'pattern', 'slow', 'center', 'love',
  'person', 'money', 'serve', 'appear', 'road', 'map', 'rain', 'rule', 'govern', 'pull',
  'cold', 'notice', 'voice', 'power', 'town', 'fine', 'drive', 'lead', 'cry', 'dark',
  'machine', 'note', 'wait', 'plan', 'figure', 'star', 'box', 'field', 'rest', 'correct',
  'able', 'pound', 'done', 'beauty', 'stood', 'contain', 'front', 'teach', 'week', 'final',
  'gave', 'green', 'quick', 'develop', 'ocean', 'warm', 'free', 'minute', 'strong', 'special',
  'mind', 'behind', 'clear', 'tail', 'produce', 'fact', 'street', 'inch', 'multiply', 'nothing',
  'course', 'stay', 'wheel', 'full', 'force', 'blue', 'object', 'decide', 'surface', 'deep',
  'moon', 'island', 'foot', 'system', 'busy', 'test', 'record', 'boat', 'common', 'gold',
  'possible', 'plane', 'stead', 'dry', 'wonder', 'laugh', 'thousand', 'ago', 'ran', 'check',
  'game', 'shape', 'hot', 'miss', 'brought', 'heat', 'snow', 'bring', 'yes', 'distant',
  'fill', 'east', 'paint', 'language', 'among', 'speed', 'focus', 'rhythm', 'keyboard', 'typing',
  'practice', 'finger', 'smooth', 'flow', 'craft', 'bright', 'silent', 'energy', 'spark', 'pixel',
  'logic', 'cloud', 'frame', 'build', 'design', 'clean', 'modern', 'sharp', 'swift', 'exact',
  'quilt', 'zebra', 'vivid', 'jazz', 'quartz', 'zephyr', 'vortex', 'jockey', 'fizz', 'oxygen',
];

export const ENGLISH_QUOTES: { text: string; author: string }[] = [
  {
    text: 'The secret of getting ahead is getting started. The secret of getting started is breaking your complex overwhelming tasks into small manageable tasks, and starting on the first one.',
    author: 'Mark Twain',
  },
  {
    text: 'Simplicity is prerequisite for reliability. Good design is as little design as possible, leaving room for clarity, speed, and focus.',
    author: 'Edsger W. Dijkstra',
  },
  {
    text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit built through steady, deliberate practice every single day.',
    author: 'Will Durant',
  },
  {
    text: 'First, solve the problem. Then, write the code. Clean thought always produces cleaner motion, whether on a keyboard or on paper.',
    author: 'John Johnson',
  },
  {
    text: 'Slow is smooth, and smooth is fast. Focus first on striking every key with calm accuracy, and effortless speed will naturally follow.',
    author: 'Touch Typing Maxim',
  },
  {
    text: 'Technology is best when it brings people together and removes friction between human thought and creative expression.',
    author: 'Matt Mullenweg',
  },
  {
    text: 'In the middle of difficulty lies opportunity. Every mistyped character is simply feedback guiding your muscle memory toward precision.',
    author: 'Albert Einstein',
  },
  {
    text: 'Do not watch the clock; do what it does. Keep going with steady rhythm, relaxed shoulders, and eyes fixed gently ahead of the cursor.',
    author: 'Sam Levenson',
  },
];

/**
 * Curated Myanmar Unicode words using standard Myanmar3 single-keystroke characters.
 */
export const MYANMAR_WORDS: string[] = [
  'က', 'ခ', 'င', 'စ', 'ဆ', 'တ', 'ထ', 'န', 'ပ', 'ဖ',
  'ဘ', 'မ', 'ယ', 'လ', 'သ', 'ဟ', 'အ', 'ကလေး', 'စာ', 'စာအုပ်',
  'မေမေ', 'ဖေဖေ', 'အမေ', 'အဖေ', 'ကောင်း', 'နေကောင်း', 'လာ', 'သွား', 'စား', 'သောက်',
  'အိမ်', 'လမ်း', 'ပန်း', 'မိုး', 'နေ', 'လ', 'ရေ', 'လေ', 'မီး', 'မြေ',
  'ကျောင်း', 'ဆရာ', 'တပည့်', 'သူငယ်ချင်း', 'မိတ်ဆွေ', 'အလုပ်', 'အချိန်', 'နေ့', 'ည', 'မနက်',
  'ညနေ', 'စကား', 'အသံ', 'စိတ်', 'အား', 'ကမ္ဘာ', 'မြန်မာ', 'ဘာသာ', 'စာပေ', 'ပညာ',
  'သတင်း', 'စာစီ', 'လက်ကွက်', 'အမြန်', 'မှန်ကန်', 'တိကျ', 'လေ့ကျင့်', 'တိုးတက်', 'အောင်မြင်', 'ပျော်ရွှင်',
  'ချစ်ခင်', 'ငြိမ်းချမ်း', 'လှပ', 'သန့်ရှင်း', 'အေးချမ်း', 'နွေးထွေး', 'တောက်ပ', 'ကြယ်', 'တိမ်', 'တောင်',
  'ပင်လယ်', 'မြစ်', 'သစ်ပင်', 'အသီး', 'အပွင့်', 'ငှက်', 'ငါး', 'ခွေး', 'ကြောင်', 'ဆင်',
];

export const MYANMAR_QUOTES: { text: string; author: string }[] = [
  {
    text: 'နေ့စဉ် ပုံမှန် လေ့ကျင့်ခြင်းသည် လက်ကွက် ကျွမ်းကျင်မှု နှင့် အမြန်နှုန်း တိုးတက်စေရန် အကောင်းဆုံး နည်းလမ်း ဖြစ်ပါသည်။',
    author: 'KeyFlow Myanmar',
  },
  {
    text: 'မှန်ကန်မှုကို အရင် ဦးစားပေး၍ ဖြည်းဖြည်း နှင့် မှန်မှန် ရိုက်ပါ။ အမြန်နှုန်းသည် အလိုအလျောက် တိုးတက်လာပါမည်။',
    author: 'Touch Typing Guide',
  },
  {
    text: 'ပညာသည် လူသားတိုင်းအတွက် အဖိုးတန်ဆုံး ရတနာ ဖြစ်ပြီး စာဖတ်ခြင်း နှင့် စာရေးခြင်းသည် ဉာဏ်ပညာကို တိုးပွားစေသည်။',
    author: 'မြန်မာ စကားပုံ',
  },
  {
    text: 'စိတ်ရှည် သည်းခံ၍ ကြိုးစား အားထုတ်သူသည် မိမိ ရည်မှန်းချက် ပန်းတိုင်သို့ မုချ ရောက်ရှိနိုင်ပါသည်။',
    author: 'မြန်မာ ဆိုရိုးစကား',
  },
];

const PUNCTUATION_ENDINGS = ['.', ',', '.', ',', ';', '!', '?'];
const MY_PUNCTUATION = ['၊', '။'];

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateSpeedTestText(options: {
  subMode: 'time' | 'words' | 'quotes' | 'custom';
  wordCount: number;
  timeSeconds: number;
  language: LanguageLayout;
  includePunctuation: boolean;
  includeNumbers: boolean;
  customText?: string;
}): { text: string; author?: string } {
  const { subMode, wordCount, timeSeconds, language, includePunctuation, includeNumbers, customText } = options;

  if (subMode === 'custom') {
    const cleaned = (customText ?? '')
      .slice(0, 5000)
      .replace(/\r?\n+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return {
      text: cleaned || 'Paste or write your own custom paragraph above to start practicing right away.',
    };
  }

  if (subMode === 'quotes') {
    const pool = language === 'my' ? MYANMAR_QUOTES : ENGLISH_QUOTES;
    const chosen = pickRandom(pool);
    return { text: chosen.text, author: chosen.author };
  }

  // Time mode generates plenty of words so fast typists never run out
  const targetCount =
    subMode === 'time'
      ? Math.max(85, Math.ceil((timeSeconds / 60) * 160))
      : wordCount;

  const dictionary = language === 'my' ? MYANMAR_WORDS : ENGLISH_WORDS;
  const words: string[] = [];
  let capitalizeNext = includePunctuation && language === 'en';

  for (let i = 0; i < targetCount; i++) {
    // Inject a number ~12% of the time if enabled
    if (includeNumbers && i > 0 && Math.random() < 0.13) {
      const num = Math.floor(Math.random() * 999) + 1;
      if (language === 'my') {
        const myDigits = '၀၁၂၃၄၅၆၇၈၉';
        words.push(
          String(num)
            .split('')
            .map((d) => myDigits[Number(d)])
            .join('')
        );
      } else {
        words.push(String(num));
      }
      continue;
    }

    let word = pickRandom(dictionary);
    // Avoid immediate duplicate word
    if (words.length > 0 && words[words.length - 1].toLowerCase().replace(/[.,;!?]/g, '') === word) {
      word = pickRandom(dictionary);
    }

    if (includePunctuation && language === 'en') {
      if (capitalizeNext) {
        word = word.charAt(0).toUpperCase() + word.slice(1);
        capitalizeNext = false;
      }
      if (i > 1 && i < targetCount - 1 && Math.random() < 0.18) {
        const p = pickRandom(PUNCTUATION_ENDINGS);
        word = `${word}${p}`;
        if (p === '.' || p === '!' || p === '?') {
          capitalizeNext = true;
        }
      } else if (i === targetCount - 1) {
        word = `${word}.`;
      }
    } else if (includePunctuation && language === 'my') {
      if (i > 2 && i < targetCount - 1 && Math.random() < 0.16) {
        word = `${word}${pickRandom(MY_PUNCTUATION)}`;
      } else if (i === targetCount - 1) {
        word = `${word}။`;
      }
    }

    words.push(word);
  }

  return { text: words.join(' ') };
}

/**
 * Generates an adaptive practice text targeting specific weak or slow keys (Keybr-style).
 */
export function generateWeakKeyText(
  targetKeys: string[],
  language: LanguageLayout,
  wordCount = 30
): string {
  const cleanTargets = targetKeys
    .map((k) => k.trim())
    .filter((k) => k.length === 1 && k !== ' ');

  const fallbackKeys =
    language === 'my' ? ['က', 'တ', 'န', 'မ', 'ပ'] : ['e', 't', 'a', 'r', 's'];
  const activeTargets = cleanTargets.length > 0 ? cleanTargets : fallbackKeys;

  const dictionary = language === 'my' ? MYANMAR_WORDS : ENGLISH_WORDS;

  // Score dictionary words by how many target keys they contain
  const scored = dictionary
    .map((word) => {
      const lower = word.toLowerCase();
      let score = 0;
      for (const tk of activeTargets) {
        if (lower.includes(tk.toLowerCase())) {
          score += 2;
        }
      }
      return { word, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  const highScorePool = scored.slice(0, Math.max(25, Math.floor(scored.length * 0.5))).map((s) => s.word);

  // Also synthesize short focused drills for rare keys (like q, z, x, j, or Myanmar tone marks)
  const syntheticDrills: string[] = [];
  if (language === 'en') {
    const vowels = ['a', 'e', 'i', 'o', 'u'];
    for (const tk of activeTargets) {
      if (/[a-z]/i.test(tk)) {
        const k = tk.toLowerCase();
        const v1 = pickRandom(vowels);
        const v2 = pickRandom(vowels);
        syntheticDrills.push(`${k}${v1}${k}${v2}`, `${v1}${k}${v2}${k}`);
      }
    }
  }

  const words: string[] = [];
  for (let i = 0; i < wordCount; i++) {
    if (highScorePool.length > 0 && (Math.random() < 0.85 || syntheticDrills.length === 0)) {
      let candidate = pickRandom(highScorePool);
      if (words.length > 0 && words[words.length - 1] === candidate && highScorePool.length > 1) {
        candidate = pickRandom(highScorePool);
      }
      words.push(candidate);
    } else if (syntheticDrills.length > 0) {
      words.push(pickRandom(syntheticDrills));
    } else {
      words.push(pickRandom(dictionary));
    }
  }

  return words.join(' ');
}
