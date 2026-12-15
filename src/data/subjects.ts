import type { SubjectInfo } from '../types/study';
import { IT_TOPICS_PART_1 } from './itTopicsPart1';
import { IT_TOPICS_PART_2 } from './itTopicsPart2';
import { IT_FLASHCARDS, IT_ORAL_QUESTIONS } from './itFlashcardsAndOral';
import { EXTRA_REAL_ESSAY_QUESTIONS, OLD_NOTES_TRAPS } from './pastExamArchive';
import { MATH_SUBJECT } from './mathSubject';
import { CPP_SUBJECT } from './cppSubject';
import { KG_SUBJECT } from './kgSubject';
import { DM_SUBJECT } from './dmSubject';

export const IT_SUBJECT: SubjectInfo = {
  id: 'fm-it',
  code: 'IT-101',
  name: 'Informacinės technologijos',
  shortName: 'Inf. technologijos',
  credits: 6,
  examDateIso: '2027-01-05T13:00:00+02:00',
  examDateLabel: '2027-01-05 · 13:00',
  examFormat: 'Testas + galimas žodinis atsakymas',
  practiceKind: 'it_binary',
  practiceSubtitle: '8 egzamino praktinių užduočių tipai + tipiniai skaičiavimo pavyzdžiai',
  examAnatomyTitle: 'Informacinių technologijų egzamino struktūra',
  examAnatomyCards: [
    {
      badge: '1 BALAS · GREITI TESTAI',
      badgeTone: 'unseen',
      title: 'Apibrėžimų spąstai ir Tiesa/Netiesa',
      desc: 'Vienas pakeistas žodis („informatikos“ vietoj „informacijos“, „asmeninės“ vietoj „visuomeninės“), lygių rikiavimas (1–3) ir trūkstamų žodžių sąrašai (Mili/Muro, grafas).',
    },
    {
      badge: '2 BALAI · PAGRINDINĖ DALIS',
      badgeTone: 'review',
      title: 'Atviri trumpi esė ir praktiniai skaičiai',
      desc: 'Konkretūs apibrėžimai (DB privalumai/trūkumai, slinkis, ciklas, OK I a₁ a₂, komandų grupės) bei skaičių konvertavimas (-315.637+91.3813-713, +14DDE73.AA58B, -A3000).',
    },
    {
      badge: '3 BALAI · DIDŽIAUSIAS SVORIS',
      badgeTone: 'mastered',
      title: '5 punktų komandų formatai ir 10 teiginių testai',
      desc: 'Pilnas RR / RX / RS / SI / SS apibrėžimas (pavidalas, baitai, bitai, tikras adresas, schema) bei kelių pasirinkimų klausimai (pvz., 10 teiginių apie bazinį registrą!).',
    },
  ],
  trapAlerts: OLD_NOTES_TRAPS,
  topics: [...IT_TOPICS_PART_1, ...IT_TOPICS_PART_2],
  flashcards: IT_FLASHCARDS,
  oralQuestions: [...EXTRA_REAL_ESSAY_QUESTIONS, ...IT_ORAL_QUESTIONS],
};

// All 5 active 1st-year subjects sorted by January exam date
export const SUBJECTS: SubjectInfo[] = [
  IT_SUBJECT,
  MATH_SUBJECT,
  CPP_SUBJECT,
  KG_SUBJECT,
  DM_SUBJECT,
];
