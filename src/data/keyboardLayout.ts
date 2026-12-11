import { FingerId, LanguageLayout } from '../types/typing';

export interface KeyDef {
  code: string;
  en: string;
  enShift: string;
  my: string;
  myShift: string;
  finger: FingerId;
  hand: 'left' | 'right' | 'both';
  width?: number; // relative units (1 = standard key)
  label?: string; // display label for special keys
  isSpecial?: boolean;
  hasBump?: boolean; // F and J tactile bumps
}

export const FINGER_INFO: Record<
  FingerId,
  { label: string; shortLabel: string; colorClass: string; badgeBg: string; hex: string }
> = {
  'left-pinky': {
    label: 'Left Pinky',
    shortLabel: 'L Pinky',
    colorClass: 'border-rose-400/60',
    badgeBg: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
    hex: '#fb7185',
  },
  'left-ring': {
    label: 'Left Ring',
    shortLabel: 'L Ring',
    colorClass: 'border-amber-400/60',
    badgeBg: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    hex: '#fbbf24',
  },
  'left-middle': {
    label: 'Left Middle',
    shortLabel: 'L Middle',
    colorClass: 'border-emerald-400/60',
    badgeBg: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    hex: '#34d399',
  },
  'left-index': {
    label: 'Left Index',
    shortLabel: 'L Index',
    colorClass: 'border-sky-400/60',
    badgeBg: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
    hex: '#38bdf8',
  },
  thumb: {
    label: 'Thumb (Space)',
    shortLabel: 'Thumb',
    colorClass: 'border-slate-400/60',
    badgeBg: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
    hex: '#94a3b8',
  },
  'right-index': {
    label: 'Right Index',
    shortLabel: 'R Index',
    colorClass: 'border-indigo-400/60',
    badgeBg: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30',
    hex: '#818cf8',
  },
  'right-middle': {
    label: 'Right Middle',
    shortLabel: 'R Middle',
    colorClass: 'border-emerald-400/60',
    badgeBg: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    hex: '#34d399',
  },
  'right-ring': {
    label: 'Right Ring',
    shortLabel: 'R Ring',
    colorClass: 'border-amber-400/60',
    badgeBg: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    hex: '#fbbf24',
  },
  'right-pinky': {
    label: 'Right Pinky',
    shortLabel: 'R Pinky',
    colorClass: 'border-rose-400/60',
    badgeBg: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
    hex: '#fb7185',
  },
};

/**
 * Standard US QWERTY + Myanmar3 Unicode physical keyboard mapping.
 */
export const KEYBOARD_ROWS: KeyDef[][] = [
  // Row 0: Number row
  [
    { code: 'Backquote', en: '`', enShift: '~', my: 'ၐ', myShift: 'ဎ', finger: 'left-pinky', hand: 'left' },
    { code: 'Digit1', en: '1', enShift: '!', my: '၁', myShift: 'ဍ', finger: 'left-pinky', hand: 'left' },
    { code: 'Digit2', en: '2', enShift: '@', my: '၂', myShift: 'ၒ', finger: 'left-ring', hand: 'left' },
    { code: 'Digit3', en: '3', enShift: '#', my: '၃', myShift: 'ဋ', finger: 'left-middle', hand: 'left' },
    { code: 'Digit4', en: '4', enShift: '$', my: '၄', myShift: 'ၓ', finger: 'left-index', hand: 'left' },
    { code: 'Digit5', en: '5', enShift: '%', my: '၅', myShift: 'ၔ', finger: 'left-index', hand: 'left' },
    { code: 'Digit6', en: '6', enShift: '^', my: '၆', myShift: 'ၕ', finger: 'right-index', hand: 'right' },
    { code: 'Digit7', en: '7', enShift: '&', my: '၇', myShift: 'ရ', finger: 'right-index', hand: 'right' },
    { code: 'Digit8', en: '8', enShift: '*', my: '၈', myShift: 'ဂ', finger: 'right-middle', hand: 'right' },
    { code: 'Digit9', en: '9', enShift: '(', my: '၉', myShift: '(', finger: 'right-ring', hand: 'right' },
    { code: 'Digit0', en: '0', enShift: ')', my: '၀', myShift: ')', finger: 'right-pinky', hand: 'right' },
    { code: 'Minus', en: '-', enShift: '_', my: '-', myShift: '×', finger: 'right-pinky', hand: 'right' },
    { code: 'Equal', en: '=', enShift: '+', my: '=', myShift: '+', finger: 'right-pinky', hand: 'right' },
    { code: 'Backspace', en: '', enShift: '', my: '', myShift: '', finger: 'right-pinky', hand: 'right', width: 1.8, label: 'Bksp', isSpecial: true },
  ],
  // Row 1: Top row
  [
    { code: 'Tab', en: '', enShift: '', my: '', myShift: '', finger: 'left-pinky', hand: 'left', width: 1.4, label: 'Tab', isSpecial: true },
    { code: 'KeyQ', en: 'q', enShift: 'Q', my: 'ဆ', myShift: 'ဈ', finger: 'left-pinky', hand: 'left' },
    { code: 'KeyW', en: 'w', enShift: 'W', my: 'တ', myShift: 'ဝ', finger: 'left-ring', hand: 'left' },
    { code: 'KeyE', en: 'e', enShift: 'E', my: 'န', myShift: 'ဣ', finger: 'left-middle', hand: 'left' },
    { code: 'KeyR', en: 'r', enShift: 'R', my: 'မ', myShift: '၎', finger: 'left-index', hand: 'left' },
    { code: 'KeyT', en: 't', enShift: 'T', my: 'အ', myShift: 'ဤ', finger: 'left-index', hand: 'left' },
    { code: 'KeyY', en: 'y', enShift: 'Y', my: 'ပ', myShift: '၌', finger: 'right-index', hand: 'right' },
    { code: 'KeyU', en: 'u', enShift: 'U', my: 'က', myShift: 'ဥ', finger: 'right-index', hand: 'right' },
    { code: 'KeyI', en: 'i', enShift: 'I', my: 'င', myShift: '၍', finger: 'right-middle', hand: 'right' },
    { code: 'KeyO', en: 'o', enShift: 'O', my: 'သ', myShift: 'ဿ', finger: 'right-ring', hand: 'right' },
    { code: 'KeyP', en: 'p', enShift: 'P', my: 'စ', myShift: 'ဏ', finger: 'right-pinky', hand: 'right' },
    { code: 'BracketLeft', en: '[', enShift: '{', my: 'ဟ', myShift: 'ဧ', finger: 'right-pinky', hand: 'right' },
    { code: 'BracketRight', en: ']', enShift: '}', my: 'ဩ', myShift: 'ဪ', finger: 'right-pinky', hand: 'right' },
    { code: 'Backslash', en: '\\', enShift: '|', my: '၏', myShift: 'ၑ', finger: 'right-pinky', hand: 'right', width: 1.4 },
  ],
  // Row 2: Home row
  [
    { code: 'CapsLock', en: '', enShift: '', my: '', myShift: '', finger: 'left-pinky', hand: 'left', width: 1.7, label: 'Caps', isSpecial: true },
    { code: 'KeyA', en: 'a', enShift: 'A', my: 'ေ', myShift: 'ဗ', finger: 'left-pinky', hand: 'left' },
    { code: 'KeyS', en: 's', enShift: 'S', my: 'ျ', myShift: 'ှ', finger: 'left-ring', hand: 'left' },
    { code: 'KeyD', en: 'd', enShift: 'D', my: 'ိ', myShift: 'ီ', finger: 'left-middle', hand: 'left' },
    { code: 'KeyF', en: 'f', enShift: 'F', my: '်', myShift: '္', finger: 'left-index', hand: 'left', hasBump: true },
    { code: 'KeyG', en: 'g', enShift: 'G', my: 'ါ', myShift: 'ွ', finger: 'left-index', hand: 'left' },
    { code: 'KeyH', en: 'h', enShift: 'H', my: '့', myShift: 'ံ', finger: 'right-index', hand: 'right' },
    { code: 'KeyJ', en: 'j', enShift: 'J', my: 'ြ', myShift: 'ဲ', finger: 'right-index', hand: 'right', hasBump: true },
    { code: 'KeyK', en: 'k', enShift: 'K', my: 'ု', myShift: 'ဒ', finger: 'right-middle', hand: 'right' },
    { code: 'KeyL', en: 'l', enShift: 'L', my: 'ူ', myShift: 'ဓ', finger: 'right-ring', hand: 'right' },
    { code: 'Semicolon', en: ';', enShift: ':', my: 'း', myShift: 'ဂ', finger: 'right-pinky', hand: 'right' },
    { code: 'Quote', en: "'", enShift: '"', my: 'ဒ', myShift: 'ဓ', finger: 'right-pinky', hand: 'right' },
    { code: 'Enter', en: '', enShift: '', my: '', myShift: '', finger: 'right-pinky', hand: 'right', width: 2.1, label: 'Enter', isSpecial: true },
  ],
  // Row 3: Bottom row
  [
    { code: 'ShiftLeft', en: '', enShift: '', my: '', myShift: '', finger: 'left-pinky', hand: 'left', width: 2.2, label: 'Shift', isSpecial: true },
    { code: 'KeyZ', en: 'z', enShift: 'Z', my: 'ဖ', myShift: 'ဇ', finger: 'left-pinky', hand: 'left' },
    { code: 'KeyX', en: 'x', enShift: 'X', my: 'ထ', myShift: 'ဌ', finger: 'left-ring', hand: 'left' },
    { code: 'KeyC', en: 'c', enShift: 'C', my: 'ခ', myShift: 'ဃ', finger: 'left-middle', hand: 'left' },
    { code: 'KeyV', en: 'v', enShift: 'V', my: 'လ', myShift: 'ဠ', finger: 'left-index', hand: 'left' },
    { code: 'KeyB', en: 'b', enShift: 'B', my: 'ဘ', myShift: 'ယ', finger: 'left-index', hand: 'left' },
    { code: 'KeyN', en: 'n', enShift: 'N', my: 'ည', myShift: 'ဉ', finger: 'right-index', hand: 'right' },
    { code: 'KeyM', en: 'm', enShift: 'M', my: 'ာ', myShift: 'ဦ', finger: 'right-index', hand: 'right' },
    { code: 'Comma', en: ',', enShift: '<', my: 'ယ', myShift: '၊', finger: 'right-middle', hand: 'right' },
    { code: 'Period', en: '.', enShift: '>', my: '.', myShift: '။', finger: 'right-ring', hand: 'right' },
    { code: 'Slash', en: '/', enShift: '?', my: '။', myShift: '?', finger: 'right-pinky', hand: 'right' },
    { code: 'ShiftRight', en: '', enShift: '', my: '', myShift: '', finger: 'right-pinky', hand: 'right', width: 2.6, label: 'Shift', isSpecial: true },
  ],
  // Row 4: Spacebar row
  [
    { code: 'Space', en: ' ', enShift: ' ', my: ' ', myShift: ' ', finger: 'thumb', hand: 'both', width: 7.5, label: 'Space', isSpecial: true },
  ],
];

export const ALL_KEYS: KeyDef[] = KEYBOARD_ROWS.flat();

export const KEY_BY_CODE: Record<string, KeyDef> = Object.fromEntries(
  ALL_KEYS.map((k) => [k.code, k])
);

export interface KeyLookupResult {
  keyDef: KeyDef;
  requiresShift: boolean;
  recommendedShiftCode: 'ShiftLeft' | 'ShiftRight' | null;
}

/**
 * Finds the physical key and Shift state required to type a target character
 * in the chosen language layout.
 */
export function findKeyForChar(char: string, language: LanguageLayout): KeyLookupResult | null {
  if (char === ' ') {
    const space = KEY_BY_CODE['Space'];
    return { keyDef: space, requiresShift: false, recommendedShiftCode: null };
  }

  for (const keyDef of ALL_KEYS) {
    if (keyDef.isSpecial) continue;
    const base = language === 'en' ? keyDef.en : keyDef.my;
    const shifted = language === 'en' ? keyDef.enShift : keyDef.myShift;

    if (base === char) {
      return { keyDef, requiresShift: false, recommendedShiftCode: null };
    }
    if (shifted === char) {
      // Opposite hand presses Shift for proper touch typing
      const recommendedShiftCode = keyDef.hand === 'left' ? 'ShiftRight' : 'ShiftLeft';
      return { keyDef, requiresShift: true, recommendedShiftCode };
    }
  }

  // Fallback: try English lookup even if in Myanmar mode (e.g. punctuation/digits)
  if (language === 'my') {
    for (const keyDef of ALL_KEYS) {
      if (keyDef.isSpecial) continue;
      if (keyDef.en === char) {
        return { keyDef, requiresShift: false, recommendedShiftCode: null };
      }
      if (keyDef.enShift === char) {
        const recommendedShiftCode = keyDef.hand === 'left' ? 'ShiftRight' : 'ShiftLeft';
        return { keyDef, requiresShift: true, recommendedShiftCode };
      }
    }
  }

  return null;
}

/**
 * Translates a physical KeyboardEvent into the logical character for the active language.
 * - For English: uses `e.key`.
 * - For Myanmar: if OS already sends a Myanmar Unicode character (\u1000-\u109F), uses it directly;
 *   otherwise transparently maps physical `e.code` + `e.shiftKey` using standard Myanmar3 layout
 *   so users can practice Myanmar typing immediately without switching OS keyboard settings.
 */
export function resolveTypedChar(e: KeyboardEvent, language: LanguageLayout): string | null {
  if (e.ctrlKey || e.metaKey || e.altKey) return null;
  if (e.key === ' ') return ' ';

  if (language === 'en') {
    if (e.key.length === 1) return e.key;
    return null;
  }

  // Myanmar mode
  // If user already has Myanmar OS IME active, accept native Myanmar Unicode characters directly
  if (e.key.length === 1 && /[\u1000-\u109F]/.test(e.key)) {
    return e.key;
  }

  // Otherwise map physical QWERTY key to Myanmar3 Unicode
  const keyDef = KEY_BY_CODE[e.code];
  if (keyDef && !keyDef.isSpecial) {
    const mapped = e.shiftKey ? keyDef.myShift : keyDef.my;
    if (mapped) return mapped;
  }

  if (e.key.length === 1) return e.key;
  return null;
}
