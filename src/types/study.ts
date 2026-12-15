export type TopicStatus = 'unseen' | 'review' | 'mastered';

export type ScreenId = 'dashboard' | 'topics' | 'practice' | 'flashcards' | 'exam';

export type PracticalTaskType =
  | 'packed_dec'
  | 'packed_hex'
  | 'float_dec'
  | 'float_hex'
  | 'pos_byte'
  | 'pos_word'
  | 'neg_byte'
  | 'neg_word';

export interface TableBlock {
  headers: string[];
  rows: string[][];
}

export interface TopicSection {
  heading: string;
  examRequirement?: string;
  summary: string;
  keyPoints: string[];
  formula?: string;
  table?: TableBlock;
  callout?: {
    title: string;
    text: string;
  };
}

export interface MiniCheckQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TopicData {
  id: string;
  number: number;
  title: string;
  slideSource: string;
  shortSummary: string;
  estimatedMinutes: number;
  sections: TopicSection[];
  miniCheck: MiniCheckQuestion[];
}

export interface FlashcardItem {
  id: string;
  topicId: string;
  topicNumber: number;
  category: string;
  front: string;
  back: string;
  formula?: string;
}

export interface OralQuestion {
  id: string;
  topicId: string;
  topicNumber: number;
  question: string;
  mustMention: string[];
  modelAnswer: string;
}

export interface SubjectTrapAlert {
  id: string;
  topicNumber: number;
  title: string;
  oldMistake: string;
  verified2026: string;
  whyItMatters: string;
}

export interface SubjectExamCard {
  badge: string;
  badgeTone: 'unseen' | 'review' | 'mastered';
  title: string;
  desc: string;
}

export type PracticePace = 'quick' | 'deep';

export interface GenericPracticeItem {
  id: string;
  category: string;
  badge?: string;
  pace?: PracticePace; // 'quick' (<= 1 min, for 10-min sprints) vs 'deep' (3-10 min, notebook/exam)
  estimatedLabel?: string; // e.g. '~30 sek.' or '~5 min.'
  svgDiagram?: 'ctg_area' | 'parabola_line' | 'sin_area';
  prompt: string;
  codeOrMath?: string;
  inputMode: 'choice' | 'text';
  options?: string[];
  correctIndex?: number;
  placeholder?: string;
  canonicalAnswer: string;
  hint: string;
  steps: { title: string; detail: string; highlight?: string }[];
  checkTextAnswer?: (userInput: string) => boolean;
}

export interface SubjectInfo {
  id: string;
  code: string;
  name: string;
  shortName: string;
  credits: number;
  examDateIso: string;
  examDateLabel: string;
  examRoom?: string;
  examFormat: string;
  practiceKind: 'it_binary' | 'cpp_coding' | 'generic_drills';
  practiceSubtitle: string;
  cheatSheetTitle?: string;
  cheatSheetBlocks?: { title: string; content: string }[];
  examAnatomyTitle?: string;
  examAnatomyCards?: SubjectExamCard[];
  trapAlerts?: SubjectTrapAlert[];
  practiceCategories?: string[];
  staticPracticeItems?: GenericPracticeItem[];
  topics: TopicData[];
  flashcards: FlashcardItem[];
  oralQuestions: OralQuestion[];
}

export interface FlashcardProgress {
  box: number;
  nextReviewAt: number;
  correctStreak: number;
  lastSeenAt: number;
}

export interface MistakeItem {
  id: string;
  subjectId: string;
  kind: 'theory' | 'practical';
  topicNumber?: number;
  practicalType?: PracticalTaskType;
  prompt: string;
  expectedAnswer: string;
  explanation: string;
  consecutiveCorrect: number;
  addedAt: number;
}

export interface PracticalStats {
  attempts: number;
  correct: number;
  streak: number;
  bestStreak: number;
}

export interface ExamAttemptRecord {
  id: string;
  subjectId?: string;
  dateIso: string;
  score10: number;
  percent: number;
  theoryCorrect: number;
  theoryTotal: number;
  practicalCorrect: number;
  practicalTotal: number;
  durationSec: number;
}

export interface StudyProgressState {
  theme: 'light' | 'dark';
  activeSubjectId: string;
  topicStatus: Record<string, TopicStatus>;
  flashcardProgress: Record<string, FlashcardProgress>;
  practicalStats: Record<PracticalTaskType, PracticalStats>;
  subjectPracticeStats: Record<string, { attempts: number; correct: number; bestStreak: number }>;
  topicNotes: Record<string, string>;
  bookmarks: string[];
  customExamDates: Record<string, { iso: string; room?: string }>;
  mistakes: MistakeItem[];
  oralPracticedIds: string[];
  examHistory: ExamAttemptRecord[];
  xp: number;
  streakDays: number;
  lastStudyDate: string | null;
  todayMinutes: number;
  dailyGoalMinutes: number;
}
