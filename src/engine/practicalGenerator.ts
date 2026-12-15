import type { PracticalTaskType } from '../types/study';

export interface PracticalStep {
  title: string;
  detail: string;
  highlight?: string;
}

export interface BitVisual {
  label: string;
  bits: { index: number; value: string; role?: 'sign' | 'group-a' | 'group-b' }[];
}

export interface GeneratedPracticalTask {
  id: string;
  type: PracticalTaskType;
  typeLabel: string;
  prompt: string;
  inputValue: string;
  placeholder: string;
  hint: string;
  canonicalAnswer: string;
  secondaryDisplay?: string; // e.g., Hex equivalent or full binary
  steps: PracticalStep[];
  bitVisual?: BitVisual;
  checkAnswer: (userInput: string) => boolean;
}

export const PRACTICAL_TYPE_META: Record<
  PracticalTaskType,
  { number: number; shortTitle: string; fullTitle: string; ruleSummary: string }
> = {
  packed_dec: {
    number: 1,
    shortTitle: '10-tainis supakuotas',
    fullTitle: 'Dešimtainis skaičius supakuota forma',
    ruleSummary: 'Skaitmuo = tetrada (0–9), „.“ → D (1101), „+“ → E (1110), „-“ → F (1111).',
  },
  packed_hex: {
    number: 2,
    shortTitle: '16-tainis supakuotas',
    fullTitle: 'Šešioliktainis skaičius supakuota forma',
    ruleSummary: 'Struktūros baitas dvejetainiu pavidalu [xxxx yyy ±] + skaičiaus skaitmenys (16-taine arba 2-taine).',
  },
  float_dec: {
    number: 3,
    shortTitle: '10-tainis slankusis',
    fullTitle: 'Dešimtainio skaičiaus normalizuota forma su slankiuoju tašku',
    ruleSummary: 'x = ±m · 10^p, kur 0 < m < 1 ir pirmas skaitmuo po kablelio ≠ 0.',
  },
  float_hex: {
    number: 4,
    shortTitle: '16-tainis slankusis',
    fullTitle: 'Šešioliktainio skaičiaus normalizuota forma su slankiuoju tašku',
    ruleSummary: 'x = ±m · 16^p, kur 0 < m < 1 ir pirmas skaitmuo po kablelio ≠ 0.',
  },
  pos_byte: {
    number: 5,
    shortTitle: 'Teigiamas baite (8 b)',
    fullTitle: 'Teigiamas sveikasis skaičius baite (tiesioginiu kodu)',
    ruleSummary: '8 bitai (7..0), ženklo bitas (7) = 0. Rėžis: 0..127.',
  },
  pos_word: {
    number: 6,
    shortTitle: 'Teigiamas žodyje (16 b)',
    fullTitle: 'Teigiamas sveikasis skaičius žodyje (tiesioginiu kodu)',
    ruleSummary: '16 bitų (15..0), ženklo bitas (15) = 0. Rėžis: 0..32767.',
  },
  neg_byte: {
    number: 7,
    shortTitle: 'Neigiamas baite (8 b)',
    fullTitle: 'Neigiamas sveikasis skaičius baite (papildomu kodu)',
    ruleSummary: '|s| → 8 bitai → invertuoti visus bitus → pridėti 1. Rėžis: -128..-1.',
  },
  neg_word: {
    number: 8,
    shortTitle: 'Neigiamas žodyje (16 b)',
    fullTitle: 'Neigiamas sveikasis skaičius žodyje (papildomu kodu)',
    ruleSummary: '|s| → 16 bitų → invertuoti visus bitus → pridėti 1. Rėžis: -32768..-1.',
  },
};

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

const HEX_CHARS = '0123456789ABCDEF'.split('');
const HEX_NONZERO = '123456789ABCDEF'.split('');

function randomHexString(len: number, noLeadingZero = false, noTrailingZero = false): string {
  let out = '';
  for (let i = 0; i < len; i++) {
    if (i === 0 && noLeadingZero) {
      out += randChoice(HEX_NONZERO);
    } else if (i === len - 1 && noTrailingZero) {
      out += randChoice(HEX_NONZERO);
    } else {
      out += randChoice(HEX_CHARS);
    }
  }
  return out;
}

function cleanSpaces(str: string): string {
  return str.replace(/\s+/g, '').toUpperCase();
}

function toBin(n: number, bits: number): string {
  return n.toString(2).padStart(bits, '0');
}

function invertBits(bin: string): string {
  return bin
    .split('')
    .map((b) => (b === '0' ? '1' : '0'))
    .join('');
}

function groupBy4(bin: string): string {
  return bin.replace(/(.{4})/g, '$1 ').trim();
}

function hexDigitToBin(ch: string): string {
  return parseInt(ch, 16).toString(2).padStart(4, '0');
}

// 1. Packed Decimal (+15.73 -> E15D73, sequences supported too!)
function genPackedDec(): GeneratedPracticalTask {
  const isSequence = Math.random() < 0.45;
  const parts: string[] = [];
  const count = isSequence ? randInt(2, 3) : 1;

  for (let i = 0; i < count; i++) {
    const sign = randChoice(['+', '-']);
    const hasFrac = Math.random() < 0.7;
    const intPart = randInt(1, 999);
    const fracPart = hasFrac ? '.' + randInt(1, 999) : '';
    parts.push(`${sign}${intPart}${fracPart}`);
  }
  const input = parts.join('');

  const encodedHex = input
    .split('')
    .map((ch) => {
      if (ch === '+') return 'E';
      if (ch === '-') return 'F';
      if (ch === '.' || ch === ',') return 'D';
      return ch;
    })
    .join('');

  const encodedBin = encodedHex
    .split('')
    .map((ch) => hexDigitToBin(ch))
    .join(' ');

  const mappingSteps = input.split('').map((ch) => {
    const mapped = ch === '+' ? 'E (1110)' : ch === '-' ? 'F (1111)' : ch === '.' ? 'D (1101)' : `${ch} (${hexDigitToBin(ch)})`;
    return `${ch} → ${mapped}`;
  });

  return {
    id: `pd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: 'packed_dec',
    typeLabel: PRACTICAL_TYPE_META.packed_dec.shortTitle,
    prompt: isSequence
      ? 'Duotą dešimtainių skaičių seką užrašykite supakuota forma (šešioliktainėje sistemoje):'
      : 'Duotą dešimtainį skaičių užrašykite supakuota forma (šešioliktainėje sistemoje):',
    inputValue: input,
    placeholder: 'Pvz.: E15D73 arba F37D195',
    hint: 'Naudokite kodus: „+“ → E, „-“ → F, „.“ → D. Skaitmenys lieka tie patys.',
    canonicalAnswer: encodedHex,
    secondaryDisplay: `Dvejetainė išraiška: ${encodedBin}`,
    steps: [
      {
        title: '1. Kiekvieno simbolio pakeitimas tetrada',
        detail: 'Kiekvienas skaitmuo ir ženklas užima pusę baito (4 bitus): „.“ = D (1101), „+“ = E (1110), „-“ = F (1111).',
        highlight: mappingSteps.join('  |  '),
      },
      {
        title: '2. Sujungimas į vientisą supakuotą seką',
        detail: 'Sujungiame visus šešioliktainius simbolius iš eilės be tarpų:',
        highlight: encodedHex,
      },
    ],
    checkAnswer: (userInput: string) => {
      const cleaned = cleanSpaces(userInput);
      const binNoSpace = encodedBin.replace(/\s+/g, '');
      return cleaned === encodedHex || cleaned === binNoSpace;
    },
  };
}

// 2. Packed Hex (-9A5BC.7DE -> 01010111 9A5BC7DE)
function genPackedHex(): GeneratedPracticalTask {
  const sign = randChoice(['+', '-']);
  const intLen = randInt(2, 6);
  const fracLen = randInt(1, 5);
  const intPart = randomHexString(intLen, true, false);
  const fracPart = randomHexString(fracLen, false, true);
  const input = `${sign}${intPart}.${fracPart}`;

  const xBits = toBin(intLen, 4);
  const yBits = toBin(fracLen, 3);
  const signBit = sign === '+' ? '0' : '1';
  const structByte = `${xBits}${yBits}${signBit}`;
  const hexPayload = `${intPart}${fracPart}`;
  const binPayload = hexPayload
    .split('')
    .map((c) => hexDigitToBin(c))
    .join('');

  const canonical = `${structByte} ${hexPayload}`;

  return {
    id: `ph-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: 'packed_hex',
    typeLabel: PRACTICAL_TYPE_META.packed_hex.shortTitle,
    prompt: 'Duotą šešioliktainį skaičių užrašykite supakuota forma (struktūros baitas BŪTINAI dvejetainis!):',
    inputValue: input,
    placeholder: 'Pvz.: 01010111 9A5BC7DE',
    hint: 'Struktūros baitas: 4 bitai sveikosios dalies ilgiui (x), 3 bitai trupmeninės dalies ilgiui (y), 1 bitas ženklui (+ → 0, - → 1). Tada skaičiaus skaitmenys be taško.',
    canonicalAnswer: canonical,
    secondaryDisplay: `Arba pilnai dvejetainiu pavidalu: ${structByte} ${groupBy4(binPayload)}`,
    bitVisual: {
      label: 'Struktūros baitas (bitai 0–7: xxxx yyy ±)',
      bits: [
        ...xBits.split('').map((v, i) => ({ index: i, value: v, role: 'group-a' as const })),
        ...yBits.split('').map((v, i) => ({ index: 4 + i, value: v, role: 'group-b' as const })),
        { index: 7, value: signBit, role: 'sign' as const },
      ],
    },
    steps: [
      {
        title: '1. Suskaičiuojame sveikosios ir trupmeninės dalies simbolius',
        detail: `Sveikoji dalis „${intPart}“ turi ${intLen} simb. → x = ${intLen}₁₀ = ${xBits}₂ (4 bitai). Trupmeninė dalis „${fracPart}“ turi ${fracLen} simb. → y = ${fracLen}₁₀ = ${yBits}₂ (3 bitai).`,
      },
      {
        title: '2. Nustatome ženklo bitą (7-as bitas)',
        detail: `Ženklas „${sign}“ koduojamas kaip ${signBit} („+“ → 0, „-“ → 1).`,
        highlight: `Struktūros baitas = ${xBits} ${yBits} ${signBit} → ${structByte}`,
      },
      {
        title: '3. Prirašome skaičiaus skaitmenis be ženklo ir taško',
        detail: 'Reikšmę galima palikti šešioliktaine arba užrašyti dvejetainėmis tetradomis:',
        highlight: canonical,
      },
    ],
    checkAnswer: (userInput: string) => {
      const cleaned = cleanSpaces(userInput);
      return cleaned === `${structByte}${hexPayload}` || cleaned === `${structByte}${binPayload}`;
    },
  };
}

// 3. Normalized Floating Point — Decimal (x = ±m · 10^p, 0 < m < 1)
function genFloatDec(): GeneratedPracticalTask {
  const sign = randChoice(['+', '-']);
  const variant = randChoice(['small', 'large', 'mixed']);
  let input = '';
  let mantissaDigits = '';
  let exp = 0;

  if (variant === 'small') {
    const zerosAfterComma = randInt(2, 5);
    const sigLen = randInt(2, 4);
    const first = randInt(1, 9);
    const rest = Array.from({ length: sigLen - 1 }, () => randInt(1, 9)).join('');
    mantissaDigits = `${first}${rest}`;
    input = `${sign}0,${'0'.repeat(zerosAfterComma)}${mantissaDigits}`;
    exp = -zerosAfterComma;
  } else if (variant === 'large') {
    const sigLen = randInt(2, 3);
    const trailingZeros = randInt(2, 5);
    const first = randInt(1, 9);
    const rest = Array.from({ length: sigLen - 1 }, () => randInt(1, 9)).join('');
    mantissaDigits = `${first}${rest}`;
    input = `${sign}${mantissaDigits}${'0'.repeat(trailingZeros)}`;
    exp = sigLen + trailingZeros;
  } else {
    const intLen = randInt(1, 4);
    const fracLen = randInt(1, 3);
    const intPart = `${randInt(1, 9)}${Array.from({ length: intLen - 1 }, () => randInt(0, 9)).join('')}`;
    const fracPart = `${Array.from({ length: fracLen - 1 }, () => randInt(0, 9)).join('')}${randInt(1, 9)}`;
    input = `${sign}${intPart},${fracPart}`;
    mantissaDigits = `${intPart}${fracPart}`;
    exp = intLen;
  }

  const canonical = `${sign}0,${mantissaDigits}·10^${exp}`;
  const direction = exp >= 0 ? 'į kairę' : 'į dešinę';
  const absExp = Math.abs(exp);

  return {
    id: `fd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: 'float_dec',
    typeLabel: PRACTICAL_TYPE_META.float_dec.shortTitle,
    prompt: 'Užrašykite duoto dešimtainio skaičiaus normalizuotą formą su slankiuoju tašku (±m·10^p):',
    inputValue: input,
    placeholder: 'Pvz.: -0,74*10^-4 arba +0,93*10^7',
    hint: 'Mantisė PRIVALO tenkinti 0 < m < 1, o pirmas skaitmuo po kablelio turi būti ≠ 0. Galite rašyti * arba ·, kablelį arba tašką.',
    canonicalAnswer: canonical,
    steps: [
      {
        title: '1. Formuojame normalizuotą mantise (0 < m < 1)',
        detail: `Kablelį perkeliame prieš pirmąjį nenulinį skaitmenį (t. y. ${absExp} poz. ${direction}), kad gautume 0,${mantissaDigits}.`,
        highlight: `m = 0,${mantissaDigits}`,
      },
      {
        title: '2. Nustatome eilę p',
        detail:
          exp >= 0
            ? `Kad iš 0,${mantissaDigits} grįžtume į pradinį skaičių, kablelį reikėtų kelti ${absExp} poz. į dešinę → p = +${absExp}.`
            : `Kad iš 0,${mantissaDigits} grįžtume į pradinį skaičių, kablelį reikėtų kelti ${absExp} poz. į kairę → p = ${exp}.`,
        highlight: `x = ${canonical}`,
      },
    ],
    checkAnswer: (userInput: string) => {
      const normalized = userInput
        .trim()
        .replace(/\s+/g, '')
        .replace(/\./g, ',')
        .replace(/[·×xX]/g, '*')
        .replace(/\*\*/g, '^')
        .replace(/\^\+/g, '^');
      const expected = `${sign}0,${mantissaDigits}*10^${exp}`;
      const expectedNoPlus = sign === '+' ? `0,${mantissaDigits}*10^${exp}` : expected;
      return normalized === expected || normalized === expectedNoPlus;
    },
  };
}

// 4. Normalized Floating Point — Hex (x = ±m · 16^p, 0 < m < 1)
function genFloatHex(): GeneratedPracticalTask {
  const sign = randChoice(['+', '-']);
  const variant = randChoice(['small', 'mixed', 'int']);
  let input = '';
  let mantissaDigits = '';
  let exp = 0;

  if (variant === 'small') {
    const zerosAfterComma = randInt(1, 4);
    const sigLen = randInt(2, 4);
    mantissaDigits = randomHexString(sigLen, true, true);
    input = `${sign}0,${'0'.repeat(zerosAfterComma)}${mantissaDigits}`;
    exp = -zerosAfterComma;
  } else if (variant === 'mixed') {
    const intLen = randInt(2, 4);
    const fracLen = randInt(1, 2);
    const intPart = randomHexString(intLen, true, false);
    const fracPart = randomHexString(fracLen, false, true);
    input = `${sign}${intPart},${fracPart}`;
    mantissaDigits = `${intPart}${fracPart}`;
    exp = intLen;
  } else {
    const sigLen = randInt(2, 3);
    const trailingZeros = randInt(1, 3);
    mantissaDigits = randomHexString(sigLen, true, true);
    input = `${sign}${mantissaDigits}${'0'.repeat(trailingZeros)}`;
    exp = sigLen + trailingZeros;
  }

  const canonical = `${sign}0,${mantissaDigits}·16^${exp}`;
  const absExp = Math.abs(exp);

  return {
    id: `fh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: 'float_hex',
    typeLabel: PRACTICAL_TYPE_META.float_hex.shortTitle,
    prompt: 'Užrašykite duoto šešioliktainio skaičiaus normalizuotą formą su slankiuoju tašku (±m·16^p):',
    inputValue: input,
    placeholder: 'Pvz.: -0,8A3*16^-3 arba +0,4A5CD*16^4',
    hint: 'Pagrindas a = 16! Mantisė 0 < m < 1 su pirmu nenuliniu šešioliktainiu skaitmeniu po kablelio.',
    canonicalAnswer: canonical,
    steps: [
      {
        title: '1. Formuojame normalizuotą šešioliktainę mantisę',
        detail: `Pirmasis skaitmuo po kablelio privalo būti nelygus nuliui, todėl mantisė yra 0,${mantissaDigits}.`,
        highlight: `m = 0,${mantissaDigits}`,
      },
      {
        title: '2. Nustatome eilę p prie pagrindo 16',
        detail:
          exp >= 0
            ? `Norint gauti pradinį skaičių, kablelį reikia perkelti ${absExp} poz. į dešinę → p = ${exp}.`
            : `Norint gauti pradinį skaičių, kablelį reikia perkelti ${absExp} poz. į kairę → p = ${exp}.`,
        highlight: `x = ${canonical}`,
      },
    ],
    checkAnswer: (userInput: string) => {
      const normalized = userInput
        .trim()
        .toUpperCase()
        .replace(/\s+/g, '')
        .replace(/\./g, ',')
        .replace(/[·×X]/g, '*')
        .replace(/\*\*/g, '^')
        .replace(/\^\+/g, '^');
      const expected = `${sign}0,${mantissaDigits}*16^${exp}`;
      const expectedNoPlus = sign === '+' ? `0,${mantissaDigits}*16^${exp}` : expected;
      return normalized === expected || normalized === expectedNoPlus;
    },
  };
}

// 5 & 6. Positive integer in Byte (8-bit) or Word (16-bit), direct code
function genPosFixed(bits: 8 | 16): GeneratedPracticalTask {
  const isByte = bits === 8;
  const val = isByte ? randInt(5, 127) : randInt(130, 4095);
  const bin = toBin(val, bits);
  const hex = val.toString(16).toUpperCase().padStart(bits / 4, '0');
  const grouped = groupBy4(bin);
  const type: PracticalTaskType = isByte ? 'pos_byte' : 'pos_word';

  // Division steps
  const divSteps: string[] = [];
  let q = val;
  while (q > 0 && divSteps.length < 16) {
    divSteps.push(`${q} ÷ 2 = ${Math.floor(q / 2)} (liek. ${q % 2})`);
    q = Math.floor(q / 2);
  }

  return {
    id: `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type,
    typeLabel: PRACTICAL_TYPE_META[type].shortTitle,
    prompt: isByte
      ? 'Duotą dešimtainį sveiką teigiamą skaičių atvaizduokite viename baite (8 bitai, tiesioginiu kodu):'
      : 'Duotą dešimtainį sveiką teigiamą skaičių atvaizduokite viename žodyje (16 bitų, tiesioginiu kodu):',
    inputValue: `+${val}`,
    placeholder: isByte ? '8 bitai, pvz.: 00011011' : '16 bitų, pvz.: 00001010 01011000',
    hint: isByte
      ? 'Teigiamo skaičiaus 7-as (ženklo) bitas = 0. Papildykite nuliais iš kairės iki 8 bitų.'
      : 'Teigiamo skaičiaus 15-as (ženklo) bitas = 0. Papildykite nuliais iš kairės iki 16 bitų.',
    canonicalAnswer: grouped,
    secondaryDisplay: `Šešioliktainis atitikmuo: ${hex}₁₆`,
    bitVisual: {
      label: isByte ? 'Baitas (bitai 7..0, 7-as bitas = ženklas)' : 'Žodis (bitai 15..0, 15-as bitas = ženklas)',
      bits: bin.split('').map((v, idx) => ({
        index: bits - 1 - idx,
        value: v,
        role: idx === 0 ? 'sign' : undefined,
      })),
    },
    steps: [
      {
        title: '1. Patikriname, ar skaičius telpa ir paverčiame į dvejetainę',
        detail: isByte
          ? `Baite telpa [-128; 127]. ${val}₁₀ = ${hex}₁₆ = ${val.toString(2)}₂.`
          : `Žodyje telpa [-32768; 32767]. ${val}₁₀ = ${hex}₁₆ = ${val.toString(2)}₂.`,
        highlight: divSteps.slice(0, 6).join('  →  ') + (divSteps.length > 6 ? ' ...' : ''),
      },
      {
        title: `2. Išplečiame iki ${bits} bitų (ženklo bitas = 0)`,
        detail: `Prirašome nulius iš kairės iki ${bits} bitų. Kairiausias bitas yra 0 (teigiamas skaičius).`,
        highlight: `${grouped}  (16-taine: ${hex})`,
      },
    ],
    checkAnswer: (userInput: string) => {
      const cleaned = cleanSpaces(userInput);
      return cleaned === bin;
    },
  };
}

// 7 & 8. Negative integer in Byte (8-bit) or Word (16-bit), two's complement (papildomas kodas)
function genNegFixed(bits: 8 | 16): GeneratedPracticalTask {
  const isByte = bits === 8;
  const absVal = isByte ? randInt(5, 127) : randInt(130, 4095);
  const val = -absVal;
  const absBin = toBin(absVal, bits);
  const inverted = invertBits(absBin);
  const twosCompNum = (parseInt(inverted, 2) + 1) & ((1 << bits) - 1);
  const twosCompBin = toBin(twosCompNum, bits);
  const hex = twosCompNum.toString(16).toUpperCase().padStart(bits / 4, '0');
  const grouped = groupBy4(twosCompBin);
  const type: PracticalTaskType = isByte ? 'neg_byte' : 'neg_word';

  return {
    id: `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type,
    typeLabel: PRACTICAL_TYPE_META[type].shortTitle,
    prompt: isByte
      ? 'Duotą dešimtainį sveiką neigiamą skaičių atvaizduokite viename baite (8 bitai, papildomu kodu):'
      : 'Duotą dešimtainį sveiką neigiamą skaičių atvaizduokite viename žodyje (16 bitų, papildomu kodu):',
    inputValue: `${val}`,
    placeholder: isByte ? '8 bitai, pvz.: 11100101' : '16 bitų, pvz.: 11111111 11100101',
    hint: `3 žingsniai: 1) |${val}| = ${absVal} paverskite į ${bits} bitų dvejetainį; 2) invertuokite kiekvieną bitą (0↔1); 3) pridėkite 1.`,
    canonicalAnswer: grouped,
    secondaryDisplay: `Šešioliktainis atitikmuo: ${hex}₁₆`,
    bitVisual: {
      label: isByte
        ? 'Papildomas kodas baite (7-as bitas = 1 rodo neigiamą)'
        : 'Papildomas kodas žodyje (15-as bitas = 1 rodo neigiamą)',
      bits: twosCompBin.split('').map((v, idx) => ({
        index: bits - 1 - idx,
        value: v,
        role: idx === 0 ? 'sign' : undefined,
      })),
    },
    steps: [
      {
        title: `1. Paverčiame skaičiaus modulį |${val}| = ${absVal} į ${bits} bitų dvejetainį kodą`,
        detail: `${absVal}₁₀ = ${absVal.toString(16).toUpperCase()}₁₆`,
        highlight: groupBy4(absBin),
      },
      {
        title: '2. Invertuojame kiekvieną bitą (¬)',
        detail: 'Visus 0 pakeičiame į 1, o visus 1 į 0:',
        highlight: `¬(${groupBy4(absBin)}) = ${groupBy4(inverted)}`,
      },
      {
        title: '3. Prie gauto skaičiaus pridedame 1',
        detail: 'Gauname papildomą kodą (ženklo bitas tampa 1):',
        highlight: `${groupBy4(inverted)} + 1 = ${grouped}  (16-taine: ${hex})`,
      },
    ],
    checkAnswer: (userInput: string) => {
      const cleaned = cleanSpaces(userInput);
      return cleaned === twosCompBin;
    },
  };
}

export function generatePracticalTask(type: PracticalTaskType): GeneratedPracticalTask {
  switch (type) {
    case 'packed_dec':
      return genPackedDec();
    case 'packed_hex':
      return genPackedHex();
    case 'float_dec':
      return genFloatDec();
    case 'float_hex':
      return genFloatHex();
    case 'pos_byte':
      return genPosFixed(8);
    case 'pos_word':
      return genPosFixed(16);
    case 'neg_byte':
      return genNegFixed(8);
    case 'neg_word':
      return genNegFixed(16);
  }
}

export const ALL_PRACTICAL_TYPES: PracticalTaskType[] = [
  'packed_dec',
  'packed_hex',
  'float_dec',
  'float_hex',
  'pos_byte',
  'pos_word',
  'neg_byte',
  'neg_word',
];
