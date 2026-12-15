import type { TopicData } from '../types/study';

export const IT_TOPICS_PART_1: TopicData[] = [
  {
    id: 'it-01',
    number: 1,
    title: 'Informacija ir duomenys',
    slideSource: '05_InformacijaIrDuomenys_2026.pdf',
    shortSummary: 'Pagrindinės sąvokos, apdorojimo lygiai, skirstymas, lentelinis pateikimas ir algoritmo bei programos ryšys.',
    estimatedMinutes: 12,
    sections: [
      {
        heading: 'Informacija, duomenys ir žinios',
        examRequirement: 'Žinoti pagrindines sąvokas ir apibrėžimus.',
        summary: 'Informatikos požiūriu žinios, išreikštos žmogui lengvai suvokiamu būdu, laikomos informacija, o tos pačios žinios, turinčios matematinę išraišką, yra duomenys.',
        keyPoints: [
          'Informacija (lot. informatio) – žinios, perduodamos žodžiu, raštu ar ryšio priemonėmis; informatikos požiūriu – apdoroti, interpretuoti duomenys, pabrėžiant jų sklaidą; filosofiniu požiūriu – žmogaus suvoktas objekto turinys.',
          'Duomenys – formalizuotas informacijos vaizdinys, tinkamas perduoti kitiems, suvokti ir apdoroti (neapdoroti faktai, skaičiai, simboliai).',
          'Žinios – patirties, vertybių, konteksto supratimo, interpretavimo ir sprendimų priėmimo gebėjimų visuma.',
          'Grandinė: Duomenys → (apdorojimas) → Informacija → (įsisavinimas) → Žinios.',
        ],
      },
      {
        heading: 'Informacijos apdorojimas, skirstymas ir charakteristikos',
        examRequirement: 'Žinoti apdorojimo esmę, skirstymo būdus, charakteristikas ir 3 apdorojimo lygius.',
        summary: 'Informacijos apdorojimas apjungia informacijos matematizavimą į duomenis, jų perdarymą ir pateikimą kaip naują informaciją.',
        keyPoints: [
          'Informacijos apdorojimo 3 etapai: (1) informacija matematizuojama į duomenis; (2) duomenys apdorojami; (3) apdoroti duomenys pateikiami kaip nauja informacija.',
          'Skirstymas pagal apdorojimo periodus: pradinė, tarpinė ir rezultatinė.',
          'Skirstymas pagal sprendžiamų uždavinių rūšis: operatyvi, uždara, komercinė, mokslinė, ekonominė ir t. t.',
          'Skirstymas pagal reikšmę: teisinga, klaidinga, visa, ne visa, prieštaringa, nereikalinga.',
          'Charakteristikos: priklauso galutiniam naudotojui; reikalauja tam tikro kompiuterinio apdorojimo lygio; gali būti išreikšta konkrečiomis matematinėmis konstrukcijomis.',
        ],
        table: {
          headers: ['Lygis', 'Informacijos apdorojimo lygio esmė'],
          rows: [
            ['1 lygis', 'Kompiuterinis apdorojimas informacijos nekeičia – kompiuteris naudojamas kaip fizinis įrankis žmogaus darbui tobulinti.'],
            ['2 lygis', 'Naudotojui pateikiama kito naudotojo informacija, apdorojant ją kitam naudotojui reikiama forma.'],
            ['3 lygis', 'Apdorojimo rezultatas yra nauja informacija, išreikšta skaičiais, žodžiais, simboliais, kodais ar pan.'],
          ],
        },
      },
      {
        heading: 'Informacijos pateikimas lentele (reliacinės aibės)',
        examRequirement: 'Paaiškinti lentelės struktūrą, schemą, rangą, eilę ir rakto atributą.',
        summary: 'Lentelėmis pateikiama informacija transformuojama į reliacines aibes, kurios turi griežtą matematinį aparatą.',
        keyPoints: [
          'Identifikatoriaus schema: a – lentelės kodas, B – subjekto atributas, D – laiko faktoriaus kodas.',
          'Lentelės schema – atributų ir jų kodų sąrašas (C₁, C₂, ...). Atributai žymimi didžiosiomis raidėmis, reikšmės – mažosiomis (cᵢⱼ).',
          'Rakto atributas – atributas, kurio reikšmės vienareikšmiškai identifikuoja lentelės eilutes.',
          'Lentelės rangas – atributų (stulpelių) skaičius (pastovus).',
          'Lentelės eilė (galia) – eilučių skaičius (gali kisti).',
        ],
        formula: 'Formali lentelės sandaros išraiška:  ⟨ a, b, d ; cᵢⱼ ⟩',
      },
      {
        heading: 'Algoritmas ir programa',
        examRequirement: 'Tiksliai apibrėžti algoritmą, programą ir jų vaidmenį.',
        summary: 'Kompiuteris duomenis apdoroja tik dvejetaine forma atmintyje; algoritmai ir programos sujungia realius duomenis su kompiuterio schemomis.',
        keyPoints: [
          'Algoritmas – nuorodų ir taisyklių visuma, naudojama apdorojimo procese, kad iš pradinių duomenų būtų gaunami rezultatai.',
          'Programa – duomenys, skirti duomenų apdorojimo komponentams valdyti ir algoritmui įvykdyti.',
          'Operacinės sistemos – bendrojo pobūdžio programinės sistemos, aptarnaujančios taikomojo pobūdžio programas.',
        ],
      },
    ],
    miniCheck: [
      {
        id: 'it-01-q1',
        question: 'Kas yra lentelės rangas?',
        options: [
          'Lentelės eilučių skaičius',
          'Lentelės schemos atributų (stulpelių) skaičius',
          'Lentelės identifikatorių kiekis',
          'Didžiausia rakto atributo reikšmė',
        ],
        correctIndex: 1,
        explanation: 'Lentelės rangas – tai lentelės schemos atributų skaičius (pastovus dydis), o eilučių skaičius vadinamas lentelės eile (arba galia).',
      },
      {
        id: 'it-01-q2',
        question: 'Kuriame informacijos apdorojimo lygyje rezultatas yra nauja informacija (skaičiai, žodžiai, kodai)?',
        options: ['1 lygyje', '2 lygyje', '3 lygyje', 'Visuose lygiuose vienodai'],
        correctIndex: 2,
        explanation: '1 lygyje informacija nekeičiama, 2 lygyje keičiama tik forma kitam naudotojui, o 3 lygyje sukuriama nauja informacija.',
      },
      {
        id: 'it-01-q3',
        question: 'Kaip informatikos požiūriu atskiriami duomenys nuo informacijos?',
        options: [
          'Duomenys visada yra tik tekstas',
          'Informacija turi matematinę išraišką, o duomenys – ne',
          'Informacija – žmogui lengvai suvokiamos žinios, o duomenys – tos pačios žinios, turinčios matematinę (formalizuotą) išraišką',
          'Skirtumo nėra, tai visiškai tapatūs terminai',
        ],
        correctIndex: 2,
        explanation: 'Duomenys yra formalizuotas (matematinis) informacijos vaizdinys, tinkamas kompiuteriniam apdorojimui.',
      },
    ],
  },
  {
    id: 'it-02',
    number: 2,
    title: 'Kompiuteriniai duomenys',
    slideSource: '06_AtmintiesAdresavimas_2026.pdf',
    shortSummary: 'Kompiuterinių duomenų apibrėžimas ir bazinis atminties adresavimo vienetas.',
    estimatedMinutes: 5,
    sections: [
      {
        heading: 'Kompiuterinių duomenų apibrėžimas',
        examRequirement: 'Tiksliai apibrėžti kompiuterinius duomenis.',
        summary: 'Kompiuteriniai duomenys – tai tokie duomenys, kurių struktūra ir išraiška pritaikyta įsiminti kompiuterio atminties įtaise.',
        keyPoints: [
          'Kompiuteriniai duomenys – duomenys, turintys tokią struktūrą ir išraiškas, kokias gali įsiminti kompiuterio atminties įtaisas (kompiuterio atmintis).',
          'Mažiausias informacijos matavimo vienetas – bitas.',
          'Mažiausia adresuojama atminties ląstelė – baitas.',
          'Pirmojo baito adresas yra 0, o paskutiniojo – sveikasis skaičius n (parodantis atminties didumą).',
        ],
        callout: {
          title: 'Pokalbio detalė',
          text: 'Nesumaišyk: mažiausias informacijos vienetas yra bitas, bet mažiausia adresuojama atminties ląstelė yra baitas (adresai 0, 1, 2, ..., n).',
        },
      },
    ],
    miniCheck: [
      {
        id: 'it-02-q1',
        question: 'Kas yra kompiuteriniai duomenys?',
        options: [
          'Tik skaičiai dvejetainėje sistemoje',
          'Duomenys, turintys tokią struktūrą ir išraiškas, kokias gali įsiminti kompiuterio atminties įtaisas',
          'Tik išorinėje atmintyje saugomi failai',
          'Tik operacinės sistemos kintamieji',
        ],
        correctIndex: 1,
        explanation: 'Tikslus skaidrių apibrėžimas: duomenys, turintys tokią struktūrą ir išraiškas, kokias gali įsiminti kompiuterio atminties įtaisas.',
      },
      {
        id: 'it-02-q2',
        question: 'Kokia yra mažiausia adresuojama atminties ląstelė?',
        options: ['Bitas', 'Tetrada (4 bitai)', 'Baitas', 'Žodis'],
        correctIndex: 2,
        explanation: 'Bitas yra mažiausias informacijos vienetas, o baitas – mažiausia adresuojama atminties ląstelė.',
      },
    ],
  },
  {
    id: 'it-03',
    number: 3,
    title: 'Atminties adresavimas',
    slideSource: '06_AtmintiesAdresavimas_2026.pdf',
    shortSummary: 'Duomenų sankaupos, pastovaus ir kintamo ilgio įrašų formatai, operatyviosios ir išorinės atminties palyginimas.',
    estimatedMinutes: 15,
    sections: [
      {
        heading: 'Duomenų sankaupos ir struktūros',
        examRequirement: 'Mokėti apibūdinti duomenų sankaupas ir susijusias struktūras.',
        summary: 'Duomenų struktūros atmintyje randamos pagal jų pirmojo baito dvejetainį (absoliutųjį) adresą.',
        keyPoints: [
          'Duomenų sankaupa – bet koks įvardintas ir pagal tam tikras taisykles sudarytas duomenų darinys.',
          'Duomenų laukas – duomenims skirta, bet dar neužpildyta atminties dalis.',
          'Duomenų masyvas – įvardyta vienodo tipo duomenų aibė, kurios elementai identifikuojami indeksais.',
          'Duomenų įrašas – duomenų sankaupos elementas, kurio vidinių dalių tipai gali būti skirtingi.',
          'Duomenų failas – identifikuota logiškai arba fiziškai susietų įrašų aibė.',
          'Duomenų rinkinys – duomenų lauką sudaranti įrašų aibė, pateikta kitaip nei aukščiau minėtose struktūrose.',
          'Absoliutus adresas – duomenų struktūros pirmojo baito dvejetainis adresas atmintyje.',
        ],
      },
      {
        heading: 'Įrašų formatai: pastovaus ir kintamo ilgio įrašai',
        examRequirement: 'Apibrėžti, paaiškinti kaip sudaromi, pateikti privalumus ir trūkumus.',
        summary: 'Pagrindinis skirtumas tarp sankaupoje esančių įrašų – ar kiekvienas įrašas užima vienodą, ar kintamą simbolių/baitų skaičių.',
        keyPoints: [
          'Pastovaus ilgio įrašai sudaromi 3 būdais: (1) natūraliai vienodo ilgio; (2) dirbtinai suvienodinus kiekvieno komponento ilgį tarpais „∪“; (3) suvienodinus bendrą įrašo ilgį tarpais „∪“ įrašo gale.',
          'Kintamo ilgio įrašai: komponentai skiriami tarpais „∪“, o patys įrašai vienas nuo kito skiriami specialiu įrašo pabaigos ženklu (pvz., „/“).',
        ],
        table: {
          headers: ['Formatas', 'Privalumai', 'Trūkumai'],
          rows: [
            [
              'Pastovaus ilgio įrašai',
              '• Lengva rasti peržiūrint įrašus iš eilės.\n• Suradus klaidingą įrašą, lengva jį pakeisti teisingu.',
              '• Neracionaliai naudojama kompiuterio atmintis.\n• Jei maksimalus ilgis sumažėja – dar neracionaliau; jei padidėja – gali sutrikdyti uždavinio sprendimą.',
            ],
            [
              'Kintamo ilgio įrašai',
              '• Neturi pastovaus ilgio įrašams būdingų atminties švaistymo trūkumų.',
              '• Būtinas skiriamasis ženklas tarp įrašų („/“).\n• Trumpesnis pataisymas sukuria „skyles“, ilgesnis reikalauja duomenų perstūmimo.\n• Naujo įrašo ilgį kaskart reikia nustatyti programiniu būdu.',
            ],
          ],
        },
      },
      {
        heading: 'Operatyvioji (RAM) ir išorinė (HDD/SSD) atmintis',
        examRequirement: 'Apibrėžti ir palyginti pagal 6 kriterijus: paskirtį, struktūrą, talpą, greitį, įrašų išsidėstymą ir paiešką.',
        summary: 'Abiejų bendra paskirtis – įsiminti duomenis, tačiau jos esmingai skiriasi vaidmeniu, struktūra ir greičiu.',
        keyPoints: [
          'Tarp operatyviosios ir išorinės atminties nuolat vyksta keitimasis duomenimis.',
          'Egzamine būtinai išvardyk visus 6 palyginimo kriterijus iš lentelės žemiau!',
        ],
        table: {
          headers: ['Kriterijus', 'Operatyvioji atmintis (RAM)', 'Išorinė atmintis (HDD, SSD, SSHD)'],
          rows: [
            ['Paskirtis', 'Tiesiogiai dalyvauja duomenų apdorojimo procese; fiksuoja visus apdorojimo metu įvykstančius pakitimus.', 'Išsaugo duomenis, kai duomenų apdorojimo procesas pertraukiamas.'],
            ['Struktūra', 'Vienalytis, vientisas baitų vektorius, adresuojamas natūraliaisiais skaičiais.', 'Nėra vientisa – sudaryta iš fiksuoto talpumo vienetų (sektorių).'],
            ['Talpa', 'Mažesnė už išorinės atminties talpą.', 'Didesnė už operatyviosios atminties talpą.'],
            ['Įsiminimo greitis', 'Didesnis už išorinės atminties greitį.', 'Mažesnis už operatyviosios atminties greitį.'],
            ['Įrašų išsidėstymas', 'Nuosekliai vienas po kito.', 'Priklauso nuo įrašo ir sektoriaus ilgio santykio (1:1, keli įrašai sektoriuje, įrašas per kelis sektorius).'],
            ['Įrašų paieška', 'Pagal įrašo pradžios adresą.', 'Priklauso nuo įrašų ir sektoriaus ilgio santykio bei išsidėstymo sektoriuose.'],
          ],
        },
      },
    ],
    miniCheck: [
      {
        id: 'it-03-q1',
        question: 'Kas nutinka koreguojant kintamo ilgio įrašą, jei pataisytas įrašas yra trumpesnis už pradinį?',
        options: [
          'Atmintis automatiškai susispaudžia be jokių pasekmių',
          'Duomenų sankaupoje susidaro vadinamosios „skylės“',
          'Sugadinamas kitas įrašas',
          'Keičiamas tik sektoriaus numeris',
        ],
        correctIndex: 1,
        explanation: 'Jei pataisytas kintamo ilgio įrašas trumpesnis – susidaro „skylės“; jei ilgesnis – būtinas duomenų perstūmimas.',
      },
      {
        id: 'it-03-q2',
        question: 'Kuo skiriasi operatyviosios ir išorinės atminties struktūra?',
        options: [
          'Operatyvioji sudaryta iš sektorių, išorinė – vientisas vektorius',
          'Abi yra vientisi baitų vektoriai',
          'Operatyvioji – vienalytis vientisas baitų vektorius, o išorinė – fiksuoto talpumo vienetai (sektoriai)',
          'Skiriasi tik jų fizinis dydis',
        ],
        correctIndex: 2,
        explanation: 'Operatyvioji atmintis yra vientisas natūraliaisiais skaičiais adresuojamų baitų vektorius, o išorinė sudaryta iš sektorių.',
      },
      {
        id: 'it-03-q3',
        question: 'Kuri duomenų struktūra apibrėžiama kaip duomenims skirta, bet dar neužpildyta atminties dalis?',
        options: ['Duomenų masyvas', 'Duomenų failas', 'Duomenų laukas', 'Duomenų įrašas'],
        correctIndex: 2,
        explanation: 'Duomenų laukas – duomenims skirta, bet dar neužpildyta atminties dalis.',
      },
    ],
  },
  {
    id: 'it-04',
    number: 4,
    title: 'Duomenų sankaupų sudarymo būdai ir paieška',
    slideSource: '07_DuomenuSankaupuSudarymoBudai_2026.pdf',
    shortSummary: 'Veiksmingas įrašų radimas, adresų laukai B, skirtingos panaudojimo ir duomenų koregavimo situacijos.',
    estimatedMinutes: 12,
    sections: [
      {
        heading: 'Proceso esmė ir veiksmingas įrašų radimas',
        examRequirement: 'Apibrėžti proceso esmę, veiksmingo radimo sąvoką ir kas lemia taikomus metodus.',
        summary: 'Tikslas – taip išdėstyti įrašus sankaupose, kad jų paieška būtų pakankamai greita ir netrukdytų kitiems uždaviniams.',
        keyPoints: [
          'Proceso esmė – duomenų įrašų išdėstymas sankaupose tokiu būdu, kad reikiamų įrašų paieška vyktų veiksmingai.',
          'Veiksmingas įrašų radimas – reikiami įrašai randami tokiu greičiu, kad uždavinys būtų išspręstas reikiamu laiku ir netrukdytų laiku spręsti kitų uždavinių.',
          'Metodus ir būdus lemia duomenų apdorojimo algoritmo ryšys su pradinių duomenų įrašais (algoritmo reikalavimai, prieigos modelis, efektyvumas, duomenų dydis ir sudėtingumas).',
        ],
      },
      {
        heading: 'Panaudojimo situacijos ir paieška per adresų laukus',
        examRequirement: 'Apibūdinti skirtingas duomenų sankaupų sudarymo situacijas pagal panaudojimą.',
        summary: 'Kuo daugiau uždavinių dalijasi tais pačiais įrašais, tuo labiau reikia atskirti pačius įrašus (laukas A) nuo jų adresų (laukai B).',
        keyPoints: [
          '1 situacija (1 uždavinys paeiliui): įrašai surašomi iš eilės įvardytoje atminties vietoje be papildomų veiksmų.',
          '2 situacija (keli uždaviniai, atskiri duomenys): pirminiai duomenys išdėstomi nuosekliai atskirais blokais pagal uždavinius (1-jo | 2-jo | 3-jo uždavinio duomenys).',
          '3 situacija (bendri ir atskiri įrašai): įrašai įsimenami gavimo tvarka, sužymint, kuriems uždaviniams kiekvienas naudojamas.',
          'Adresų laukai B: įrašai laikomi lauke A (adresai a₁, a₂, ...), o jų adresai sugrupuojami atskiruose adresų laukuose B₁, B₂ pagal uždavinius – tai leidžia iškart rasti reikiamą įrašą.',
        ],
      },
      {
        heading: 'Duomenų koregavimo situacijos',
        examRequirement: 'Paaiškinti galimas duomenų koregavimo situacijas (surūšiuotas vs nesurūšiuotas adresų laukas).',
        summary: 'Pailgėjus vienam įrašui (pvz., Į₂ pailgėja 3 baitais), tenka pastumti tolesnius duomenis ir perskaičiuoti adresų laukus.',
        keyPoints: [
          'Jei Į₂ pailgėja 3 baitais: visa sankaupos dalis nuo a₃ perkeliama į dešinę 3 baitais, o adresai tampa a₃+3, a₄+3, a₅+3.',
          'Surūšiuoto adresų lauko B₂ (a₁, a₂, a₃, a₄, a₅) korekcija nesunki – tiesiog padidinami visi adresai nuo a₃.',
          'Nesurūšiuoto adresų lauko B₁ (a₂, a₅, a₃, a₄, a₁) korekcijos algoritmas sudėtingas, nes reikia ieškoti kiekvieno adreso ankstesnės vietos.',
          'Išvada: dažnai koreguojant dideles sankaupas laikas neleistinai pailgėja, todėl racionaliau naudoti duomenų bazes.',
        ],
      },
    ],
    miniCheck: [
      {
        id: 'it-04-q1',
        question: 'Kas lemia duomenų sankaupos struktūrai sudaryti taikomus metodus ir būdus?',
        options: [
          'Tik kietojo disko gamintojas',
          'Duomenų apdorojimo algoritmo ryšys su pradinių duomenų įrašais',
          'Tik programavimo kalbos pasirinkimas',
          'Kompiuterio monitoriaus raiška',
        ],
        correctIndex: 1,
        explanation: 'Metodus lemia algoritmo ryšys su pradinių duomenų įrašais (reikalavimai, prieigos modelis, efektyvumas, dydis).',
      },
      {
        id: 'it-04-q2',
        question: 'Kodėl pailgėjus įrašui Į₂ nesurūšiuoto adresų lauko B₁ korekcija yra sudėtingesnė nei surūšiuoto B₂?',
        options: [
          'Nes B₁ netelpa atmintyje',
          'Nes reikia nustatyti kiekvieno adreso ankstesniąją vietą nesurūšiuotoje sekoje',
          'Nes B₁ saugomas išorinėje atmintyje',
          'Nes B₁ negalima keisti',
        ],
        correctIndex: 1,
        explanation: 'Surūšiuotame B₂ pakanka padidinti adresus nuo a₃, o nesurūšiuotame B₁ tenka analizuoti ir ieškoti kiekvieno adreso vietos.',
      },
    ],
  },
  {
    id: 'it-05',
    number: 5,
    title: 'Duomenų bazės samprata',
    slideSource: '07_DuomenuSankaupuSudarymoBudai_2026.pdf',
    shortSummary: 'Duomenų bazės apibrėžimas, DBVS, privalumai, trūkumai ir esminis skirtumas nuo įprastų sankaupų.',
    estimatedMinutes: 8,
    sections: [
      {
        heading: 'Duomenų bazės ir DBVS samprata',
        examRequirement: 'Apibrėžti DB sąvoką, paaiškinti privalumus/trūkumus ir nurodyti pagrindinį skirtumą nuo kitokių sankaupų.',
        summary: 'DB koncepcija (apie 1960 m.) atskiria duomenų kaupimą nuo jų apdorojimo programų, kartu saugodama ir duomenų sandaros aprašymą.',
        keyPoints: [
          'Duomenų bazė (DB) – susietų duomenų rinkinys, kuriuo gali naudotis daugelis programų įvairiems duomenų apdorojimo uždaviniams spręsti.',
          'DBVS (Duomenų bazių valdymo sistema) – programinė įranga, skirta kurti, valdyti ir tvarkyti DB (saugojimas, valdymas, apsauga, kelių vartotojų palaikymas, užklausų vykdymas).',
          'Pagrindinis skirtumas nuo kitokių sankaupų: DB esančiais duomenų rinkiniais gali naudotis daugelis programų įvairiems uždaviniams spręsti.',
        ],
        table: {
          headers: ['Privalumai', 'Trūkumai'],
          rows: [
            [
              '• Žymiai lengviau išvengti duomenų dubliavimo.\n• Programoms nereikia rūpintis duomenų kaupimu – pakanka paruošti kreiptį į DB.\n• Lengva nustatyti trūkstamus duomenis.\n• Programos nejautrios duomenų sandaros pakitimams.',
              '• Net ir retai naudojamus duomenis reikia nuolat palaikyti aktualios būklės (papildomos materialinės ir darbo sąnaudos).\n• Sunku nustatyti, kurie duomenys nebereikalingi, o kurie reikalingi retai.',
            ],
          ],
        },
      },
    ],
    miniCheck: [
      {
        id: 'it-05-q1',
        question: 'Koks yra pagrindinis skirtumas tarp duomenų bazių ir kitokių duomenų sankaupų?',
        options: [
          'DB visada užima mažiau vietos diske',
          'DB esančiais duomenų rinkiniais gali naudotis daugelis programų įvairiems duomenų apdorojimo uždaviniams spręsti',
          'DB nenaudoja adresavimo',
          'DB skirta tik vienai konkrečiai programai',
        ],
        correctIndex: 1,
        explanation: 'Esminis DB principas – daugelis programų gali naudotis tuo pačiu susietų duomenų rinkiniu skirtingiems uždaviniams.',
      },
      {
        id: 'it-05-q2',
        question: 'Kuris teiginys apibūdina duomenų bazių trūkumą?',
        options: [
          'Programos jautrios duomenų struktūros pokyčiams',
          'Neįmanoma išvengti duomenų dubliavimo',
          'Reikia nuolat palaikyti net ir retai naudojamų duomenų aktualumą, kas didina sąnaudas',
          'Negalima atlikti užklausų',
        ],
        correctIndex: 2,
        explanation: 'Retai naudojamų duomenų palaikymas ir sunkumas atskirti nebereikalingus duomenis yra pagrindiniai skaidrėse nurodyti DB trūkumai.',
      },
    ],
  },
  {
    id: 'it-06',
    number: 6,
    title: 'Duomenų ir juos apdorojančių programų ryšiai',
    slideSource: '08_DuomenuIrProgramuRysiai_2026.pdf',
    shortSummary: 'Formalūs ir priežastiniai ryšiai operatyviojoje atmintyje, jų tipai ir programinės įrangos skirstymas.',
    estimatedMinutes: 14,
    sections: [
      {
        heading: 'Formalūs duomenų ir programų ryšiai',
        examRequirement: 'Apibrėžti formalius ryšius ir apibūdinti jų atvejus (išdėstymas, adresiniai ryšiai, kodavimai).',
        summary: 'Nagrinėjama situacija, kai tiek duomenys, tiek programos yra operatyviojoje atmintyje.',
        keyPoints: [
          'Formalūs ryšiai – tiesiogiai nepriklauso nuo atskirų programos komandų, jų rinkinių, duomenų struktūrų ar turinio.',
          'Išdėstymas atmintyje: programos fragmentai (p) ir duomenų laukai (d) gali eiti iš eilės (p₁,p₂..., d₁,d₂...), pakaitomis (p₁,d₁,p₂,d₂...) arba atvirkščiai (d, p); esant vietos skiriama vieta tarpiniams duomenims (t) ir rezultatams (r): p, d, t, r.',
          'Adresiniai ryšiai: jei nėra šuolio, komandos vykdomos iš eilės; nustatant duomenų vietą bet kurioje RAM vietoje naudojamas bazinio adreso ir slinkio metodas.',
          'Kodavimai ir perkodavimai: kompiuterio elementų vidiniai kodai turi sutapti su duomenų kodais; standartai – ASCII, EBCDIC, ISO, UTF.',
        ],
      },
      {
        heading: 'Priežastiniai ryšiai ir jų tipai',
        examRequirement: 'Apibrėžti priežastinius ryšius ir visus 6 tipus (netiesioginiai, tiesioginiai, struktūriniai, vienpusiai, abipusiai, grįžtamieji).',
        summary: 'Priežastiniai ryšiai – ryšiai, kurių realizacijos tikslas yra duomenų apdorojimas ir kitų duomenų gavimas.',
        keyPoints: [
          'Netiesioginiai priežastiniai ryšiai: probleminėje srityje tarpininkas tarp duomenų ir programos yra algoritmas, per kurį nustatomi tiesioginiai ryšiai.',
          'Programavimo esmė – priežastinių ir formalių ryšių visuma, naudojama vienu metu.',
        ],
        table: {
          headers: ['Tiesioginio priežastinio ryšio tipas', 'Esmė ir kryptis'],
          rows: [
            ['Struktūriniai', 'Nuo duomenų struktūros priklauso programos struktūra ir atvirkščiai (Duomenų struktūra ↔ Programos struktūra).'],
            ['Vienpusiai', 'Programinės procedūros nereikalauja įvertinti apdorotų duomenų rezultatų (Programa → Duomenys).'],
            ['Abipusiai', 'Rezultatai analizuojami ir pagal analizę parenkama tolesnė programos vykdymo atšaka (Programa ↔ Duomenys).'],
            ['Grįžtamieji', 'Priklausomai nuo duomenų tenka keisti pačią programą (Duomenys → programos keitimas).'],
          ],
        },
      },
      {
        heading: 'Programinė įranga',
        examRequirement: 'Apibrėžti sisteminės, taikomosios, tipinės ir specialiosios programinės įrangos sąvokas.',
        summary: 'Programinė įranga skirstoma į sisteminę ir taikomąją (o taikomoji – į tipinę ir specialiąją).',
        keyPoints: [
          'Sisteminė programinė įranga – visoms taikomosioms programoms bendra, taikant sudėtingą metodiką susisteminta programinė įranga.',
          'Taikomoji programinė įranga – skirta tikslinėms uždavinio funkcijoms realizuoti.',
          'Tipinė programinė įranga (taikomosios pogrupis) – apima bendrojo pobūdžio, plačiai paplitusius uždavinius.',
          'Specialioji programinė įranga (taikomosios pogrupis) – skirta konkrečios institucijos originaliam projektui realizuoti.',
        ],
      },
    ],
    miniCheck: [
      {
        id: 'it-06-q1',
        question: 'Kas yra tarpininkas netiesioginiuose priežastiniuose duomenų ir programų ryšiuose?',
        options: ['Bazinis registras', 'Algoritmas', 'ASCII kodas', 'Išorinė atmintis'],
        correctIndex: 1,
        explanation: 'Dalykinėje srityje netiesioginių priežastinių ryšių tarpininkas yra algoritmas.',
      },
      {
        id: 'it-06-q2',
        question: 'Kuriuo tiesioginiu priežastiniu ryšiu priklausomai nuo apdorotų duomenų analizės parenkama tolesnė programos šaka?',
        options: ['Vienpusiu', 'Abipusiu', 'Grįžtamuoju', 'Struktūriniu'],
        correctIndex: 1,
        explanation: 'Abipusiuose ryšiuose rezultatai analizuojami ir pagal tai parenkama vykdymo atšaka; grįžtamuosiuose keičiama pati programa.',
      },
      {
        id: 'it-06-q3',
        question: 'Kokia programinė įranga skirta konkrečios institucijos originaliam projektui realizuoti?',
        options: ['Sisteminė', 'Tipinė', 'Specialioji', 'Operacinė'],
        correctIndex: 2,
        explanation: 'Taikomoji PĮ skirstoma į tipinę (plačiai paplitusiems uždaviniams) ir specialiąją (konkrečios institucijos originaliam projektui).',
      },
    ],
  },
];
