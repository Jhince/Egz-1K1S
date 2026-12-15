export interface CppCodeCheckRule {
  label: string;
  test: (code: string) => boolean;
  failTip: string;
}

export interface CppCodingTask {
  id: string;
  numberLabel: string;
  title: string;
  difficulty: 'Lengvas' | 'Vidutinis' | 'Sunkesnis';
  source: string;
  inputChannel: string;
  outputChannel: string;
  timeLimit: string;
  memoryLimit: string;
  statement: string;
  inputSpec: string;
  outputSpec: string;
  examples: { input: string; output: string; note?: string }[];
  starterCode: string;
  hints: string[];
  edgeCases: string[];
  checkRules: CppCodeCheckRule[];
  referenceSolution: string;
}

export const CPP_CODING_TASKS: CppCodingTask[] = [
  {
    id: 'cpp-task-1',
    numberLabel: '1',
    title: 'Apšilimui',
    difficulty: 'Lengvas',
    source: 'Egzamino praktinė užduotis #1',
    inputChannel: 'standard input (cin)',
    outputChannel: 'ats.txt (FAILAS!)',
    timeLimit: '1 s',
    memoryLimit: '1024 MB',
    statement:
      'Duota N ilgio skaičių seka ir reikšmė K. Raskite visų, nemažesnių nei K (a ≥ K), elementų sumą.',
    inputSpec: 'Pirmoje eilutėje natūralus skaičius N ir sveikas skaičius K (1 ≤ N ≤ 100, -10⁶ ≤ K ≤ 10⁶). Antroje eilutėje N sveikų skaičių a (-10⁶ ≤ a ≤ 10⁶).',
    outputSpec: 'Į failą ats.txt išveskite sumą, o jeigu tokia neegzistuoja, išveskite NE.',
    examples: [
      { input: '5 4\n8 2 5 6 3', output: '19', note: '8 + 5 + 6 = 19 (išvedama į ats.txt!)' },
      { input: '3 10\n1 5 9', output: 'NE', note: 'Nėra nė vieno a ≥ 10' },
    ],
    starterCode: `#include <iostream>
#include <fstream>
using namespace std;

int main() {
    int n;
    long long k;
    cin >> n >> k;

    // Parašyk savo sprendimą čia (nepamiršk ats.txt ir found vėliavėlės!)

    return 0;
}`,
    hints: [
      'Nuskaityk N skaičių cikle for. Jei a >= k, pridėk a prie sum ir pažymėk bool found = true.',
      'Išvedimui BŪTINAI atidaryk ofstream out("ats.txt"); ir tikrink if (found) out << sum; else out << "NE";',
    ],
    edgeCases: [
      'Išvestis turi eiti į failą „ats.txt“, o ne į cout!',
      'Jei tinkami skaičiai yra pvz. -5 ir +5 (K = -10), jų suma = 0, bet ji EGZISTUOJA → išvesti 0, ne NE!',
      'Naudok long long sumai, nes 100 × 10⁶ telpa, bet geras įprotis visoms sumoms.',
    ],
    checkRules: [
      {
        label: 'Įtraukta <fstream> ir atidarytas failas „ats.txt“',
        test: (c) => /fstream/.test(c) && /ats\.txt/.test(c),
        failTip: 'Ši užduotis reikalauja išvesti rezultatą į failą ofstream out("ats.txt"); (įtrauk #include <fstream>).',
      },
      {
        label: 'Tikrinama sąlyga >= (nemažesnių nei K)',
        test: (c) => />=/.test(c),
        failTip: 'Sąlygoje parašyta „nemažesnių nei K“, t. y. a >= k (ne griežtai >).',
      },
      {
        label: 'Naudojama boolean vėliavėlė (arba skaitiklis) vietoj sum == 0 ir išvedama „NE“',
        test: (c) => /"NE"/.test(c) && (/\bbool\b/.test(c) || /\bcnt\b|\bkiek\b|\bcount\b/i.test(c)),
        failTip: 'Naudok bool found = false (arba skaitiklį), kad suma == 0 neišvestų „NE“ klaidingai, ir nepamiršk išvesti "NE".',
      },
    ],
    referenceSolution: `#include <fstream>
#include <iostream>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    long long k;
    if (!(cin >> n >> k)) return 0;

    long long sum = 0;
    bool found = false;
    for (int i = 0; i < n; ++i) {
        long long a;
        cin >> a;
        if (a >= k) {
            sum += a;
            found = true;
        }
    }

    ofstream out("ats.txt");
    if (found) out << sum << '\\n';
    else out << "NE\\n";
    return 0;
}`,
  },
  {
    id: 'cpp-task-2',
    numberLabel: '2',
    title: 'Meškerės vargai',
    difficulty: 'Lengvas',
    source: 'Egzamino praktinė užduotis #2',
    inputChannel: 'standard input (cin)',
    outputChannel: 'standard output (cout)',
    timeLimit: '1 s',
    memoryLimit: '1024 MB',
    statement:
      'Žvejys turi X eurų (0 ≤ X ≤ 999). Kiekvieną dieną jo santaupos padidinamos 5 kartus. Kai santaupos tampa keturženklės (≥ 1000), jis atleidžiamas. Išveskite geriausios meškerės, kurią jis gali įsigyti, pavadinimą:\n• Vaikiška meškerė — 1000 eur\n• Karšinė plūdinukė — 2100 eur\n• Šaminis spiningas — 4500 eur',
    inputSpec: 'Vienas sveikas skaičius X (0 ≤ X ≤ 999).',
    outputSpec: 'Išveskite tikslų geriausios meškerės pavadinimą.',
    examples: [
      { input: '44', output: 'Vaikiška meškerė', note: '44 → 220 → 1100 (≥ 1000)' },
      { input: '97', output: 'Karšinė plūdinukė', note: '97 → 485 → 2425 (≥ 2100)' },
      { input: '37', output: 'Šaminis spiningas', note: '37 → 185 → 925 → 4625 (≥ 4500)' },
    ],
    starterCode: `#include <iostream>
using namespace std;

int main() {
    long long x;
    cin >> x;

    // Daugink x iš 5 kol x < 1000 (saugokis x == 0!)

    return 0;
}`,
    hints: [
      'Apsaugok ciklą nuo begalinio sukimosi jei x == 0: if (x <= 0) return 0;',
      'while (x < 1000) x *= 5; — tada tikrink nuo BRANGIAUSIOS meškerės: if (x >= 4500) ... else if (x >= 2100) ... else ...',
    ],
    edgeCases: [
      'Jei X = 0, ciklas while (x < 1000) x *= 5 suktųsi amžinai (TLE)!',
      'Tikrink nuo didžiausios kainos (4500 → 2100 → 1000), o ne atvirkščiai!',
      'Atkreipk dėmesį į lietuviškas raides pavadinimuose (Vaikiška meškerė, Karšinė plūdinukė, Šaminis spiningas).',
    ],
    checkRules: [
      {
        label: 'Yra while ciklas su sąlyga < 1000 ir daugyba iš 5',
        test: (c) => /while/.test(c) && /1000/.test(c) && /(\*=|[\*]\s*5)/.test(c),
        failTip: 'Naudok while (x < 1000) x *= 5; kol santaupos taps keturženklės.',
      },
      {
        label: 'Patikrintos visos 3 kainų ribos (4500, 2100)',
        test: (c) => /4500/.test(c) && /2100/.test(c),
        failTip: 'Būtina palyginti su 4500 (Šaminis spiningas) ir 2100 (Karšinė plūdinukė).',
      },
      {
        label: 'Apsauga nuo x == 0 begalinio ciklo',
        test: (c) => /x\s*==\s*0|x\s*<=\s*0|x\s*>\s*0/.test(c),
        failTip: 'Pridėk if (x <= 0) return 0; kad X = 0 nesukeltų begalinio ciklo!',
      },
    ],
    referenceSolution: `#include <iostream>
using namespace std;

int main() {
    long long x;
    if (!(cin >> x) || x <= 0) return 0;

    while (x < 1000) {
        x *= 5;
    }

    if (x >= 4500) cout << "Šaminis spiningas\\n";
    else if (x >= 2100) cout << "Karšinė plūdinukė\\n";
    else cout << "Vaikiška meškerė\\n";
    return 0;
}`,
  },
  {
    id: 'cpp-task-3',
    numberLabel: '3',
    title: 'Kalmaras',
    difficulty: 'Lengvas',
    source: 'Egzamino praktinė užduotis #3',
    inputChannel: 'standard input (cin)',
    outputChannel: 'standard output (cout)',
    timeLimit: '1 s',
    memoryLimit: '1024 MB',
    statement:
      'Atspausdinkite 5 eilučių kalmarą, kurio uodegos ilgis A (1 ≤ A ≤ 10), o bendras kūno ilgis B (4 ≤ B ≤ 20). Kūno simbolį žymėkime R, uodegos – M (testavimo sistemoje naudok tikslius UTF-8 simbolius kaip string).',
    inputSpec: 'Du sveiki skaičiai A ir B.',
    outputSpec: '5 eilutės:\n1 eil.: B-2 kartus R\n2 eil.: A kartus M, tada (B-1-A) kartus R\n3 eil.: B kartus R\n4 eil.: A kartus M, tada (B-1-A) kartus R\n5 eil.: B-2 kartus R',
    examples: [
      { input: '3 6', output: 'RRRR\nMMMRR\nRRRRRR\nMMMRR\nRRRR' },
      { input: '4 10', output: 'RRRRRRRR\nMMMMRRRRR\nRRRRRRRRRR\nMMMMRRRRR\nRRRRRRRR' },
    ],
    starterCode: `#include <iostream>
#include <string>
using namespace std;

void spausdinti(const string& sym, int kiek) {
    for (int i = 0; i < kiek; ++i) cout << sym;
}

int main() {
    int a, b;
    cin >> a >> b;
    const string R = "R"; // įklijuok kūno simbolį
    const string M = "M"; // įklijuok uodegos simbolį

    // Išvesk 5 eilutes čia

    return 0;
}`,
    hints: [
      'Susikurk pagalbinę funkciją void printRepeat(const string& s, int cnt).',
      '1 ir 5 eilutės identiškos (b - 2), 2 ir 4 eilutės identiškos (a kartų M ir b - 1 - a kartų R), 3 eilutė – b kartų R.',
    ],
    edgeCases: [
      'Spalvoti UTF-8 emoji užima po 4 baitus → PRIVALOMA naudoti std::string, o ne char!',
      'Įsitikink, kad kiekvienos eilutės pabaigoje yra \\n (be papildomų tarpų).',
    ],
    checkRules: [
      {
        label: 'Naudojamas std::string (tinka UTF-8 emoji)',
        test: (c) => /\bstring\b/.test(c),
        failTip: 'UTF-8 spalvoti simboliai netelpa į char — naudok std::string!',
      },
      {
        label: 'Teisingos formulės b - 2 ir b - 1 - a',
        test: (c) => /b\s*-\s*2/.test(c) && /b\s*-\s*1\s*-\s*a|b\s*-\s*a\s*-\s*1/.test(c),
        failTip: '1/5 eilutėse turi būti b - 2 kūno simboliai, o 2/4 eilutėse po a uodegos simbolių lieka b - 1 - a kūno simbolių.',
      },
    ],
    referenceSolution: `#include <iostream>
#include <string>
using namespace std;

void printRepeat(const string& sym, int cnt) {
    for (int i = 0; i < cnt; ++i) cout << sym;
}

int main() {
    int a, b;
    if (!(cin >> a >> b)) return 0;

    const string BODY = "R"; // kūno simbolis iš sąlygos
    const string TAIL = "M";

    printRepeat(BODY, b - 2); cout << '\\n';
    printRepeat(TAIL, a); printRepeat(BODY, b - 1 - a); cout << '\\n';
    printRepeat(BODY, b); cout << '\\n';
    printRepeat(TAIL, a); printRepeat(BODY, b - 1 - a); cout << '\\n';
    printRepeat(BODY, b - 2); cout << '\\n';
    return 0;
}`,
  },
  {
    id: 'cpp-task-4',
    numberLabel: '4',
    title: 'Du max?',
    difficulty: 'Vidutinis',
    source: 'Egzamino praktinė užduotis #4',
    inputChannel: 'standard input (cin)',
    outputChannel: 'standard output (cout)',
    timeLimit: '1.8 s',
    memoryLimit: '1024 MB',
    statement:
      'Duota kvadratinė N × N dydžio lentelė (1 ≤ N ≤ 2000, -10⁶ ≤ A_ij ≤ 10⁶). Patikrinkite, ar lentelėje maksimumas kartojasi daugiau nei vieną kartą.',
    inputSpec: 'Natūralus skaičius N ir N×N matricos elementai.',
    outputSpec: 'Išvesti TAIP arba NE.',
    examples: [
      { input: '3\n1 2 3\n4 5 6\n7 8 9', output: 'NE' },
      { input: '4\n5 4 7 8\n2 3 6 5\n4 7 5 2\n8 5 2 4', output: 'TAIP', note: 'Maksimumas 8 pasikartoja 2 kartus' },
    ],
    starterCode: `#include <iostream>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;

    // 4 mln. skaičių! Saugoti matricos net nebūtina – skaičiuok mx ir cnt eigoje!

    return 0;
}`,
    hints: [
      'N × N gali siekti 4 000 000 elementų! Būtinai įjunk ios::sync_with_stdio(false); cin.tie(nullptr);',
      'Nereikia net 2D masyvo: skaitai x vieną po kito: if (x > mx) { mx = x; cnt = 1; } else if (x == mx) cnt++;',
    ],
    edgeCases: [
      'Visi matricos skaičiai gali būti NEIGIAMI (pvz., -500)! Nepriskirk mx = 0 — priskirk mx = -1e18 (arba pirmą nuskaitytą elementą)!',
      'Be sync_with_stdio(false) 4 mln. cin operacijų gali viršyti 1.8 s!',
    ],
    checkRules: [
      {
        label: 'Įjungtas greitas įvedimas sync_with_stdio(false)',
        test: (c) => /sync_with_stdio\s*\(\s*false\s*\)/.test(c),
        failTip: '2000×2000 = 4 mln. skaičių! Būtinai pridėk ios::sync_with_stdio(false); cin.tie(nullptr);',
      },
      {
        label: 'Išvedama TAIP arba NE',
        test: (c) => /"TAIP"/.test(c) && /"NE"/.test(c),
        failTip: 'Išvestis turi būti tiksliai "TAIP" arba "NE".',
      },
      {
        label: 'Pradinė mx reikšmė nėra 0 (apsauga nuo neigiamų skaičių)',
        test: (c) => !/mx\s*=\s*0\b|maxVal\s*=\s*0\b/.test(c),
        failTip: 'Saugokis! Elementai gali būti iki -10⁶ — nepriskirk mx = 0, naudok -2000000000 arba numeric_limits<long long>::min().',
      },
    ],
    referenceSolution: `#include <iostream>
#include <limits>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;

    long long mx = numeric_limits<long long>::min();
    int cnt = 0;

    for (long long i = 0; i < 1LL * n * n; ++i) {
        long long x;
        cin >> x;
        if (x > mx) {
            mx = x;
            cnt = 1;
        } else if (x == mx) {
            ++cnt;
        }
    }

    cout << (cnt > 1 ? "TAIP" : "NE") << '\\n';
    return 0;
}`,
  },
  {
    id: 'cpp-task-5',
    numberLabel: '5',
    title: 'Kartokliai',
    difficulty: 'Vidutinis',
    source: 'Egzamino praktinė užduotis #5',
    inputChannel: 'kartokliai.txt (FAILAS!)',
    outputChannel: 'standard output (cout)',
    timeLimit: '1 s',
    memoryLimit: '1024 MB',
    statement:
      'Duota N ilgio skaičių seka (1 ≤ N ≤ 10⁶, -10⁶ ≤ a ≤ 10⁶). Raskite visų pasikartojančių skaičių sumą (kiekvienas pasikartojantis skaičius sumuojamas tiek kartų, kiek jis pasirodo).',
    inputSpec: 'Faile kartokliai.txt pirmoje eilutėje N, antroje – N sveikų skaičių.',
    outputSpec: 'Į cout išveskite sumą, o jeigu pasikartojančių skaičių nėra, išveskite No.',
    examples: [
      { input: '5\n4 8 7 8 2', output: '16', note: '8 + 8 = 16' },
      { input: '8\n2 4 8 3 2 7 2 7', output: '20', note: '2×3 + 7×2 = 20' },
    ],
    starterCode: `#include <fstream>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ifstream in("kartokliai.txt");
    int n;
    in >> n;

    // 1) O(N) dažnių masyvas su OFFSET = 1000000 ARBA sort() O(N log N)
    // 2) long long suma + bool hasRepeat!
    // 3) Jei nėra kartoklių -> "No" (ne "NE"!)

    return 0;
}`,
    hints: [
      'Sukurk vector<int> freq(2000001, 0); su const int OFFSET = 1000000; ir saugok unikalius skaičius arba eik per visą freq masyvą.',
      'Kiekvienam x su freq[x + OFFSET] > 1: hasRepeat = true; sum += 1LL * x * freq[x + OFFSET];',
    ],
    edgeCases: [
      'Įvestis iš failo „kartokliai.txt“, išvestis į cout!',
      'Nėra pasikartojančių → išvesti „No“ (didžioji N, mažoji o — ne „NE“!).',
      'long long sumai (10⁶ × 10⁶ = 10¹² perpildo int!).',
      'Seka [-5, -5, 5, 5] turi pasikartojančių ir jų suma = 0 → turi išvesti 0, ne „No“!',
    ],
    checkRules: [
      {
        label: 'Skaitoma iš failo „kartokliai.txt“',
        test: (c) => /ifstream/.test(c) && /kartokliai\.txt/.test(c),
        failTip: 'Uždavinys „5. Kartokliai“ duomenis pateikia faile kartokliai.txt — naudok ifstream in("kartokliai.txt");',
      },
      {
        label: 'Sumai naudojamas 64-bitų long long tipas',
        test: (c) => /long\s+long/.test(c),
        failTip: 'N ≤ 10⁶ ir |a| ≤ 10⁶ ⇒ suma gali pasiekti ±10¹²! Būtina naudoti long long.',
      },
      {
        label: 'Teisingas neigiamo atsakymo tekstas „No“',
        test: (c) => /"No/.test(c),
        failTip: 'Šioje užduotyje neigiamas atsakymas yra "No" (ne "NE")!',
      },
    ],
    referenceSolution: `#include <fstream>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ifstream in("kartokliai.txt");
    int n;
    if (!(in >> n)) return 0;

    const int OFFSET = 1000000;
    vector<int> freq(2000001, 0);
    vector<int> seen;
    seen.reserve(n);

    for (int i = 0; i < n; ++i) {
        int x;
        in >> x;
        if (freq[x + OFFSET] == 0) seen.push_back(x);
        ++freq[x + OFFSET];
    }

    long long sum = 0;
    bool hasRepeat = false;
    for (int x : seen) {
        int c = freq[x + OFFSET];
        if (c > 1) {
            hasRepeat = true;
            sum += 1LL * x * c;
        }
    }

    if (hasRepeat) cout << sum << '\\n';
    else cout << "No\\n";
    return 0;
}`,
  },
  {
    id: 'cpp-task-6',
    numberLabel: '8',
    title: 'Tiltas (BFS / DFS tinklelyje)',
    difficulty: 'Sunkesnis',
    source: 'Egzamino praktinė užduotis #8',
    inputChannel: 'standard input (cin)',
    outputChannel: 'standard output (cout)',
    timeLimit: '1 s',
    memoryLimit: '1024 MB',
    statement:
      'Stačiakampis tiltas N × M (1 ≤ N, M ≤ 20). Pradžia – viršutinė eilutė (0), pabaiga – apatinė eilutė (N - 1). Saugi plytelė „*“, nesaugi „#“. Galima žengti tik į 4 kaimynines plyteles (įstrižai negalima). Ar įmanoma saugiai pereiti tiltą?',
    inputSpec: 'Natūralūs skaičiai N, M ir N eilučių po M simbolių (* arba #).',
    outputSpec: 'Išvesti TAIP arba NE.',
    examples: [
      { input: '4 5\n*####\n**#**\n#***#\n#####', output: 'NE' },
      { input: '3 3\n*##\n**#\n#**', output: 'TAIP' },
    ],
    starterCode: `#include <iostream>
#include <queue>
#include <string>
#include <vector>
using namespace std;

int main() {
    int n, m;
    cin >> n >> m;
    vector<string> grid(n);
    for (int i = 0; i < n; ++i) cin >> grid[i];

    // Pradėk BFS/DFS nuo visų '*' esančių 0-oje eilutėje!
    // Judėk 4 kryptimis: dr = {-1,1,0,0}, dc = {0,0,-1,1}.

    return 0;
}`,
    hints: [
      'Sukurk vector<vector<bool>> vis(n, vector<bool>(m, false)) ir queue<pair<int,int>> q.',
      'Įdėk visas saugias 0-os eilutės plyteles (grid[0][c] == \'*\') į eilę. Jei pasieki r == n - 1 → išvesk TAIP ir grįžk!',
    ],
    edgeCases: [
      'N = 1 atveju: jei 0-oje eilutėje yra bent viena „*“, jau esame paskutinėje eilutėje (r == n - 1) → TAIP!',
      'Pradėti galima nuo BET KURIOS „*“ viršutinėje eilutėje, ne tik nuo (0, 0)!',
      'Būtinai pažymėk vis[nr][nc] = true PATEKUS į eilę, kad neįstrigtum cikle.',
    ],
    checkRules: [
      {
        label: 'Naudojamas aplankytų langelių masyvas (visited) ir 4 kryptys',
        test: (c) => /vis|aplank/i.test(c) && /queue|dfs/i.test(c),
        failTip: 'Naudok BFS (queue) arba DFS funkciją kartu su visited masyvu, kad nevaikščiotum ratu.',
      },
      {
        label: 'Tikrinama, ar pasiekta apatinė eilutė (n - 1) ir išvedama TAIP / NE',
        test: (c) => /n\s*-\s*1/.test(c) && /"TAIP"/.test(c) && /"NE"/.test(c),
        failTip: 'Tikslas – pasiekti bet kurią saugią plytelę eilutėje r == n - 1.',
      },
    ],
    referenceSolution: `#include <iostream>
#include <queue>
#include <string>
#include <vector>
using namespace std;

int main() {
    int n, m;
    if (!(cin >> n >> m)) return 0;

    vector<string> grid(n);
    for (int i = 0; i < n; ++i) cin >> grid[i];

    vector<vector<bool>> vis(n, vector<bool>(m, false));
    queue<pair<int, int>> q;

    for (int c = 0; c < m; ++c) {
        if (grid[0][c] == '*') {
            vis[0][c] = true;
            q.push({0, c});
        }
    }

    const int dr[4] = {-1, 1, 0, 0};
    const int dc[4] = {0, 0, -1, 1};

    while (!q.empty()) {
        auto [r, c] = q.front();
        q.pop();

        if (r == n - 1) {
            cout << "TAIP\\n";
            return 0;
        }

        for (int d = 0; d < 4; ++d) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr >= 0 && nr < n && nc >= 0 && nc < m &&
                !vis[nr][nc] && grid[nr][nc] == '*') {
                vis[nr][nc] = true;
                q.push({nr, nc});
            }
        }
    }

    cout << "NE\\n";
    return 0;
}`,
  },
  {
    id: 'cpp-task-7',
    numberLabel: 'DP',
    title: 'Minimalus kelias lentelėje (11 paskaita)',
    difficulty: 'Vidutinis',
    source: 'Dinaminis programavimas (11 tema)',
    inputChannel: 'standard input (cin)',
    outputChannel: 'standard output (cout)',
    timeLimit: '1 s',
    memoryLimit: '1024 MB',
    statement:
      'Duota stačiakampė lentelė N × M (N, M ≤ 20) su natūraliais skaičiais. Galima judėti tik į apačią arba į dešinę. Raskite mažiausią įmanomą skaičių sumą keliaujant iš (1, 1) į (N, M).',
    inputSpec: 'N, M ir N eilučių po M skaičių.',
    outputSpec: 'Minimali kelio suma.',
    examples: [
      { input: '3 3\n1 3 1\n1 5 1\n4 2 1', output: '7', note: '1 → 3 → 1 → 1 → 1 = 7' },
    ],
    starterCode: `#include <algorithm>
#include <iostream>
using namespace std;

int main() {
    int n, m, A[25][25], T[25][25];
    cin >> n >> m;
    for (int i = 1; i <= n; ++i)
        for (int j = 1; j <= m; ++j)
            cin >> A[i][j];

    // Užpildyk T[1][1], pirmą eilutę, pirmą stulpelį ir likusią DP lentelę!

    return 0;
}`,
    hints: [
      'Pirmos eilutės langelius pasieki tik iš kairės: T[1][j] = T[1][j-1] + A[1][j]. Pirmo stulpelio – tik iš viršaus.',
      'Likusiems langeliams: T[i][j] = min(T[i-1][j], T[i][j-1]) + A[i][j]. Atsakymas: T[n][m].',
    ],
    edgeCases: [
      'Nepamiršk inicijuoti T[1][1] = A[1][1] prieš kraštinius ciklus!',
    ],
    checkRules: [
      {
        label: 'Naudojama DP formulė su min(T[i-1][j], T[i][j-1])',
        test: (c) => /min\s*\(/.test(c) && /i\s*-\s*1/.test(c) && /j\s*-\s*1/.test(c),
        failTip: 'Dinaminiame programavime naudok T[i][j] = min(T[i-1][j], T[i][j-1]) + A[i][j];',
      },
    ],
    referenceSolution: `#include <algorithm>
#include <iostream>
using namespace std;

int main() {
    int n, m, A[25][25], T[25][25];
    if (!(cin >> n >> m)) return 0;
    for (int i = 1; i <= n; ++i)
        for (int j = 1; j <= m; ++j)
            cin >> A[i][j];

    T[1][1] = A[1][1];
    for (int i = 2; i <= n; ++i) T[i][1] = T[i - 1][1] + A[i][1];
    for (int j = 2; j <= m; ++j) T[1][j] = T[1][j - 1] + A[1][j];

    for (int i = 2; i <= n; ++i)
        for (int j = 2; j <= m; ++j)
            T[i][j] = min(T[i - 1][j], T[i][j - 1]) + A[i][j];

    cout << T[n][m] << '\\n';
    return 0;
}`,
  },
  {
    id: 'cpp-task-8',
    numberLabel: 'STL',
    title: 'Simbolių dažniai abėcėlės tvarka (16 paskaita)',
    difficulty: 'Lengvas',
    source: 'STL set ir map (16 tema)',
    inputChannel: 'standard input (cin)',
    outputChannel: 'standard output (cout)',
    timeLimit: '1 s',
    memoryLimit: '1024 MB',
    statement:
      'Duota simbolių eilutė s (be tarpų). Nustatykite kiekvieno skirtingo simbolio pasikartojimų skaičių ir išveskite juos abėcėlės tvarka.',
    inputSpec: 'Viena eilutė s.',
    outputSpec: 'Kiekvienoje eilutėje: simbolis ir jo kiekis.',
    examples: [
      { input: 'ddddddaaabbbbc', output: 'a 3\nb 4\nc 1\nd 6' },
    ],
    starterCode: `#include <iostream>
#include <map>
#include <string>
using namespace std;

int main() {
    string s;
    cin >> s;

    // Panaudok map<char, int>

    return 0;
}`,
    hints: [
      'map<char, int> M; for (char c : s) M[c]++;',
      'Išvedimas: for (auto it : M) cout << it.first << " " << it.second << "\\n";',
    ],
    edgeCases: [
      'map automatiškai laiko raktus surikiuotus didėjimo (abėcėlės) tvarka!',
    ],
    checkRules: [
      {
        label: 'Naudojamas std::map<char, int>',
        test: (c) => /map\s*<\s*char\s*,\s*int\s*>/.test(c),
        failTip: 'Paprasčiausias sprendimas – naudoti map<char, int> M; ir M[c]++;',
      },
    ],
    referenceSolution: `#include <iostream>
#include <map>
#include <string>
using namespace std;

int main() {
    string s;
    if (!(cin >> s)) return 0;

    map<char, int> M;
    for (char c : s) M[c]++;

    for (auto it : M) {
        cout << it.first << " " << it.second << '\\n';
    }
    return 0;
}`,
  },
  {
    id: 'cpp-task-9',
    numberLabel: '9',
    title: 'Ilgoji aritmetika: dviejų didžiulių skaičių suma',
    difficulty: 'Vidutinis',
    source: 'Ilgoji aritmetika (9 tema)',
    inputChannel: 'standard input (cin)',
    outputChannel: 'standard output (cout)',
    timeLimit: '1 s',
    memoryLimit: '1024 MB',
    statement:
      'Duoti du neneigiami sveikieji skaičiai A ir B, kurių kiekvienas gali turėti iki 1000 skaitmenų (netelpa į long long!). Suskaičiuokite ir atspausdinkite jų sumą A + B.',
    inputSpec: 'Dvi eilutės: skaičius A ir skaičius B.',
    outputSpec: 'Viena eilutė – skaičių A ir B suma.',
    examples: [
      { input: '99999999999999999999\n1', output: '100000000000000000000' },
      { input: '12345\n678', output: '13023' },
    ],
    starterCode: `#include <algorithm>
#include <iostream>
#include <string>
using namespace std;

int main() {
    string a, b;
    cin >> a >> b;

    // Sudėk stulpeliu nuo galo su pernešimu (carry)!

    return 0;
}`,
    hints: [
      'Eik nuo abiejų eilučių pabaigos (i = a.size()-1, j = b.size()-1) su int carry = 0.',
      'Kiekviename žingsnyje sum = carry + da + db; res.push_back(char(\'0\' + sum % 10)); carry = sum / 10;',
      'Po ciklo nepamiršk patikrinti carry > 0 ir apversti eilutę su reverse(res.begin(), res.end())!',
    ],
    edgeCases: [
      'A ir B gali būti skirtingo ilgio (pvz., 9999 ir 5).',
      'Paskutinis pernešimas carry == 1 (pvz., 999 + 1 = 1000) padidina ilgį vienetu!',
    ],
    checkRules: [
      {
        label: 'Skaičiai skaitomi kaip std::string (ne int / long long)',
        test: (c) => /\bstring\b/.test(c),
        failTip: '1000 skaitmenų netelpa į long long (~19 skaitmenų) — privaloma naudoti string!',
      },
      {
        label: 'Naudojamas pernešimas (carry) ir % 10 / 10',
        test: (c) => /%\s*10/.test(c) && /\/\s*10/.test(c),
        failTip: 'Sudėčiai stulpeliu reikia dalijimo iš 10 (pernešimas) ir liekanos % 10 (skaitmuo).',
      },
    ],
    referenceSolution: `#include <algorithm>
#include <iostream>
#include <string>
using namespace std;

int main() {
    string a, b;
    if (!(cin >> a >> b)) return 0;

    int i = (int)a.size() - 1;
    int j = (int)b.size() - 1;
    int carry = 0;
    string res;

    while (i >= 0 || j >= 0 || carry > 0) {
        int s = carry;
        if (i >= 0) s += a[i--] - '0';
        if (j >= 0) s += b[j--] - '0';
        res.push_back(char('0' + (s % 10)));
        carry = s / 10;
    }

    reverse(res.begin(), res.end());
    cout << res << '\\n';
    return 0;
}`,
  },
  {
    id: 'cpp-task-10',
    numberLabel: '10',
    title: 'STL set: unikalūs surikiuoti skaičiai ir antras pagal dydį',
    difficulty: 'Lengvas',
    source: 'STL set ir map (16 tema)',
    inputChannel: 'standard input (cin)',
    outputChannel: 'standard output (cout)',
    timeLimit: '1 s',
    memoryLimit: '1024 MB',
    statement:
      'Duota N (1 ≤ N ≤ 10⁵) sveikųjų skaičių. Atspausdinkite kiek skirtingų skaičių yra sekoje ir antrą pagal dydį unikalų skaičių (jei skirtingų skaičių mažiau nei 2, išveskite NE).',
    inputSpec: 'Skaičius N ir N sveikųjų skaičių.',
    outputSpec: '1 eilutė: unikalių skaičių kiekis. 2 eilutė: antras pagal dydį skaičius arba NE.',
    examples: [
      { input: '6\n5 1 9 9 3 5', output: '4\n5', note: 'Unikalūs: 1, 3, 5, 9 → antras pagal dydį yra 5' },
      { input: '3\n7 7 7', output: '1\nNE' },
    ],
    starterCode: `#include <iostream>
#include <set>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;
    set<int> s;

    // Įdėk į set ir gauk antrą nuo galo (rbegin)

    return 0;
}`,
    hints: [
      'set<int> automatiškai pašalina dublikatus ir surikiuoja didėjimo tvarka.',
      'Jei s.size() < 2 → cout << "NE\\n"; kitaip auto it = s.rbegin(); ++it; cout << *it << "\\n";',
    ],
    edgeCases: [
      'Visi skaičiai gali būti vienodi (tada s.size() == 1 → NE).',
      'N iki 10⁵ → naudok ios::sync_with_stdio(false) ir O(N log N) set.',
    ],
    checkRules: [
      {
        label: 'Naudojamas std::set<int>',
        test: (c) => /set\s*<\s*(int|long long)\s*>/.test(c),
        failTip: 'std::set automatiškai šalina dublikatus ir palaiko rikiavimą!',
      },
      {
        label: 'Tikrinamas atvejis kai unikalių < 2 ("NE")',
        test: (c) => /"NE"/.test(c),
        failTip: 'Jei skirtingų skaičių mažiau nei 2, būtina išvesti NE!',
      },
    ],
    referenceSolution: `#include <iostream>
#include <set>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    set<long long> s;
    for (int i = 0; i < n; ++i) {
        long long x;
        cin >> x;
        s.insert(x);
    }

    cout << s.size() << '\\n';
    if (s.size() < 2) {
        cout << "NE\\n";
    } else {
        auto it = s.rbegin();
        ++it;
        cout << *it << '\\n';
    }
    return 0;
}`,
  },
  {
    id: 'cpp-task-11',
    numberLabel: '11',
    title: 'STL vector<pair> ir individualus rikiavimas (sort)',
    difficulty: 'Vidutinis',
    source: 'STL vector, pair ir sort (14–15 temos)',
    inputChannel: 'standard input (cin)',
    outputChannel: 'standard output (cout)',
    timeLimit: '1 s',
    memoryLimit: '1024 MB',
    statement:
      'Duota N (1 ≤ N ≤ 50000) studentų: kiekvienam nurodytas vardas (be tarpų) ir surinkti taškai (0..100). Surikiuokite studentus pagal taškus MAŽĖJIMO tvarka, o esant vienodiems taškams – pagal vardą ABĖCĖLĖS (didėjimo) tvarka.',
    inputSpec: 'Skaičius N, tada N eilučių: vardas ir taškai.',
    outputSpec: 'Surikiuotas sąrašas: vardas ir taškai.',
    examples: [
      { input: '4\nStudentasD 85\nStudentasA 92\nStudentasB 85\nStudentasC 92', output: 'StudentasA 92\nStudentasC 92\nStudentasB 85\nStudentasD 85' },
    ],
    starterCode: `#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<pair<int, string>> v(n);

    // Nuskaityk ir surikiuok su sort + custom komparatoriumi!

    return 0;
}`,
    hints: [
      'Patogu naudoti struct Studentas { string vardas; int taskai; }; arba pair<int, string>.',
      'Komparatorius: return a.taskai != b.taskai ? a.taskai > b.taskai : a.vardas < b.vardas;',
    ],
    edgeCases: [
      'Komparatorius PRIVALO grąžinti griežtą nelygybę (< arba >), niekada <= ar >= (kitaip std::sort gali nulūžti)!',
    ],
    checkRules: [
      {
        label: 'Naudojamas std::sort',
        test: (c) => /\bsort\s*\(/.test(c),
        failTip: 'N = 50000, todėl reikia O(N log N) std::sort, ne O(N²) burbuliuko!',
      },
      {
        label: 'Yra palyginimas pagal antrą kriterijų (vardą)',
        test: (c) => /!=|==/.test(c),
        failTip: 'Esant vienodiems taškams, būtina lyginti vardus abėcėlės tvarka!',
      },
    ],
    referenceSolution: `#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

struct Studentas {
    string vardas;
    int taskai;
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    vector<Studentas> v(n);
    for (int i = 0; i < n; ++i) cin >> v[i].vardas >> v[i].taskai;

    sort(v.begin(), v.end(), [](const Studentas& a, const Studentas& b) {
        if (a.taskai != b.taskai) return a.taskai > b.taskai;
        return a.vardas < b.vardas;
    });

    for (const auto& s : v) cout << s.vardas << " " << s.taskai << '\\n';
    return 0;
}`,
  },
  {
    id: 'cpp-task-12',
    numberLabel: '12',
    title: 'Rekursija: visų N ilgio dvejetainių sekų generavimas',
    difficulty: 'Vidutinis',
    source: 'Rekursija (10 tema)',
    inputChannel: 'standard input (cin)',
    outputChannel: 'standard output (cout)',
    timeLimit: '1 s',
    memoryLimit: '1024 MB',
    statement:
      'Parašykite rekursyvią funkciją, kuri leksikografine tvarka išveda visas N (1 ≤ N ≤ 12) ilgio dvejetaines sekas iš 0 ir 1, kuriose nėra dviejų gretimų vienetų („11“).',
    inputSpec: 'Sveikas skaičius N.',
    outputSpec: 'Visos tinkamos N ilgio sekos, po vieną eilutėje.',
    examples: [
      { input: '3', output: '000\n001\n010\n100\n101' },
    ],
    starterCode: `#include <iostream>
#include <string>
using namespace std;

void gen(int n, string cur) {
    // Bazinis atvejis: jei cur.size() == n -> spausdink!
    // Rekursija: visada pridėk '0'; jei paskutinis ne '1', pridėk '1'
}

int main() {
    int n;
    cin >> n;
    gen(n, "");
    return 0;
}`,
    hints: [
      'Bazinis atvejis: if ((int)cur.size() == n) { cout << cur << "\\n"; return; }',
      'Kad būtų leksikografinė tvarka, pirma kviesk gen(n, cur + \'0\'), paskui (jei cur.empty() || cur.back() != \'1\') kviesk gen(n, cur + \'1\').',
    ],
    edgeCases: [
      'Prieš tikrindamas cur.back(), BŪTINAI patikrink !cur.empty() (kitaip UB / Segmentation Fault)!',
    ],
    checkRules: [
      {
        label: 'Yra rekursyvus funkcijos iškvietimas',
        test: (c) => /gen\s*\([\s\S]*gen\s*\(/.test(c),
        failTip: 'Funkcija gen() turi kviesti pati save su pailginta seka.',
      },
      {
        label: 'Tikrinama, kad nesusidarytų gretimi "11"',
        test: (c) => /empty\s*\(\)|back\s*\(\)|length|size/.test(c),
        failTip: 'Prieš pridedant \'1\', būtina patikrinti ar paskutinis simbolis nėra \'1\'!',
      },
    ],
    referenceSolution: `#include <iostream>
#include <string>
using namespace std;

void gen(int n, string cur) {
    if ((int)cur.size() == n) {
        cout << cur << '\\n';
        return;
    }
    gen(n, cur + '0');
    if (cur.empty() || cur.back() != '1') {
        gen(n, cur + '1');
    }
}

int main() {
    int n;
    if (!(cin >> n)) return 0;
    gen(n, "");
    return 0;
}`,
  },
  {
    id: 'cpp-task-13',
    numberLabel: '13',
    title: 'Rodyklės ir dinaminis masyvas (new[] / delete[])',
    difficulty: 'Lengvas',
    source: 'Rodyklės ir dinaminė atmintis (12 tema)',
    inputChannel: 'standard input (cin)',
    outputChannel: 'standard output (cout)',
    timeLimit: '1 s',
    memoryLimit: '1024 MB',
    statement:
      'Išskirkite dinaminį N (1 ≤ N ≤ 10⁵) sveikųjų skaičių masyvą naudojant new int[n], parašykite funkciją void minmax(const int* a, int n, int& mn, int& mx), raskite min ir max, atspausdinkite juos ir atlaisvinkite atmintį su delete[].',
    inputSpec: 'Skaičius N ir N sveikųjų skaičių.',
    outputSpec: 'Du skaičiai per tarpą: min ir max.',
    examples: [
      { input: '5\n-4 12 0 -9 7', output: '-9 12' },
    ],
    starterCode: `#include <iostream>
using namespace std;

void minmax(const int* a, int n, int& mn, int& mx) {
    // Užpildyk čia
}

int main() {
    int n;
    cin >> n;
    int* a = new int[n];
    // Nuskaityk, iškviesk minmax, išvesk ir atlaisvink delete[] a;
    return 0;
}`,
    hints: [
      'Pradžioje priskirk mn = a[0]; mx = a[0]; ir suk ciklą nuo i = 1 iki n - 1.',
      'Pabaigoje BŪTINAI atlaisvink masyvą su delete[] a; (su laužtiniais skliaustais!).',
    ],
    edgeCases: [
      'Niekada nenaudok mn = 0 / mx = 0 — masyve gali būti vien neigiami arba vien dideli teigiami skaičiai! Visada imk a[0].',
    ],
    checkRules: [
      {
        label: 'Išskiriama ir atlaisvinama dinaminė atmintis (new[] ir delete[])',
        test: (c) => /new\s+int\s*\[/.test(c) && /delete\s*\[\s*\]/.test(c),
        failTip: 'Dinaminiam masyvui new int[n] porinis atlaisvinimas yra delete[] a;!',
      },
    ],
    referenceSolution: `#include <iostream>
using namespace std;

void minmax(const int* a, int n, int& mn, int& mx) {
    mn = mx = a[0];
    for (int i = 1; i < n; ++i) {
        if (a[i] < mn) mn = a[i];
        if (a[i] > mx) mx = a[i];
    }
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n) || n <= 0) return 0;
    int* a = new int[n];
    for (int i = 0; i < n; ++i) cin >> a[i];

    int mn, mx;
    minmax(a, n, mn, mx);
    cout << mn << " " << mx << '\\n';

    delete[] a;
    return 0;
}`,
  },
  {
    id: 'cpp-task-14',
    numberLabel: '14',
    title: '2D matricos įstrižainių suma (be centro dubliavimo)',
    difficulty: 'Lengvas',
    source: 'Dvimačiai masyvai (6 tema)',
    inputChannel: 'standard input (cin)',
    outputChannel: 'standard output (cout)',
    timeLimit: '1 s',
    memoryLimit: '1024 MB',
    statement:
      'Duota kvadratinė N × N (1 ≤ N ≤ 500) sveikųjų skaičių matrica. Raskite abiejų įstrižainių (pagrindinės i == j ir šalutinės i + j == N - 1) elementų sumą. Jei N nelyginis, centrinio elemento du kartus skaičiuoti NEGALIMA!',
    inputSpec: 'Skaičius N ir N × N matrica.',
    outputSpec: 'Vienas skaičius (long long) – įstrižainių elementų suma.',
    examples: [
      { input: '3\n1 2 3\n4 5 6\n7 8 9', output: '25', note: '1 + 5 + 9 + 3 + 7 = 25 (centras 5 tik kartą!)' },
    ],
    starterCode: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    long long sum = 0;

    // Tikrink: if (i == j || i + j == n - 1) sum += x;

    return 0;
}`,
    hints: [
      'Pagrindinės įstrižainės sąlyga: i == j. Šalutinės įstrižainės sąlyga: i + j == n - 1.',
      'Su sąlyga if (i == j || i + j == n - 1) centrinis elementas (kur abu teisingi) bus pridėtas TIK VIENĄ KARTĄ!',
    ],
    edgeCases: [
      'N = 1 → vienintelis elementas (0, 0) turi būti įskaičiuotas tik 1 kartą.',
      'Naudok long long sumai, kad išvengtum int perpildymo.',
    ],
    checkRules: [
      {
        label: 'Sumai naudojamas long long',
        test: (c) => /long\s+long/.test(c),
        failTip: 'Sumai visada saugiau naudoti long long!',
      },
      {
        label: 'Tikrinamos abi įstrižainės (i == j ir i + j == n - 1)',
        test: (c) => /i\s*==\s*j/.test(c) && /n\s*-\s*1/.test(c),
        failTip: 'Patikrink ir pagrindinę (i == j), ir šalutinę (i + j == n - 1) įstrižainę.',
      },
    ],
    referenceSolution: `#include <iostream>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    long long sum = 0;
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < n; ++j) {
            long long x;
            cin >> x;
            if (i == j || i + j == n - 1) sum += x;
        }
    }
    cout << sum << '\\n';
    return 0;
}`,
  },
];

// Fast 30-second Bug Hunt drills ("Rask klaidą C++ kode") — ideal for 10-min Sprint!
export interface CppBugHuntItem {
  id: string;
  title: string;
  tag: string;
  snippet: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const CPP_BUG_HUNT_ITEMS: CppBugHuntItem[] = [
  {
    id: 'bug-1',
    title: '„1. Apšilimui“: klastingoji suma',
    tag: 'Overflow + Failas',
    snippet: `int main() {
    int a, b;
    cin >> a >> b; // -10^12 <= a, b <= 10^12
    cout << a + b << "\\n";
}`,
    question: 'Kodėl šis kodas automatinėje vertinimo sistemoje gaus 0 balų (WA / Wrong Output)?',
    options: [
      'Trūksta return 0; pabaigoje',
      'Naudojamas int vietoj long long (perpildymas!) IR rašoma į cout vietoj failo ats.txt!',
      'Negalima rašyti "\\n", būtina naudoti endl',
      'a ir b reikia deklaruoti kaip double',
    ],
    correctIndex: 1,
    explanation: 'Uždavinyje „1. Apšilimui“ skaičiai siekia ±10¹² (būtina long long), o išvestis PRIVALO būti į failą ats.txt (ofstream fout("ats.txt"))!',
  },
  {
    id: 'bug-2',
    title: '„4. Du max?“: neigiama matrica',
    tag: 'Kraštinis atvejis',
    snippet: `int mx = 0, cnt = 0;
for (int i = 0; i < n * n; ++i) {
    int x; cin >> x;
    if (x > mx) { mx = x; cnt = 1; }
    else if (x == mx) cnt++;
}`,
    question: 'Kuriuo atveju šis kodas išves klaidingą atsakymą?',
    options: [
      'Kai matricoje yra nulis',
      'Kai visi matricos elementai yra NEIGIAMI (pvz., -5, -5, -10)',
      'Kai N yra lyginis skaičius',
      'Kai visi skaičiai teigiami ir vienodi',
    ],
    correctIndex: 1,
    explanation: 'Jei visi skaičiai neigiami, nė vienas x nebus > 0, todėl mx liks 0 ir cnt liks 0! Pradinė reikšmė privalo būti -1e9 (arba pirmasis nuskaitytas elementas).',
  },
  {
    id: 'bug-3',
    title: '„2. Žvejyba“: amžinasis ciklas',
    tag: 'Time Limit Exceeded',
    snippet: `while (x < 4500 && cnt < n) {
    x += x;
    cnt++;
}`,
    question: 'Kas nutiks, jei pradinė meškerės vertė x == 0 (arba po praradimo tapo 0)?',
    options: [
      'Ciklas visada sustos per 1 iteraciją',
      'x niekada nepadidės, bet jei sąlygoje nebūtų cnt < n, gautume begalinį ciklą — o 2025 m. sąlygoje x == 0 apskritai negali padvigubėti!',
      'x taps neigiamu skaičiumi',
      'Klaidos nėra, nes 0 + 0 = 1',
    ],
    correctIndex: 1,
    explanation: 'Kai x == 0, x *= 2 visada lieka 0! Būtinai patikrink kraštinį atvejį x == 0 ir tikslias ribas (≥ 4500 vs ≥ 2100).',
  },
  {
    id: 'bug-4',
    title: '„6. Kartokliai“: suma lygi 0 vs No',
    tag: 'Logikos spąstas',
    snippet: `long long sum = 0;
for (int x : arr)
    if (freq[x] > 1) sum += x;
if (sum == 0) cout << "No\\n";
else cout << sum << "\\n";`,
    question: 'Kur slypi klastinga klaida šiame sprendime?',
    options: [
      'Jei pasikartojantys skaičiai yra -5, -5 ir 5, 5 (arba 0, 0), jų suma yra 0, bet programa klaidingai išves "No"!',
      'freq[x] negali būti > 1',
      'sum negali būti long long',
      'Reikia naudoti while ciklą vietoj for',
    ],
    correctIndex: 0,
    explanation: 'Būtinai naudok atskirą bool found = false; vėliavėlę! Kai sum == 0 dėl -5+5 arba 0+0, pasikartojančių skaičių YRA, todėl turi išvesti 0, o ne "No" (be to, nepamiršk failo kartokliai.txt!).',
  },
  {
    id: 'bug-5',
    title: '„3. Kalmaras“: UTF-8 spalvoti emoji',
    tag: 'Tipų spąstas',
    snippet: `char body = '🦑';
for (int i = 0; i < b; ++i) cout << body;`,
    question: 'Kodėl ši eilutė nesikompiliuos arba išves šiukšles?',
    options: [
      'Ciklas turi prasidėti nuo i = 1',
      'UTF-8 emoji užima 4 baitus, todėl NETELPA į 1 baito char — privaloma naudoti std::string!',
      'cout negali spausdinti char',
      'Reikia naudoti unsigned char',
    ],
    correctIndex: 1,
    explanation: 'char talpina tik 1 baitą (ASCII), o spalvoti UTF-8 emoji užima 3–4 baitus. Visada saugok juos const string BODY = "...";!',
  },
  {
    id: 'bug-6',
    title: '„4. Du max?“: N = 2000 lėtas I/O',
    tag: 'Time Limit (TLE)',
    snippet: `int main() {
    int n; cin >> n; // n = 2000 -> 4 000 000 skaičių!
    for (int i = 0; i < n * n; ++i) {
        int x; cin >> x;
        ...
    }
}`,
    question: 'Ką būtina pridėti pačioje main() pradžioje, kad 4 milijonų skaičių nuskaitymas neviršytų 1.8 s?',
    options: [
      'ios::sync_with_stdio(false); cin.tie(nullptr);',
      'cout << fixed << setprecision(2);',
      '#define int double',
      'system("pause");',
    ],
    correctIndex: 0,
    explanation: 'Be ios::sync_with_stdio(false); cin.tie(nullptr); C++ sinchronizuoja cin su C stdio, todėl 4 mln. skaičių nuskaitymas gali užtrukti > 2 s ir gauti TLE!',
  },
  {
    id: 'bug-7',
    title: 'STL sort komparatoriaus spąstas',
    tag: 'Runtime Error (SIGSEGV)',
    snippet: `sort(v.begin(), v.end(), [](int a, int b) {
    return a >= b;
});`,
    question: 'Kodėl šis komparatorius yra pavojingas ir gali sukelti Runtime Error (SIGSEGV)?',
    options: [
      'std::sort negali rikiuoti mažėjimo tvarka',
      'Komparatorius PRIVALO tenkinti Strict Weak Ordering (griežta nelygybė a > b, NIEKADA >= arba <=)!',
      'Lambda negali turėti dviejų int parametrų',
      'Reikia paduoti v.end() - 1',
    ],
    correctIndex: 1,
    explanation: 'Kai a == b, a >= b grąžina true (t.y. a „eina prieš“ save patį), kas pažeidžia Strict Weak Ordering ir gali priversti std::sort išeiti už masyvo ribų!',
  },
  {
    id: 'bug-8',
    title: 'Rekursija / String: cur.back() ant tuščios eilutės',
    tag: 'Undefined Behavior',
    snippet: `void gen(int n, string cur) {
    if ((int)cur.size() == n) { cout << cur << "\\n"; return; }
    gen(n, cur + '0');
    if (cur.back() != '1') gen(n, cur + '1');
}`,
    question: 'Kuris iškvietimas iš karto sukels Undefined Behavior / nulūžimą?',
    options: [
      'gen(n, cur + \'0\')',
      'cur.back() pirmajame žingsnyje, kai cur == "" (tuščia eilutė)!',
      'cur.size() == n',
      'cout << cur',
    ],
    correctIndex: 1,
    explanation: 'Kviesti .back() ant tuščio string ar vector yra Undefined Behavior! Būtina rašyti: if (cur.empty() || cur.back() != \'1\').',
  },
  {
    id: 'bug-9',
    title: 'Dinaminės atminties atlaisvinimas (12 paskaita)',
    tag: 'Memory Leak / UB',
    snippet: `int* a = new int[n];
// ... darbas su masyvu ...
delete a;`,
    question: 'Kokia klaida padaryta paskutinėje eilutėje?',
    options: [
      'Masyvui, išskirtam su new int[n], būtina naudoti delete[] a; (su laužtiniais skliaustais)!',
      'Reikia rašyti free(a);',
      'Dinaminių masyvų nereikia atlaisvinti',
      'Reikia rašyti delete *a;',
    ],
    correctIndex: 0,
    explanation: 'Porinė operacija new[] yra delete[] — parašius paprastą delete a; įvyksta Undefined Behavior!',
  },
  {
    id: 'bug-10',
    title: '2D matricos įstrižainės: nelyginis N',
    tag: 'Kraštinis atvejis',
    snippet: `long long sum = 0;
for (int i = 0; i < n; ++i) {
    sum += a[i][i];
    sum += a[i][n - 1 - i];
}`,
    question: 'Ką šis kodas suskaičiuos neteisingai, kai N = 3 (nelyginis)?',
    options: [
      'Nepaims paskutinio elemento a[2][2]',
      'Centrinis elementas a[1][1] bus pridėtas DU KARTUS!',
      'Išeis už masyvo ribų',
      'Šalutinė įstrižainė turėtų būti a[i][n - i]',
    ],
    correctIndex: 1,
    explanation: 'Kai N nelyginis ir i = n/2, abi formulės rodo į a[n/2][n/2]! Reikia patikrinti if (i != n - 1 - i) arba atimti a[n/2][n/2] jei n % 2 == 1.',
  },
];
