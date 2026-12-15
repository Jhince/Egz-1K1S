import type { GenericPracticeItem, PracticePace } from '../types/study';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function randChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// =========================================================================
// 1. DISKREČIOJI MATEMATIKA 1 — Dynamic Generators (Quick & Deep!)
// =========================================================================
function genDmQuantifierTrap(): GenericPracticeItem {
  const relL = randChoice(['Z', 'U', 'S', 'J', 'R', 'P']);
  const setL = randChoice(['N', 'X', 'L', 'D', 'A'].filter((c) => c !== relL));
  const v1 = randChoice(['y', 't', 'v', 'x']);
  const v2 = randChoice(['s', 'q', 'w', 'z'].filter((c) => c !== v1));
  const prop = randChoice(['refleksyvusis', 'antirefleksyvusis', 'simetrinis', 'antisimetrinis'] as const);

  if (prop === 'refleksyvusis') {
    return {
      id: `dm-gen-q-${Date.now()}`,
      category: 'Kvantoriai ir aibių teoremos',
      badge: 'Dinaminis · Kvantoriai #6',
      pace: 'quick',
      estimatedLabel: '~20 sek.',
      prompt: `Sąryšis $${relL} \\subset ${setL} \\times ${setL}$ yra refleksyvusis, kai:`,
      inputMode: 'choice',
      options: [
        `$\\exists ${v1} \\in ${setL}\\ (${v1}, ${v1}) \\in ${relL}$`,
        `$\\exists ${v1} \\in ${relL}\\ (${v1}, ${v1}) \\in ${setL}$`,
        `$\\forall ${v1} \\in ${setL}\\ (${v1}, ${v1}) \\in ${relL}$`,
        `$\\forall ${v1} \\in ${relL}\\ (${v1}, ${v1}) \\in ${setL}$`,
      ],
      correctIndex: 2,
      canonicalAnswer: `$\\forall ${v1} \\in ${setL}\\ (${v1}, ${v1}) \\in ${relL}$`,
      hint: `Elementas $${v1}$ imamas iš AIBĖS $${setL}$ su kvantoriumi $\\forall$, o pora priklauso SĄRYŠIUI $${relL}$!`,
      steps: [
        { title: '1. Skiriame aibę ir sąryšį', detail: `Aibė yra $${setL}$, sąryšis yra $${relL}$. Refleksyvumas reikalauja KIEKVIENAM ($\\forall$) $${v1} \\in ${setL}$, kad $(${v1}, ${v1}) \\in ${relL}$.` },
      ],
    };
  }
  if (prop === 'antirefleksyvusis') {
    return {
      id: `dm-gen-q-${Date.now()}`,
      category: 'Kvantoriai ir aibių teoremos',
      badge: 'Dinaminis · Kvantoriai #7',
      pace: 'quick',
      estimatedLabel: '~20 sek.',
      prompt: `Sąryšis $${relL} \\subset ${setL} \\times ${setL}$ yra antirefleksyvusis, kai:`,
      inputMode: 'choice',
      options: [
        `$\\exists ${v1} \\in ${setL}\\ (${v1}, ${v1}) \\notin ${relL}$`,
        `$\\forall ${v1} \\in ${setL}\\ (${v1}, ${v1}) \\notin ${relL}$`,
        `$\\forall ${v1} \\in ${relL}\\ (${v1}, ${v1}) \\notin ${setL}$`,
        `$\\forall ${v1} \\in ${setL}\\ (${v1}, ${v1}) \\in ${relL}$`,
      ],
      correctIndex: 1,
      canonicalAnswer: `$\\forall ${v1} \\in ${setL}\\ (${v1}, ${v1}) \\notin ${relL}$`,
      hint: `Antirefleksyvumas – JOKIAM $${v1} \\in ${setL}$ pora $(${v1}, ${v1})$ nepriklauso sąryšiui $${relL}$.`,
      steps: [{ title: '1. Formalus apibrėžimas', detail: `$\\forall ${v1} \\in ${setL}\\ (${v1}, ${v1}) \\notin ${relL}$.` }],
    };
  }
  if (prop === 'simetrinis') {
    return {
      id: `dm-gen-q-${Date.now()}`,
      category: 'Kvantoriai ir aibių teoremos',
      badge: 'Dinaminis · Kvantoriai #8',
      pace: 'quick',
      estimatedLabel: '~20 sek.',
      prompt: `Sąryšis $${relL} \\subset ${setL} \\times ${setL}$ yra simetrinis, kai:`,
      inputMode: 'choice',
      options: [
        `$(${v1}, ${v2}) \\in ${relL} \\Rightarrow (${v2}, ${v1}) \\in ${setL}$`,
        `$(${v1}, ${v2}) \\in ${relL} \\Rightarrow (${v2}, ${v1}) \\in ${relL}$`,
        `$(${v1}, ${v1}) \\in ${relL} \\Rightarrow (${v2}, ${v2}) \\in ${relL}$`,
        `$(${v1}, ${v2}) \\in ${setL} \\Rightarrow (${v2}, ${v1}) \\in ${setL}$`,
      ],
      correctIndex: 1,
      canonicalAnswer: `$(${v1}, ${v2}) \\in ${relL} \\Rightarrow (${v2}, ${v1}) \\in ${relL}$`,
      hint: `Abiejuose implikacijos šonuose poros priklauso SĄRYŠIUI $${relL}$, ne aibei $${setL}$!`,
      steps: [{ title: '1. Formalus apibrėžimas', detail: `Jei $(${v1}, ${v2}) \\in ${relL}$, tai ir $(${v2}, ${v1}) \\in ${relL}$.` }],
    };
  }
  return {
    id: `dm-gen-q-${Date.now()}`,
    category: 'Kvantoriai ir aibių teoremos',
    badge: 'Dinaminis · Kvantoriai #9',
    pace: 'quick',
    estimatedLabel: '~25 sek.',
    prompt: `Sąryšis $${relL} \\subset ${setL} \\times ${setL}$ yra antisimetrinis, kai:`,
    inputMode: 'choice',
    options: [
      `$(${v1}, ${v2}) \\in ${relL} \\;\\&\\; (${v2}, ${v1}) \\in ${relL} \\Rightarrow ${v1} = ${v2}$`,
      `$(${v1}, ${v2}) \\in ${setL} \\;\\&\\; (${v2}, ${v1}) \\in ${setL} \\Rightarrow ${v1} = ${v2}$`,
      `$(${v1}, ${v2}) \\in ${relL} \\;\\&\\; (${v2}, ${v1}) \\in ${relL} \\Rightarrow ${v1} \\neq ${v2}$`,
      `$(${v1}, ${v2}) \\in ${setL} \\;\\&\\; (${v2}, ${v1}) \\in ${setL} \\Rightarrow ${v1} \\neq ${v2}$`,
    ],
    correctIndex: 0,
    canonicalAnswer: `$(${v1}, ${v2}) \\in ${relL} \\;\\&\\; (${v2}, ${v1}) \\in ${relL} \\Rightarrow ${v1} = ${v2}$`,
    hint: `Poros priklauso sąryšiui $${relL}$, o iš abiejų porų egzistavimo seka $${v1} = ${v2}$!`,
    steps: [{ title: '1. Formalus apibrėžimas', detail: `$(${v1}, ${v2}) \\in ${relL} \\;\\&\\; (${v2}, ${v1}) \\in ${relL} \\Rightarrow ${v1} = ${v2}$.` }],
  };
}

function genDmMatrixProperties(): GenericPracticeItem {
  const m = [
    [randInt(0, 1), randInt(0, 1), randInt(0, 1)],
    [randInt(0, 1), randInt(0, 1), randInt(0, 1)],
    [randInt(0, 1), randInt(0, 1), randInt(0, 1)],
  ];
  if (Math.random() < 0.5) {
    m[0][0] = 1;
    m[1][1] = 1;
    m[2][2] = 1;
  }
  const isRefl = m[0][0] === 1 && m[1][1] === 1 && m[2][2] === 1;
  const isSym = m[0][1] === m[1][0] && m[0][2] === m[2][0] && m[1][2] === m[2][1];
  const isAnti =
    !(m[0][1] === 1 && m[1][0] === 1) &&
    !(m[0][2] === 1 && m[2][0] === 1) &&
    !(m[1][2] === 1 && m[2][1] === 1);

  const label = (r: boolean, s: boolean, a: boolean) => {
    const parts: string[] = [];
    if (r) parts.push('Refleksyvusis');
    if (s) parts.push('Simetrinis');
    if (a) parts.push('Antisimetrinis');
    return parts.length ? parts.join(' + ') : 'Nė viena iš šių';
  };

  const correct = label(isRefl, isSym, isAnti);
  const allCombos = [
    'Refleksyvusis + Antisimetrinis',
    'Refleksyvusis + Simetrinis',
    'Refleksyvusis + Simetrinis + Antisimetrinis',
    'Refleksyvusis',
    'Simetrinis',
    'Antisimetrinis',
    'Nė viena iš šių',
  ];
  const options = [correct, ...allCombos.filter((x) => x !== correct).slice(0, 3)].sort();
  const latexMat = `$$M_R = \\begin{pmatrix} ${m[0].join(' & ')} \\\\ ${m[1].join(' & ')} \\\\ ${m[2].join(' & ')} \\end{pmatrix}$$`;

  return {
    id: `dm-gen-mat-${Date.now()}`,
    category: 'Sąryšių savybės ir matricos',
    badge: 'Dinaminis · 3×3 matrica',
    pace: 'quick',
    estimatedLabel: '~35 sek.',
    prompt: 'Nustatykite, kuriomis savybėmis (iš: Refleksyvusis, Simetrinis, Antisimetrinis) pasižymi šia matrica užduotas sąryšis:',
    codeOrMath: latexMat,
    inputMode: 'choice',
    options,
    correctIndex: options.indexOf(correct),
    canonicalAnswer: correct,
    hint: 'Įstrižainė vien 1 → refleksyvusis; $M = M^T$ → simetrinis; už įstrižainės nėra abipusių 1 → antisimetrinis!',
    steps: [
      { title: '1. Pagrindinė įstrižainė', detail: `[${m[0][0]}, ${m[1][1]}, ${m[2][2]}] → ${isRefl ? 'Refleksyvusis (visi 1)' : 'NE refleksyvusis'}.` },
      { title: '2. Simetriškumas ($M = M^T$)', detail: `${isSym ? 'Simetrinis' : 'NE simetrinis'}.` },
      { title: '3. Antisimetriškumas', detail: `${isAnti ? 'Antisimetrinis (kilpos netrukdo!)' : 'NE antisimetrinis (yra abipusė pora už įstrižainės)'}.`, highlight: correct },
    ],
  };
}

function genDmComposition(): GenericPracticeItem {
  const elems = ['a', 'b', 'c'];
  const randMat = () => [
    [randInt(0, 1), randInt(0, 1), randInt(0, 1)],
    [randInt(0, 1), randInt(0, 1), randInt(0, 1)],
    [randInt(0, 1), randInt(0, 1), randInt(0, 1)],
  ];
  const T = randMat();
  const V = randMat();
  // Ensure non-trivial
  T[0][1] = 1;
  V[1][2] = 1;

  const boolMul = (A: number[][], B: number[][]) =>
    [0, 1, 2].map((i) =>
      [0, 1, 2].map((j) => ([0, 1, 2].some((k) => A[i][k] === 1 && B[k][j] === 1) ? 1 : 0))
    );

  const TV = boolMul(T, V);
  const toPairs = (M: number[][]) => {
    const p: string[] = [];
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (M[i][j] === 1) p.push(`(${elems[i]},${elems[j]})`);
      }
    }
    return p.length ? `{${p.join(', ')}}` : '∅';
  };

  const toLatex = (name: string, M: number[][]) =>
    `${name} = \\begin{pmatrix} ${M[0].join(' & ')} \\\\ ${M[1].join(' & ')} \\\\ ${M[2].join(' & ')} \\end{pmatrix}`;

  // Ask for the 1st row of M_{T∘V} (super clean multiple choice!)
  const correctRow = `[${TV[0].join(', ')}]`;
  const allRows = ['[0, 0, 0]', '[0, 0, 1]', '[0, 1, 0]', '[0, 1, 1]', '[1, 0, 0]', '[1, 0, 1]', '[1, 1, 0]', '[1, 1, 1]'];
  const options = [correctRow, ...allRows.filter((r) => r !== correctRow).slice(0, 3)].sort();

  return {
    id: `dm-gen-comp-${Date.now()}`,
    category: 'Sąryšių savybės ir matricos',
    badge: 'Dinaminis · Kompozicija T ∘ V',
    pace: 'deep',
    estimatedLabel: '~3 min.',
    prompt: 'Aibėje $\\{a, b, c\\}$ duoti sąryšiai $T$ ir $V$. Apskaičiuokite kompozicijos $M_{T \\circ V} = M_T \\odot M_V$ pirmąją eilutę (elemento $a$ eilutę):',
    codeOrMath: `$$${toLatex('M_T', T)}, \\qquad ${toLatex('M_V', V)}$$`,
    inputMode: 'choice',
    options,
    correctIndex: options.indexOf(correctRow),
    canonicalAnswer: correctRow,
    hint: 'Būlio sandauga: paimk 1-ąją $M_T$ eilutę ir skaliariškai (su IR/ARBA) padaugink iš kiekvieno $M_V$ stulpelio!',
    steps: [
      { title: '1. Pirmosios $M_T$ eilutės sandauga su $M_V$ stulpeliais', detail: `1-a $M_T$ eilutė = [${T[0].join(', ')}]. Sujungę atitinkamas $M_V$ eilutes gauname 1-ąją $M_{T\\circ V}$ eilutę:`, highlight: correctRow },
      { title: '2. Pilna kompozicijos matrica $M_{T \\circ V}$', detail: `Poros: ${toPairs(TV)}`, highlight: `$$${toLatex('M_{T\\circ V}', TV)}$$` },
    ],
  };
}

function genDmBijection(): GenericPracticeItem {
  const letters = ['a', 'b', 'c', 'd'];
  const shuffled = [...letters].sort(() => Math.random() - 0.5);
  const bijPairs = letters.map((l, i) => `(${l}, ${shuffled[i]})`).join(', ');
  // Non-bijection: repeat one value
  const badTarget = [shuffled[0], shuffled[0], shuffled[2], shuffled[3]];
  const nonBijPairs = letters.map((l, i) => `(${l}, ${badTarget[i]})`).join(', ');
  const bijIsA = Math.random() < 0.5;
  const A = bijIsA ? `{${bijPairs}}` : `{${nonBijPairs}}`;
  const B = bijIsA ? `{${nonBijPairs}}` : `{${bijPairs}}`;
  const correct = bijIsA ? 'Tik A' : 'Tik B';

  return {
    id: `dm-gen-bij-${Date.now()}`,
    category: 'Funkcijos ir bijekcijos',
    badge: 'Dinaminis · Bijekcija #16',
    pace: 'quick',
    estimatedLabel: '~25 sek.',
    prompt: `Aibėje $\\{a, b, c, d\\}$ duotos funkcijos $A$ ir $B$. Kuri funkcija yra bijekcija?\n$A = ${A}$\n$B = ${B}$`,
    inputMode: 'choice',
    options: ['Tik A', 'Tik B', 'Abi funkcijos', 'Nė viena'],
    correctIndex: bijIsA ? 0 : 1,
    canonicalAnswer: correct,
    hint: 'Bijekcijoje baigtinėje aibėje VISI antrieji porų elementai turi būti skirtingi (nėra pasikartojančių reikšmių)!',
    steps: [
      { title: '1. Tikriname reikšmių unikalumą (injektyvumą)', detail: `${bijIsA ? 'A' : 'B'} turi visas 4 skirtingas reikšmes $\\{a,b,c,d\\}$ (bijekcija), o kitoje reikšmė $${shuffled[0]}$ kartojasi du kartus.` },
    ],
  };
}

function genDmRecurrence(): GenericPracticeItem {
  const r1 = randChoice([-3, -2, -1, 1, 2, 3]);
  const r2 = randChoice([-2, -1, 1, 2, 3, 4]);
  const p = -(r1 + r2);
  const q = r1 * r2;
  const fmtTerm = (coef: number, txt: string) =>
    coef === 0 ? '' : coef > 0 ? ` + ${coef === 1 ? '' : coef}${txt}` : ` - ${coef === -1 ? '' : -coef}${txt}`;

  const eq = `$$y_{n+2}${fmtTerm(p, 'y_{n+1}')}${fmtTerm(q, 'y_n')} = 0$$`;
  const repeated = r1 === r2;
  const ans = repeated
    ? `$(${r1})^n (C_1 + C_2 n)$`
    : `$C_1(${r1})^n + C_2(${r2})^n$`;

  const options = repeated
    ? [
        `$(${r1})^n (C_1 + C_2 n)$`,
        `$C_1(${r1})^n + C_2(${-r1})^n$`,
        `$C_1(${r1})^n + C_2$`,
        `$(${r1})^n (C_1 + C_2 n^2)$`,
      ]
    : [
        `$C_1(${r1})^n + C_2(${r2})^n$`,
        `$C_1(${-r1})^n + C_2(${-r2})^n$`,
        `$(${r1})^n (C_1 + C_2 n)$`,
        `$C_1(${r1 + 1})^n + C_2(${r2})^n$`,
      ];

  return {
    id: `dm-gen-rec-${Date.now()}`,
    category: 'Rekurentinės lygtys',
    badge: 'Dinaminis · Homogeninė lygtis',
    pace: 'quick',
    estimatedLabel: '~45 sek.',
    prompt: 'Raskite homogeninės rekurentinės lygties bendrąjį sprendinį:',
    codeOrMath: eq,
    inputMode: 'choice',
    options,
    correctIndex: 0,
    canonicalAnswer: ans,
    hint: `Sudaryk charakteristinę lygtį $\\lambda^2${fmtTerm(p, '\\lambda')}${q >= 0 ? ` + ${q}` : ` - ${-q}`} = 0$ ir rask jos šaknis!`,
    steps: [
      { title: '1. Charakteristinė lygtis', detail: `$(\\lambda - (${r1}))(\\lambda - (${r2})) = 0 \\Rightarrow \\lambda_1 = ${r1},\\ \\lambda_2 = ${r2}$.` },
      { title: '2. Bendrasis sprendinys', detail: repeated ? `Dviguba šaknis $\\lambda = ${r1}$ ($r=2$):` : 'Skirtingos šaknys:', highlight: ans },
    ],
  };
}

function genDmResonanceForm(): GenericPracticeItem {
  const cases = [
    {
      eq: '$$y_{n+2} - 5y_{n+1} + 6y_n = 4n + 1$$',
      roots: '$\\lambda_1 = 2,\\ \\lambda_2 = 3$ ($\\lambda = 1$ NĖRA šaknis, $r = 0$)',
      correct: '$An + B$',
      options: ['$An + B$', '$n(An + B)$', '$n^2(An + B)$', '$A \\cdot 2^n$'],
    },
    {
      eq: '$$y_{n+2} - 3y_{n+1} + 2y_n = 7n^2 - 3$$',
      roots: '$\\lambda_1 = 1,\\ \\lambda_2 = 2$ ($\\lambda = 1$ paprasta šaknis, $r = 1$)',
      correct: '$n(An^2 + Bn + C)$',
      options: ['$An^2 + Bn + C$', '$n(An^2 + Bn + C)$', '$n^2(An^2 + Bn + C)$', '$An^2 \\cdot 2^n$'],
    },
    {
      eq: '$$y_{n+2} - 2y_{n+1} + y_n = 5n + 2$$',
      roots: '$(\\lambda - 1)^2 = 0 \\Rightarrow \\lambda = 1$ dviguba šaknis ($r = 2$)',
      correct: '$n^2(An + B)$',
      options: ['$An + B$', '$n(An + B)$', '$n^2(An + B)$', '$A \\cdot n^2$'],
    },
    {
      eq: '$$y_{n+2} - 4y_{n+1} + 4y_n = 3 \\cdot 2^n$$',
      roots: '$(\\lambda - 2)^2 = 0 \\Rightarrow \\lambda = \\mu = 2$ dviguba šaknis ($r = 2$)',
      correct: '$A n^2 \\cdot 2^n$',
      options: ['$A \\cdot 2^n$', '$A n \\cdot 2^n$', '$A n^2 \\cdot 2^n$', '$(An + B)2^n$'],
    },
  ];
  const picked = randChoice(cases);
  return {
    id: `dm-gen-res-${Date.now()}`,
    category: 'Rekurentinės lygtys',
    badge: 'Dinaminis · Rezonansas nʳ',
    pace: 'quick',
    estimatedLabel: '~40 sek.',
    prompt: 'Kokiu pavidalu reikia ieškoti nehomogeninės lygties atskirojo sprendinio $y_n^*$?',
    codeOrMath: picked.eq,
    inputMode: 'choice',
    options: picked.options,
    correctIndex: picked.options.indexOf(picked.correct),
    canonicalAnswer: picked.correct,
    hint: 'Patikrink, ar $\\lambda = 1$ (polinomui) arba $\\lambda = \\mu$ (rodiklinei) yra charakteristinės lygties šaknis ir koks jos kartotinumas $r$!',
    steps: [
      { title: '1. Charakteristinės šaknys ir kartotinumas $r$', detail: picked.roots },
      { title: '2. Atskirojo sprendinio forma', detail: 'Dauginame iš rezonanso daugiklio $n^r$:', highlight: `$y_n^* = ${picked.correct.replace(/\$/g, '')}$` },
    ],
  };
}

// =========================================================================
// 2. KOMPIUTERINĖ GRAFIKA — Dynamic Generators (File Size, PPI, CMYK, 3D)
// =========================================================================
function genKgFileSize(): GenericPracticeItem {
  const w = randChoice([512, 1024, 1280, 1920, 2048]);
  const h = randChoice([512, 768, 1024, 1080]);
  const depth = randChoice([8, 16, 24, 32]);
  const bytesPerPx = depth / 8;
  const kb = Math.round((w * h * bytesPerPx) / 1024);

  return {
    id: `kg-gen-size-${Date.now()}`,
    category: 'Failo dydis ir PPI (skaičiavimai)',
    badge: 'Dinaminis · Failo dydis',
    pace: 'deep',
    estimatedLabel: '~2 min.',
    prompt: `Apskaičiuokite neglaudinto $${w} \\times ${h}$ px rastrinio vaizdo su $${depth}$ bitų spalvų gyliu dydį kilobaitais (KB, $1\\text{ KB} = 1024\\text{ B}$):`,
    inputMode: 'text',
    placeholder: 'Įveskite skaičių KB...',
    canonicalAnswer: String(kb),
    hint: `$${depth}$ bitai $= ${bytesPerPx}$ B/px. $\\text{KB} = \\frac{${w} \\times ${h} \\times ${bytesPerPx}}{1024}$.`,
    steps: [
      { title: '1. Baitai vienam pikseliui', detail: `$${depth} / 8 = ${bytesPerPx}$ B/px.` },
      { title: '2. Bendra apimtis', detail: `$${w} \\times ${h} \\times ${bytesPerPx} / 1024 =$`, highlight: `${kb} KB (≈ ${(kb / 1024).toFixed(2)} MB)` },
    ],
    checkTextAnswer: (u) => Math.abs(Number(u.trim().replace(',', '.')) - kb) <= 1,
  };
}

function genKgPpi(): GenericPracticeItem {
  const presets = [
    { w: 1920, h: 1080, d: 24, ppi: 92 },
    { w: 1920, h: 1080, d: 15.6, ppi: 141 },
    { w: 2560, h: 1440, d: 27, ppi: 109 },
    { w: 3840, h: 2160, d: 27, ppi: 163 },
  ];
  const p = randChoice(presets);
  const diag = Math.round(Math.hypot(p.w, p.h));
  const correct = `≈ ${p.ppi} PPI`;
  const options = [correct, `≈ ${p.ppi + 34} PPI`, `≈ ${Math.max(40, p.ppi - 28)} PPI`, `≈ ${Math.round(p.w / p.d)} PPI`].sort();

  return {
    id: `kg-gen-ppi-${Date.now()}`,
    category: 'Failo dydis ir PPI (skaičiavimai)',
    badge: 'Dinaminis · Ekrano PPI',
    pace: 'deep',
    estimatedLabel: '~2 min.',
    prompt: `Apskaičiuokite $${p.w} \\times ${p.h}$ px raiškos, $${p.d}''$ įstrižainės monitoriaus pikselių tankį (PPI):`,
    inputMode: 'choice',
    options,
    correctIndex: options.indexOf(correct),
    canonicalAnswer: correct,
    hint: '$\\text{PPI} = \\frac{\\sqrt{W^2 + H^2}}{D}$!',
    steps: [
      { title: '1. Įstrižainė pikseliais', detail: `$\\sqrt{${p.w}^2 + ${p.h}^2} \\approx ${diag}$ px.` },
      { title: '2. Dalijame iš įstrižainės coliais', detail: `$\\frac{${diag}}{${p.d}} \\approx$`, highlight: `${p.ppi} PPI (Pixel pitch ≈ ${(25.4 / p.ppi).toFixed(3)} mm)` },
    ],
  };
}

function genKgRgbToCmyk(): GenericPracticeItem {
  const r = randInt(1, 9) / 10;
  const g = randInt(1, 9) / 10;
  const b = randInt(1, 9) / 10;
  const c = +(1 - r).toFixed(1);
  const m = +(1 - g).toFixed(1);
  const y = +(1 - b).toFixed(1);
  const k = +Math.min(c, m, y).toFixed(1);
  const c2 = +(c - k).toFixed(1);
  const m2 = +(m - k).toFixed(1);
  const y2 = +(y - k).toFixed(1);

  const ans = `C'=${c2.toFixed(1)}, M'=${m2.toFixed(1)}, Y'=${y2.toFixed(1)}, K=${k.toFixed(1)}`;
  const wrong1 = `C'=${c.toFixed(1)}, M'=${m.toFixed(1)}, Y'=${y.toFixed(1)}, K=${k.toFixed(1)}`;
  const wrong2 = `C'=${r.toFixed(1)}, M'=${g.toFixed(1)}, Y'=${b.toFixed(1)}, K=${k.toFixed(1)}`;
  const wrong3 = `C'=${c2.toFixed(1)}, M'=${m2.toFixed(1)}, Y'=${y2.toFixed(1)}, K=${+(1 - k).toFixed(1)}`;
  const options = [ans, wrong1, wrong2, wrong3].sort();

  return {
    id: `kg-gen-cmyk-${Date.now()}`,
    category: 'Spalvos: RGB → CMY → CMYK',
    badge: 'Dinaminis · Spalvų konvertavimas',
    pace: 'quick',
    estimatedLabel: '~40 sek.',
    prompt: `Normuota RGB spalva yra $(${r.toFixed(1)},\\ ${g.toFixed(1)},\\ ${b.toFixed(1)})$. Konvertuokite į CMYK (per CMY):`,
    inputMode: 'choice',
    options,
    correctIndex: options.indexOf(ans),
    canonicalAnswer: ans,
    hint: '$C = 1-R,\\ M = 1-G,\\ Y = 1-B$; tada $K = \\min(C,M,Y)$ ir iš kiekvieno atimk $K$!',
    steps: [
      { title: '1. RGB → CMY', detail: `$C = ${c.toFixed(1)},\\ M = ${m.toFixed(1)},\\ Y = ${y.toFixed(1)}$.` },
      { title: '2. CMY → CMYK', detail: `$K = \\min = ${k.toFixed(1)}$. Atėmę $K$ gauname:`, highlight: ans },
    ],
  };
}

function genKg3dTransform(): GenericPracticeItem {
  const x = randInt(1, 5);
  const y = randInt(1, 5);
  const z = randInt(1, 4);
  const tx = randInt(-3, 4);
  const ty = randInt(-3, 4);
  const tz = randInt(-2, 3);
  const sx = randChoice([2, 3]);
  const nx = (x + tx) * sx;
  const ny = (y + ty) * sx;
  const nz = (z + tz) * sx;

  const ans = `(${nx}, ${ny}, ${nz})`;
  const wrong1 = `(${x * sx + tx}, ${y * sx + ty}, ${z * sx + tz})`;
  const wrong2 = `(${x + tx}, ${y + ty}, ${z + tz})`;
  const wrong3 = `(${nx + 1}, ${ny - 1}, ${nz})`;
  const options = Array.from(new Set([ans, wrong1, wrong2, wrong3, `(${-nx}, ${ny}, ${nz})`])).slice(0, 4).sort();

  return {
    id: `kg-gen-3d-${Date.now()}`,
    category: 'Transformacijos ir projekcijos',
    badge: 'Dinaminis · 3D matricos',
    pace: 'quick',
    estimatedLabel: '~40 sek.',
    prompt: `Taškas $P(${x}, ${y}, ${z})$ pirmiausia perkeliamas vektoriumi $\\vec{t} = (${tx}, ${ty}, ${tz})$, o paskui jo mastelis padidinamas $${sx}$ kartus pagal visas ašis. Kokios naujos koordinatės?`,
    inputMode: 'choice',
    options,
    correctIndex: options.indexOf(ans),
    canonicalAnswer: ans,
    hint: 'Eiliškumas svarbus! Pirma sudėk su $\\vec{t}$, paskui kiekvieną koordinatę padaugink iš $s$!',
    steps: [
      { title: '1. Perkėlimas $T$', detail: `$(${x}+(${tx}),\\ ${y}+(${ty}),\\ ${z}+(${tz})) = (${x + tx},\\ ${y + ty},\\ ${z + tz})$.` },
      { title: '2. Mastelis $S$', detail: `Padauginę iš $${sx}$ gauname:`, highlight: ans },
    ],
  };
}

export function generateDynamicPracticeForSubject(
  subjectId: string,
  category: string,
  staticPool: GenericPracticeItem[],
  paceFilter: 'all' | PracticePace = 'all'
): GenericPracticeItem {
  if (subjectId === 'fm-dm') {
    const quickGens = [genDmQuantifierTrap, genDmMatrixProperties, genDmBijection, genDmRecurrence, genDmResonanceForm];
    const deepGens = [genDmComposition];

    if (paceFilter === 'quick') {
      if (category === 'Kvantoriai ir aibių teoremos') return genDmQuantifierTrap();
      if (category === 'Sąryšių savybės ir matricos') return genDmMatrixProperties();
      if (category === 'Funkcijos ir bijekcijos') return genDmBijection();
      if (category === 'Rekurentinės lygtys') return randChoice([genDmRecurrence, genDmResonanceForm])();
      if (category === 'all' && Math.random() < 0.75) return randChoice(quickGens)();
    } else if (paceFilter === 'deep') {
      if (category === 'Sąryšių savybės ir matricos') return genDmComposition();
      if (category === 'all' && Math.random() < 0.5) return randChoice(deepGens)();
    } else {
      if (category === 'Kvantoriai ir aibių teoremos') return genDmQuantifierTrap();
      if (category === 'Sąryšių savybės ir matricos') return randChoice([genDmMatrixProperties, genDmComposition])();
      if (category === 'Funkcijos ir bijekcijos') return genDmBijection();
      if (category === 'Rekurentinės lygtys') return randChoice([genDmRecurrence, genDmResonanceForm])();
      if (category === 'all' && Math.random() < 0.65) return randChoice([...quickGens, ...deepGens])();
    }
  }

  if (subjectId === 'fm-kg') {
    if (paceFilter === 'quick') {
      if (category === 'Spalvos: RGB → CMY → CMYK') return genKgRgbToCmyk();
      if (category === 'Transformacijos ir projekcijos') return genKg3dTransform();
      if (category === 'all' && Math.random() < 0.55) return randChoice([genKgRgbToCmyk, genKg3dTransform])();
    } else if (paceFilter === 'deep') {
      if (category === 'Failo dydis ir PPI (skaičiavimai)') return randChoice([genKgFileSize, genKgPpi])();
      if (category === 'all' && Math.random() < 0.6) return randChoice([genKgFileSize, genKgPpi])();
    } else {
      if (category === 'Failo dydis ir PPI (skaičiavimai)') return randChoice([genKgFileSize, genKgPpi])();
      if (category === 'Spalvos: RGB → CMY → CMYK') return genKgRgbToCmyk();
      if (category === 'Transformacijos ir projekcijos') return genKg3dTransform();
      if (category === 'all' && Math.random() < 0.6) {
        return randChoice([genKgFileSize, genKgPpi, genKgRgbToCmyk, genKg3dTransform])();
      }
    }
  }

  let filtered = category === 'all' ? staticPool : staticPool.filter((i) => i.category === category);
  if (paceFilter !== 'all') {
    const byPace = filtered.filter((i) => (i.pace || 'quick') === paceFilter);
    if (byPace.length > 0) filtered = byPace;
  }
  const pool = filtered.length > 0 ? filtered : staticPool;
  const picked = randChoice(pool);
  return { ...picked, id: `${picked.id}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}` };
}
