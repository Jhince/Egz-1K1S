import type { OralQuestion } from '../types/study';

export interface MoodleSingleTrapQuestion {
  id: string;
  topicNumber: number;
  points: number;
  isTrap?: boolean;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface MoodleMultiSelectQuestion {
  id: string;
  topicNumber: number;
  points: number;
  prompt: string;
  options: string[];
  correctIndices: number[];
  explanation: string;
}

export interface MoodleMatchingQuestion {
  id: string;
  topicNumber: number;
  points: number;
  prompt: string;
  pairs: { left: string; right: string }[];
  explanation: string;
}

export interface MoodleClozeQuestion {
  id: string;
  topicNumber: number;
  points: number;
  prompt: string;
  segments: (string | { blankIndex: number; options: string[]; correct: string })[];
  explanation: string;
}

export interface OldNotesTrapAlert {
  id: string;
  topicNumber: number;
  title: string;
  oldMistake: string;
  verified2026: string;
  whyItMatters: string;
}

// 1. Real Moodle Single-Choice & True/False Word-Trap Questions (1 pt each)
export const PAST_MOODLE_SINGLE: MoodleSingleTrapQuestion[] = [
  {
    id: 'arch-s1',
    topicNumber: 1,
    points: 1,
    isTrap: true,
    prompt: 'Parinkite variantą, kuriame teisingai apibrėžiama duomenų sąvoka:',
    options: [
      'Neformalizuotas informacijos vaizdinys, tinkamas suvokti, perduoti kitiems ir apdoroti.',
      'Formalizuotas informacijos vaizdinys, netinkamas suvokti, perduoti kitiems ir apdoroti.',
      'Formalizuotas informatikos vaizdinys, tinkamas suvokti, perduoti kitiems ir apdoroti.',
      'Formalizuotas informacijos vaizdinys, tinkamas suvokti, perduoti kitiems ir apdoroti.',
    ],
    correctIndex: 3,
    explanation:
      'Atidumo spąstai iš realaus Moodle! Studentai dažnai nepastebi pakeisto vieno žodžio „informatikos“ (arba „formatizuotas“) vietoj „informacijos“ („formalizuotas“).',
  },
  {
    id: 'arch-s2',
    topicNumber: 1,
    points: 1,
    isTrap: true,
    prompt: 'Pasirinkite variantą, kuriame teisingai apibrėžiama informacijos sąvoka:',
    options: [
      'Mokslinės, visuomeninės, politinės, techninės žinios, perduodamos vienų asmenų kitiems raštu arba žiniasklaidos priemonėmis.',
      'Mokslinės, visuomeninės, politinės, techninės žinios, perduodamos vienų asmenų kitiems žodžiu, raštu arba žiniasklaidos priemonėmis.',
      'Mokslinės, visuomeninės bei techninės žinios, perduodamos vienų asmenų kitiems žiniasklaidos priemonėmis.',
      'Mokslinės, asmeninės, politinės, techninės žinios, perduodamos vienų asmenų kitiems žodžiu, raštu arba žiniasklaidos priemonėmis.',
    ],
    correctIndex: 1,
    explanation:
      'Spąstai: 4 variante „visuomeninės“ pakeista į „asmeninės“, o 1 variante praleistas žodis „žodžiu“.',
  },
  {
    id: 'arch-s3',
    topicNumber: 6,
    points: 1,
    prompt: 'Ar teisingas teiginys: „Priežastiniai duomenų ir programų ryšiai realizuojami naudojantis formaliaisiais ryšiais“?',
    options: ['Tiesa', 'Netiesa'],
    correctIndex: 0,
    explanation: 'Tiesa! Tai tiksli 8 paskaitos apibendrinimo tezė (Moodle 1 balo Tiesa/Netiesa klausimas).',
  },
  {
    id: 'arch-s4',
    topicNumber: 1,
    points: 1,
    prompt:
      'Kaip vadinamas procesas, kurio metu: (1) informacija matematizuojama, paverčiant ją duomenimis; (2) tie duomenys perdaromi; (3) pakeisti duomenys pateikiami kaip nauja ar kitaip pateikta informacija?',
    options: [
      'Duomenų kodavimas',
      'Informacijos apdorojimas',
      'Atminties adresavimas',
      'Duomenų bazės normalizavimas',
    ],
    correctIndex: 1,
    explanation: 'Tai tikslus „informacijos apdorojimo“ 3 etapų apibrėžimas iš 5 paskaitos.',
  },
  {
    id: 'arch-s5',
    topicNumber: 3,
    points: 1,
    isTrap: true,
    prompt: 'Kaip kompiuterio atmintyje nustatomas duomenų struktūros adresas?',
    options: [
      'Pirmojo RAM baito adresas yra 0, o paskutiniojo – n.',
      'Tai tos duomenų struktūros pirmojo baito dvejetainis (absoliutusis) adresas kompiuterio atmintyje.',
      'Tai paskutiniojo duomenų struktūros baito adresas išorinėje atmintyje.',
      'Tai duomenų struktūros elementų kiekis baitais.',
    ],
    correctIndex: 1,
    explanation:
      'Dėmesio! Senų studentų užrašuose dažnai painiojama su visos RAM adresavimu (0..n). Tikslus 6 paskaitos apibrėžimas: duomenų struktūros adresas – tos struktūros pirmojo baito absoliutusis adresas.',
  },
  {
    id: 'arch-s6',
    topicNumber: 10,
    points: 1,
    isTrap: true,
    prompt: 'Kodėl reikalingos įvairios skaitinių duomenų pateikimo formos kompiuterio atmintyje?',
    options: [
      'Tik tam, kad būtų galima spalvinti tekstą monitoriuje.',
      'Kad būtų patogu skaičių pervesti į kompiuteriui suprantamą apdorojimo formą ir kad skaičių saugojimas būtų kompaktiškas.',
      'Kad kiekvienas skaičius visada užimtų tiksliai 6 baitus.',
      'Nes kompiuteris negali saugoti neigiamų skaičių.',
    ],
    correctIndex: 1,
    explanation: 'Realus 2 balų Moodle klausimas! Du esminiai tikslai: patogus pervedimas į apdorojimo formą ir kompaktiškas saugojimas.',
  },
];

// 2. Real Moodle Multi-Select Questions (2–3 pts each!)
export const PAST_MOODLE_MULTI: MoodleMultiSelectQuestion[] = [
  {
    id: 'arch-m1',
    topicNumber: 9,
    points: 3,
    prompt: 'Pažymėkite visus teiginius, TEISINGAI apibūdinančius bazinį registrą ir bazinį adresą (Moodle 3 balai):',
    options: [
      'Keičiant bazinio registro turinį, ta pati komanda gali veikti bet kurioje laisvoje operatyviosios atminties vietoje.',
      'Bazinis registras nurodomas visose komandose, kurios NESUSIETOS su tam tikru operatyviosios atminties adresu.',
      'Komandoje bazinis adresas KARTAIS nurodomas bazinio registro numeriu.',
      'Bazinis registras nurodomas visose komandose, kurios susietos su tam tikru operatyviosios atminties adresu.',
      'Baziniame registre yra saugomas bazinis adresas.',
      'Komandoje bazinis adresas nurodomas bazinio registro numeriu.',
      'Bazinis adresas visada nurodo atminties pradžią.',
      'Bazinis adresas – tai vieta kompiuterio atmintyje, nuo kurios pradedami skaičiuoti adresai.',
      'Baziniame registre visada yra saugomas nulinis adresas.',
      'Bazinio registro turinys nekinta.',
    ],
    correctIndices: [0, 3, 4, 5, 7],
    explanation:
      '5 teisingi teiginiai! Pagrindiniai spąstai: „kartais nurodomas“ (neteisinga – visada nurodomas numeriu), „nesusietos“ (turi būti susietos), „visada nurodo atminties pradžią“ (netiesa – bazinį adresą galima keisti).',
  },
  {
    id: 'arch-m2',
    topicNumber: 12,
    points: 3,
    prompt: 'Pažymėkite veiksmus, kurie priskiriami BENDRIESIEMS dvejetainių komandų algoritmams:',
    options: [
      'Nustatyti duomenų vykdomuosius adresus',
      'Pervesti skaičių į formą su fiksuotu tašku',
      'Atlikti logines operacijas',
      'Persiųsti duomenis nurodytu adresu',
      'Nustatyti komandų adresus bei atlikti jų keitimus operatyviojoje atmintyje',
      'Suteikti galimybę panaudoti atliktų operacijų rezultatus',
      'Atlikti aritmetinius veiksmus su duomenimis',
      'Įsiminti rezultatus',
    ],
    correctIndices: [0, 4, 5, 7],
    explanation:
      'Bendriesiems algoritmams priklauso tik 4 bendro valdymo veiksmai: vykdomųjų adresų nustatymas, komandų adresų nustatymas/keitimas, rezultatų įsiminimas ir galimybės panaudoti rezultatus suteikimas. Kiti 4 priklauso atskirų komandų grupėms.',
  },
  {
    id: 'arch-m3',
    topicNumber: 3,
    points: 2,
    prompt: 'Pažymėkite visus teiginius, kurie būdingi KINTAMO ILGIO įrašams:',
    options: [
      'Suvienodintas bendras įrašų ilgis',
      'Ieškant naujo įrašo, jo ilgį kaskart reikia nustatyti programiniu būdu',
      'Suvienodinti įrašų komponentų ilgiai',
      'Neracionaliai naudojama kompiuterio atmintis',
      'Lengvas reikiamo įrašo radimas peržiūrint iš eilės',
      'Racionaliai naudojama kompiuterio atmintis (neturi pastovaus ilgio trūkumų)',
      'Įrašai vieni nuo kitų skiriami specialiu ženklu (pvz., „/“)',
    ],
    correctIndices: [1, 5, 6],
    explanation:
      'Kintamo ilgio įrašams būdinga: specialus skyriklis „/“, racionalus atminties naudojimas, tačiau ilgį kaskart reikia nustatyti programiškai (o keičiant atsiranda „skylės“ arba perstūmimas).',
  },
  {
    id: 'arch-m4',
    topicNumber: 3,
    points: 2,
    prompt: 'Pažymėkite visus teiginius, kurie būdingi PASTOVAUS ILGIO įrašams:',
    options: [
      'Įrašai vieni nuo kitų skiriami specialiu pabaigos ženklu „/“',
      'Lengvas reikiamo įrašo radimas peržiūrint iš eilės',
      'Suvienodintas bendras įrašų ilgis arba įrašų komponentų ilgiai',
      'Suradus klaidingą įrašą, jį lengva pakeisti teisingu',
      'Neracionaliai naudojama kompiuterio atmintis',
      'Pataisius į trumpesnį susidaro „skylės“',
    ],
    correctIndices: [1, 2, 3, 4],
    explanation:
      'Pastovaus ilgio įrašai lengvai randami ir pakeičiami, gali būti suvienodinti tarpais, tačiau neracionaliai naudoja atmintį.',
  },
];

// 3. Real Moodle Matching Questions (2 pts each)
export const PAST_MOODLE_MATCHING: MoodleMatchingQuestion[] = [
  {
    id: 'arch-match1',
    topicNumber: 3,
    points: 2,
    prompt: 'Parinkite tinkamus duomenų sankaupos struktūrų apibrėžimus:',
    pairs: [
      { left: 'Duomenų masyvas', right: 'Įvardyta vienodo tipo duomenų aibė, kurios elementai identifikuojami indeksais' },
      { left: 'Duomenų failas', right: 'Identifikuota logiškai arba fiziškai susietų įrašų aibė' },
      { left: 'Duomenų įrašas', right: 'Duomenų sankaupos elementas, kurio vidinių dalių duomenų tipai gali būti skirtingi' },
      { left: 'Duomenų laukas', right: 'Duomenims skirta, bet dar neužpildyta atminties dalis' },
    ],
    explanation: 'Tikslus Moodle sujungimo klausimas iš 6 paskaitos skaidrių.',
  },
  {
    id: 'arch-match2',
    topicNumber: 9,
    points: 2,
    prompt: 'Pasirinkite tinkamus kintamo ilgio dvejetainių komandų formatų trumpus apibūdinimus:',
    pairs: [
      { left: 'RR', right: 'Registras – registras (2 baitai)' },
      { left: 'RX', right: 'Registras – indeksuojama atmintis (4 baitai)' },
      { left: 'RS', right: 'Registras – atmintis (4 baitai)' },
      { left: 'SI', right: 'Atmintis – tiesioginis operandas (4 baitai)' },
      { left: 'SS', right: 'Atmintis – atmintis (6 baitai)' },
    ],
    explanation: 'Labai dažnas Moodle sujungimo klausimas! Atkreipk dėmesį: RX = indeksuojama atmintis, RS = atmintis.',
  },
  {
    id: 'arch-match3',
    topicNumber: 7,
    points: 2,
    prompt: 'Formaliai baigtinį automatą galima užrašyti penkiuke A = (X, Z, S, δ, λ). Parinkite elementų paaiškinimus:',
    pairs: [
      { left: 'X', right: 'Baigtinis įėjimo alfabetas' },
      { left: 'Z', right: 'Baigtinis išėjimo alfabetas' },
      { left: 'S', right: 'Baigtinė būsenų aibė' },
      { left: 'δ (delta)', right: 'Automato perėjimo funkcija' },
      { left: 'λ (lambda)', right: 'Automato išėjimo funkcija' },
    ],
    explanation: 'Penkiukė A = (X, Z, S, δ, λ) beveik kiekvienais metais pasirodo Moodle teste.',
  },
  {
    id: 'arch-match4',
    topicNumber: 6,
    points: 2,
    prompt: 'Parinkite tinkančius programinės įrangos rūšių apibrėžimus:',
    pairs: [
      { left: 'Sisteminė PĮ', right: 'Visoms taikomosioms programoms bendra, susisteminta programinė įranga' },
      { left: 'Taikomoji PĮ', right: 'Skirta tikslinėms uždavinio funkcijoms realizuoti' },
      { left: 'Tipinė PĮ', right: 'Apima bendrojo pobūdžio, plačiai paplitusius uždavinius' },
      { left: 'Specialioji PĮ', right: 'Skirta konkrečios institucijos originaliam projektui realizuoti' },
    ],
    explanation: 'Taikomoji PĮ skirstoma į tipinę (bendriems uždaviniams) ir specialiąją (konkrečiai institucijai).',
  },
  {
    id: 'arch-match5',
    topicNumber: 1,
    points: 2,
    prompt: 'Sujunkite informacijos rūšiavimo požymius su juos atitinkančiomis rūšimis:',
    pairs: [
      { left: 'Pagal apdorojimo periodus', right: 'Pradinė, tarpinė, rezultatinė' },
      { left: 'Pagal sprendžiamų uždavinių rūšis', right: 'Operatyvi, uždara, komercinė, mokslinė, ekonominė' },
      { left: 'Pagal reikšmę', right: 'Teisinga, klaidinga, visa, ne visa, prieštaringa, nereikalinga' },
    ],
    explanation: 'Klasikinis 1 temos sujungimo klausimas Moodle sistemoje.',
  },
];

// 4. Real Moodle Cloze / Dropdown Fill-in-the-Blank Questions (1–2 pts)
export const PAST_MOODLE_CLOZE: MoodleClozeQuestion[] = [
  {
    id: 'arch-c1',
    topicNumber: 7,
    points: 2,
    prompt: 'Įrašydami tinkamus žodžius apibūdinkite Mili ir Muro automatus:',
    segments: [
      'Mili automato ',
      { blankIndex: 0, options: ['išėjimas', 'perėjimas', 'įėjimas'], correct: 'išėjimas' },
      ' priklauso ir nuo ',
      { blankIndex: 1, options: ['būsenos', 'išėjimo', 'laiko'], correct: 'būsenos' },
      ', ir nuo tuo metu paduoto ',
      { blankIndex: 2, options: ['įėjimo signalo', 'išėjimo signalo', 'taktinio signalo'], correct: 'įėjimo signalo' },
      '. Muro automato ',
      { blankIndex: 3, options: ['išėjimas', 'įėjimas', 'alfabetas'], correct: 'išėjimas' },
      ' priklauso tik nuo jo ',
      { blankIndex: 4, options: ['būsenos', 'įėjimo signalo', 'perėjimo'], correct: 'būsenos' },
      '.',
    ],
    explanation: 'Mili: z_t = λ(x_t, s_t) (būsena + įėjimas). Muro: z_t = λ(s_t) (tik būsena).',
  },
  {
    id: 'arch-c2',
    topicNumber: 7,
    points: 2,
    prompt: 'Užpildykite teiginį apie baigtinio automato pateikimą grafo pavidalu:',
    segments: [
      'Grafo viršūnes atitinka automato ',
      { blankIndex: 0, options: ['būsenos', 'perėjimai', 'įėjimo signalai'], correct: 'būsenos' },
      ', grafo lankus atitinka automato ',
      { blankIndex: 1, options: ['perėjimai', 'būsenos', 'išėjimo signalai'], correct: 'perėjimai' },
      ', šalia grafo lankų pažymimi ',
      { blankIndex: 2, options: ['įėjimo signalai', 'tik būsenos', 'tik rezultatai'], correct: 'įėjimo signalai' },
      '. Mili automato išėjimo signalai pažymimi šalia ',
      { blankIndex: 3, options: ['grafo lankų', 'viršūnių'], correct: 'grafo lankų' },
      ', o Muro – šalia ',
      { blankIndex: 4, options: ['viršūnių', 'grafo lankų'], correct: 'viršūnių' },
      '.',
    ],
    explanation: 'Grafe: viršūnės = būsenos, lankai = perėjimai; Mili z prie lanko (x/z), Muro z prie viršūnės.',
  },
  {
    id: 'arch-c3',
    topicNumber: 1,
    points: 1,
    prompt: 'Nurodykite teisingus informacijos apdorojimo lygių numerius (1, 2, 3 didėjimo tvarka — Moodle #18):',
    segments: [
      'Lygis ',
      { blankIndex: 0, options: ['1', '2', '3'], correct: '1' },
      ': kompiuterinis apdorojimas informacijos nekeičia, kompiuteris naudojamas kaip fizinis įrankis.  Lygis ',
      { blankIndex: 1, options: ['1', '2', '3'], correct: '2' },
      ': naudotojui pateikiama kito naudotojo informacija jam reikiama forma.  Lygis ',
      { blankIndex: 2, options: ['1', '2', '3'], correct: '3' },
      ': apdorojimo rezultatas yra nauja informacija (skaičiai, žodžiai, kodai).',
    ],
    explanation: '1 – nekeičia (įrankis); 2 – pakeičia formą kitam naudotojui; 3 – sukuria naują informaciją.',
  },
];

// 5. Additional Real Open Moodle Essay Prompts (2–3 pts from screenshots & docx)
export const EXTRA_REAL_ESSAY_QUESTIONS: OralQuestion[] = [
  {
    id: 'essay-rx',
    topicId: 'it-09',
    topicNumber: 9,
    question:
      '[Moodle · 3 balai] Apibrėžkite RX formato komandas, nurodydami visus 5 reikalaujamus punktus (pavidalą, ilgį baitais, bitų išsidėstymą, tikrojo adreso formulę, vykdymo schemą).',
    mustMention: [
      'Bendras pavidalas: OK R₁ D₂(X₂ B₂)',
      'Ilgis: 4 baitai (32 bitai)',
      'Bitai: OK(0–7), R₁(8–11), X₂(12–15), B₂(16–19), D₂(20–31)',
      'Tikrasis adresas: A₂tikras = D₂ + (X₂) + (B₂)',
      'Vykdymo schema: (R₁) α (A₂tikras) → R₁',
    ],
    modelAnswer:
      'RX (registras–indeksuojama atmintis): bendras pavidalas OK R₁ D₂(X₂ B₂). Ilgis – 4 baitai. Išdėstymas bitais: OK (0–7), R₁ (8–11), X₂ (12–15), B₂ (16–19), D₂ (20–31). Antrojo operando tikrasis adresas: A₂tikras = D₂ + (X₂) + (B₂). Vykdymo schema: (R₁) α (A₂tikras) → R₁.',
  },
  {
    id: 'essay-rs',
    topicId: 'it-09',
    topicNumber: 9,
    question:
      '[Moodle · 3 balai] Apibrėžkite RS formato komandas, nurodydami visus 5 reikalaujamus punktus (atsargiai – senuose užrašuose čia buvo klaidų!).',
    mustMention: [
      'Bendras pavidalas: OK R₁ R₃ D₂(B₂) (NE M₁ ir NE X₂!)',
      'Ilgis: 4 baitai (32 bitai)',
      'Bitai: OK(0–7), R₁(8–11), R₃(12–15), B₂(16–19), D₂(20–31)',
      'Tikrasis adresas: A₂tikras = D₂ + (B₂)',
      'Vykdymo schema: (R₁) α (A₂tikras) → R₃ (rezultatas į R₃!)',
    ],
    modelAnswer:
      'RS (registras–atmintis): bendras pavidalas OK R₁ R₃ D₂(B₂). Ilgis – 4 baitai. Išdėstymas bitais: OK (0–7), R₁ (8–11), R₃ (12–15), B₂ (16–19), D₂ (20–31). Antrojo operando tikrasis adresas: A₂tikras = D₂ + (B₂). Vykdymo schema: (R₁) α (A₂tikras) → R₃.',
  },
  {
    id: 'essay-slinkis',
    topicId: 'it-09',
    topicNumber: 9,
    question: '[Moodle · 2 balai] Vienas iš dvejetainių komandų operandų elementų yra slinkis. Paaiškinkite šio elemento paskirtį.',
    mustMention: [
      'Nurodo adresuojamo objekto padėtį bazinio adreso atžvilgiu',
      'Sudėjus bazinio registro turinį (B) su slinkiu D gaunamas tikrasis adresas RAM',
      'Formulė: A_tikras = (B) + D (arba su indeksiniu: (B) + D + (X))',
    ],
    modelAnswer:
      'Slinkis (D) nurodo adresuojamo objekto padėtį bazinio adreso atžvilgiu. Sudėjus bazinio registro turinį su slinkiu, gaunamas tikrasis adresas operatyviojoje atmintyje: A_tikras = (B) + D.',
  },
  {
    id: 'essay-lenteles',
    topicId: 'it-01',
    topicNumber: 1,
    question: '[Moodle · 2 balai] Viena populiariausių informacijos pateikimo formų yra lentelės. Parašykite pagrindinius veiksnius, nulėmusius lentelių populiarumą.',
    mustMention: [
      'Įprasta, aiški ir lengvai suvokiama bet kuriam naudotojui forma',
      'Lentelėmis pateikiamą informaciją nesunku transformuoti į matematinę konstrukciją – reliacines aibes',
      'Aibės turi išvystytą matematinį aparatą informacijai paversti duomenimis',
    ],
    modelAnswer:
      'Lentelė yra bet kuriam naudotojui įprasta, lengvai suvokiama pateikimo forma, o svarbiausia – lentelėmis pateikiamą informaciją nesunku transformuoti į matematinę konstrukciją (reliacines aibes), turinčią išvystytą matematinį aparatą duomenų apdorojimui.',
  },
  {
    id: 'essay-ciklas',
    topicId: 'it-12',
    topicNumber: 12,
    question: '[Moodle · 2 balai] Apibrėžkite ciklo sąvoką ir paaiškinkite jo vykdymą.',
    mustMention: [
      'Komanda ar komandų grupė, kurios operacijų vykdymas kartojamas numatytą kartų skaičių arba pagal sąlygą',
      'Jei ciklas turi būti vykdomas → valdymas perduodamas į ciklo pradžios adresą',
      'Jei ciklas neturi būti vykdomas → valdymas perduodamas į komandos, esančios už ciklo, adresą',
    ],
    modelAnswer:
      'Ciklas – tai komanda ar komandų grupė, kurios operacijų vykdymas kartojamas iš anksto numatytą kartų skaičių arba pagal nurodytą sąlygą. Valdymas perduodamas į ciklo pradžios adresą, jeigu ciklas turi būti vykdomas, ir į komandos, esančios už ciklo, adresą, jeigu ciklas neturi būti vykdomas.',
  },
  {
    id: 'essay-aritmetines',
    topicId: 'it-12',
    topicNumber: 12,
    question: '[Moodle · 2 balai] Apibūdinkite aritmetinių operacijų komandų grupę (pogrupiai, modifikacijos, pagalbinės).',
    mustMention: [
      'Pagrindinės (4 pogrupiai): sudėtis, atimtis, daugyba, dalyba',
      '3 modifikacijos: paprasta, su dvigubu duomenų ilgiu baitais, su slankiuoju tašku',
      'Pagalbinės (bent 4–5): pervedimas į slankųjį / fiksuotą, norminimas, mažiausios sandaugos skiltys, dalybos liekana, apvalinimas, apvalinimo blokavimas, dvejetainių 1 kiekis',
    ],
    modelAnswer:
      'Aritmetinių operacijų komandos skirstomos į pagrindines (sudėties, atimties, daugybos, dalybos) ir pagalbines. Kiekviename pagrindiniame pogrupyje yra 3 modifikacijos: paprasta, su dvigubu duomenų ilgiu baitais ir su slankiuoju tašku. Pagalbinės komandos: pervedimas į slankųjį ir fiksuotą tašką, norminimas, sandaugos mažiausiųjų skilčių ir dalybos liekanos nustatymas, apvalinimas, apvalinimo blokavimas, dvejetainių vienetų kiekio nustatymas.',
  },
  {
    id: 'essay-valdymo',
    topicId: 'it-12',
    topicNumber: 12,
    question: '[Moodle · 2 balai] Apibūdinkite valdymo operacijų komandų grupę ir išvardinkite jos komandas.',
    mustMention: [
      'Apibrėžimas: nutraukia natūralią nuoseklią komandų vykdymo tvarką ir atlieka šuolius bei perėjimus',
      'Stabdos ir pertraukties drausties/leidimo komandos',
      'Nesąlyginės ir sąlyginės pereigos komandos',
      'Pereigos į paprogramę (grįžtama į kitą komandą po kreipinio) ir ciklo komandos',
    ],
    modelAnswer:
      'Valdymo operacijų komandos – komandos, kurios nutraukia natūralią nuoseklią programos komandų vykdymo tvarką ir atlieka šuolius bei perėjimus. Šiai grupei priklauso: programos stabdos, pertraukties drausties ar leidimo, nesąlyginės pereigos, sąlyginės pereigos (išsišakojimo), pereigos į paprogramę ir ciklo komandos.',
  },
  {
    id: 'essay-float-theory',
    topicId: 'it-10',
    topicNumber: 10,
    question: '[Moodle · 2 balai] Apibūdinkite skaičių pateikimą atmintyje su slankiuoju tašku.',
    mustMention: [
      'Formulė x = ±m · a^p (ženklas, mantisė 0 < m < 1, sistemos pagrindas a, sveika eilė p)',
      'Normalizuotas pavidalas: pirmasis mantisės skaitmuo po kablelio ≠ 0',
      'Eilė p parodo, per kiek pozicijų perkelti kablelį (p > 0 į dešinę, p < 0 į kairę)',
      'Dvejetainis 6 baitų ląstelėje: 0 b ženklas, 1–39 b mantisė, 40 b eilės ženklas, 41–47 b eilė',
    ],
    modelAnswer:
      'Bet kurioje skaičiavimo sistemoje nelygų nuliui skaičių galima užrašyti forma x = ±m · a^p, kur ± yra skaičiaus ženklas, m – mantisė (privaloma 0 < m < 1), a – skaičiavimo sistemos pagrindas (10, 16 ar 2), o p – sveikoji eilė, parodanti per kiek pozicijų perkelti kablelį (teigiama – į dešinę, neigiama – į kairę). Jei pirmasis skaitmuo po kablelio ≠ 0, pavidalas vadinamas normalizuotu. Dvejetainiai skaičiai saugomi 6 baitų ląstelėje: 0 bitas – ženklas, 1–39 – mantisė, 40 – eilės ženklas, 41–47 – eilė.',
  },
];

// 6. Verified Myth-Busters: Common mistakes found in old study notes!
export const OLD_NOTES_TRAPS: OldNotesTrapAlert[] = [
  {
    id: 'trap-hex-struct',
    topicNumber: 10,
    title: 'Šešioliktainio supakuoto skaičiaus struktūros baitas: 2-tainis ar 16-tainis?',
    oldMistake: 'Senuose konspektuose struktūros baitas kartais rašomas 16-taine (pvz., 7A14DDE73AA58B).',
    verified2026: 'Struktūros baitą BŪTINA pateikti DVEJETAINIU pavidalu (01111010 14DDE73AA58B), o pačią reikšmę galima rašyti 16-taine arba 2-taine!',
    whyItMatters: 'Parašius 16-tainį struktūros baitą (7A...), galima netekti taškų už uždavinį.',
  },
  {
    id: 'trap-rs-format',
    topicNumber: 9,
    title: 'RS formato klaida senuose konspektuose',
    oldMistake: 'Senuose užrašuose prie RS buvo parašyta „OK M1 D2(X2 B2)“ arba „OK R1 R3 D2“ ir „R3(16;19)“, visiškai praleidžiant B₂.',
    verified2026: 'Tikslus RS pavidalas: OK R₁ R₃ D₂(B₂) (4 baitai). Bitai: OK(0–7), R₁(8–11), R₃(12–15), B₂(16–19), D₂(20–31). Adresas: A₂ = D₂ + (B₂). Schema: (R₁) α (A₂) → R₃.',
    whyItMatters: 'Komandos formato apibrėžimas vertas 3 balų — viena praleista dalis kainuoja taškus.',
  },
  {
    id: 'trap-struct-addr',
    topicNumber: 3,
    title: '„Kaip nustatomas duomenų struktūros adresas?“ (dažna klaida)',
    oldMistake: 'Dažnai rašoma: „Pirmojo baito adresas yra 0, o paskutiniojo n“ — tai aprašo VISOS RAM atminties numeraciją, o ne duomenų struktūros adresą!',
    verified2026: 'Duomenų struktūrų adresai – tų struktūrų PIRMOJO BAITO adresai kompiuterio atmintyje; tai dvejetainiai adresai, vadinami absoliučiais adresais.',
    whyItMatters: 'Tai klasikinis 2 balų atviras klausimas — tikslus atsakymas trunka 1 sakinį.',
  },
  {
    id: 'trap-float-sign',
    topicNumber: 10,
    title: 'Slankiojo taško eilės p ženklas ir praleistas kablelis',
    oldMistake: 'Dažna klaida: „jei skaičius > 0, laipsnis teigiamas, jei < 0 – neigiamas“ arba pamirštamas kablelis (-0A3*16^5).',
    verified2026: 'Eilės p ženklas priklauso NE nuo skaičiaus ženklo, o nuo to, kur keliamas kablelis (|x| ≥ 1 → p > 0; 0 < |x| < 1 → p ≤ 0)! Pvz., -A3000 = -0,A3·16^5 (neigiamas skaičius, bet TEIGIAMA eilė +5!).',
    whyItMatters: 'Dažniausia klaida praktinėse užduotyse ir atvirame 2 balų klausime.',
  },
  {
    id: 'trap-word-swap',
    topicNumber: 1,
    title: 'Vieno žodžio spąstai testuose',
    oldMistake: 'Lengva suklysti pažymint „Formalizuotas informatikos vaizdinys“ (vietoj „informacijos“) arba „bazinis adresas kartais nurodomas registro numeriu“ (vietoj „nurodomas“).',
    verified2026: '1 ir 3 balų testuose skaityk KIEKVIENĄ žodį: Formalizuotas (ne Formatizuotas), informacijos (ne informatikos), visuomeninės (ne asmeninės), susietos (ne nesusietos).',
    whyItMatters: 'Per 10 sekundžių gali prarasti arba lengvai pasiimti garantuotus taškus.',
  },
  {
    id: 'trap-f4-typo',
    topicNumber: 10,
    title: 'Atidumo klaida su 16-tainiais skaitmenimis (+0,000000F4)',
    oldMistake: 'Skubant skaitmuo F kartais nuskaitomas kaip 7 arba neteisingai suskaičiuojami nuliai po kablelio.',
    verified2026: 'Teisingas atsakymas: +0,F4·16^-6 (6 nuliai po kablelio → kablelis keliamas 6 pozicijas į kairę, todėl p = -6).',
    whyItMatters: 'Skaičiuojant daug nulių (kaip -0,00000000000954 → 11 nulių → -0,954·10^-11), visada grupuok nulius po 3!',
  },
];

// Real exact practical problems seen in past Moodle exams (verified for 2026 rules!)
export interface PastPracticalCase {
  id: string;
  sourceLabel: string;
  type: 'packed_dec' | 'packed_hex' | 'float_dec' | 'float_hex';
  inputValue: string;
  prompt: string;
  canonical2026: string;
  note2026?: string;
  steps: { title: string; detail: string; highlight?: string }[];
  checkAnswer: (raw: string) => boolean;
}

const clean = (s: string) => s.replace(/\s+/g, '').toUpperCase();
const normFloat = (s: string) =>
  s
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '')
    .replace(/\./g, ',')
    .replace(/[·×X]/g, '*')
    .replace(/\*\*/g, '^')
    .replace(/\^\+/g, '^');

export const PAST_EXAM_PRACTICAL_CASES: PastPracticalCase[] = [
  {
    id: 'past-p1',
    sourceLabel: 'Egzamino pavyzdys #1',
    type: 'packed_dec',
    inputValue: '-315.637+91.3813-713',
    prompt: 'Duota dešimtainių skaičių seka. Užrašykite šešioliktainių kodų seką supakuota forma:',
    canonical2026: 'F315D637E91D3813F713',
    steps: [
      { title: '1. Koduojame ženklus ir taškus', detail: '„-“ → F, „+“ → E, „.“ → D; skaitmenys lieka tie patys.' },
      { title: '2. Sekos sujungimas', detail: '-315.637 → F315D637 | +91.3813 → E91D3813 | -713 → F713', highlight: 'F315D637E91D3813F713' },
    ],
    checkAnswer: (u) => clean(u) === 'F315D637E91D3813F713',
  },
  {
    id: 'past-p2',
    sourceLabel: 'Egzamino pavyzdys #2 (2 balai)',
    type: 'packed_hex',
    inputValue: '+14DDE73.AA58B',
    prompt: 'Duotas šešioliktainis skaičius. Užrašykite supakuota forma (2026 m. taisyklė: struktūros baitas DVEJETAINIS!):',
    canonical2026: '01111010 14DDE73AA58B',
    note2026: '2026 m. skaidrės reikalauja struktūros baitą pateikti dvejetainiu pavidalu (01111010), nors senuose atsakymuose rašyta 7A.',
    steps: [
      { title: '1. Skaičiuojame skaitmenų kiekius', detail: 'Sveikoji dalis 14DDE73 turi 7 skaitm. (x = 7 = 0111₂). Trupmeninė AA58B turi 5 skaitm. (y = 5 = 101₂).' },
      { title: '2. Ženklo bitas ir struktūros baitas', detail: 'Ženklas „+“ → 0. Struktūros baitas: 0111 101 0 → 01111010 (16-taine 7A).', highlight: '01111010 14DDE73AA58B' },
    ],
    checkAnswer: (u) => clean(u) === '0111101014DDE73AA58B',
  },
  {
    id: 'past-p3',
    sourceLabel: 'Egzamino pavyzdys #3',
    type: 'packed_hex',
    inputValue: '+D6B7FE1.6AC93',
    prompt: 'Duotas šešioliktainis skaičius. Užrašykite supakuota forma (2026 m. taisyklė: struktūros baitas DVEJETAINIS!):',
    canonical2026: '01111010 D6B7FE16AC93',
    steps: [
      { title: '1. Sveikosios ir trupmeninės ilgiai', detail: 'D6B7FE1 → 7 skaitm. (0111); 6AC93 → 5 skaitm. (101); ženklas + → 0.' },
      { title: '2. Galutinis atsakymas (2026 m.)', detail: 'Struktūros baitas 01111010 + skaitmenys be taško:', highlight: '01111010 D6B7FE16AC93' },
    ],
    checkAnswer: (u) => clean(u) === '01111010D6B7FE16AC93',
  },
  {
    id: 'past-p4',
    sourceLabel: 'Egzamino pavyzdys #4',
    type: 'float_dec',
    inputValue: '-0,00000000000954',
    prompt: 'Užrašykite šio dešimtainio skaičiaus normalizuoto pavidalo formą su slankiuoju tašku (atsargiai suskaičiuokite nulius!):',
    canonical2026: '-0,954·10^-11',
    steps: [
      { title: '1. Suskaičiuojame nulius iškart po kablelio', detail: '0, [000 000 000 00] 954 → lygiai 11 nulių po kablelio!' },
      { title: '2. Normalizuota mantisė 0 < m < 1 ir eilė', detail: 'Mantisė = 0,954. Kad gautume pradinį skaičių, kablelį keliame 11 poz. į kairę → p = -11.', highlight: '-0,954·10^-11' },
    ],
    checkAnswer: (u) => normFloat(u) === '-0,954*10^-11',
  },
  {
    id: 'past-p5',
    sourceLabel: 'Egzamino pavyzdys #5 (2 balai)',
    type: 'float_hex',
    inputValue: '-A3000',
    prompt: 'Duotas šešioliktainis skaičius. Užrašykite normalizuotą formą su slankiuoju tašku (nepamirškite kablelio po 0!):',
    canonical2026: '-0,A3·16^5',
    steps: [
      { title: '1. Normalizuota mantisė (0 < m < 1)', detail: 'Kablelį perkeliame prieš pirmąjį skaitmenį A: m = 0,A3 (5 pozicijos: A, 3, 0, 0, 0).' },
      { title: '2. Eilė prie pagrindo 16', detail: 'Nors skaičius neigiamas, jo modulis > 1, todėl kablelį reikėtų kelti 5 poz. į dešinę → p = +5.', highlight: '-0,A3·16^5' },
    ],
    checkAnswer: (u) => normFloat(u) === '-0,A3*16^5',
  },
  {
    id: 'past-p6',
    sourceLabel: 'Egzamino pavyzdys #3',
    type: 'float_hex',
    inputValue: '+0,000000F4',
    prompt: 'Duotas šešioliktainis skaičius. Užrašykite normalizuotą formą su slankiuoju tašku:',
    canonical2026: '+0,F4·16^-6',
    steps: [
      { title: '1. Suskaičiuojame nulius po kablelio', detail: '0, [000 000] F4 → 6 nuliai po kablelio.' },
      { title: '2. Normalizuotas pavidalas', detail: 'Mantisė 0,F4, eilė p = -6 (pagrindas 16):', highlight: '+0,F4·16^-6' },
    ],
    checkAnswer: (u) => normFloat(u) === '+0,F4*16^-6' || normFloat(u) === '0,F4*16^-6',
  },
  {
    id: 'past-p7',
    sourceLabel: 'Egzamino pavyzdys #3',
    type: 'float_dec',
    inputValue: '-3470000000000000',
    prompt: 'Duotas didelis dešimtainis skaičius. Užrašykite normalizuotą formą su slankiuoju tašku:',
    canonical2026: '-0,347·10^16',
    steps: [
      { title: '1. Suskaičiuojame visus skaitmenis', detail: '347 (3 skaitm.) + 13 nulių (000 000 000 000 0) = 16 skaitmenų.' },
      { title: '2. Normalizuotas pavidalas', detail: 'Mantisė 0,347, eilė p = +16:', highlight: '-0,347·10^16' },
    ],
    checkAnswer: (u) => normFloat(u) === '-0,347*10^16',
  },
];
