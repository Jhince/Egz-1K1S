import { useEffect, useState, useCallback } from 'react';
import type {
  ExamAttemptRecord,
  MistakeItem,
  PracticalStats,
  PracticalTaskType,
  StudyProgressState,
  TopicStatus,
} from '../types/study';
import { ALL_PRACTICAL_TYPES } from '../engine/practicalGenerator';

const STORAGE_KEY = 'pasiruosk_study_state_v1';

function createInitialPracticalStats(): Record<PracticalTaskType, PracticalStats> {
  const obj = {} as Record<PracticalTaskType, PracticalStats>;
  for (const t of ALL_PRACTICAL_TYPES) {
    obj[t] = { attempts: 0, correct: 0, streak: 0, bestStreak: 0 };
  }
  return obj;
}

const DEFAULT_STATE: StudyProgressState = {
  theme: 'light',
  activeSubjectId: 'fm-it',
  topicStatus: {},
  flashcardProgress: {},
  practicalStats: createInitialPracticalStats(),
  subjectPracticeStats: {},
  topicNotes: {},
  bookmarks: [],
  customExamDates: {},
  mistakes: [],
  oralPracticedIds: [],
  examHistory: [],
  xp: 0,
  streakDays: 1,
  lastStudyDate: null,
  todayMinutes: 0,
  dailyGoalMinutes: 25,
};

function getTodayStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDaysDiff(fromIso: string, toIso: string): number {
  const a = new Date(fromIso + 'T00:00:00');
  const b = new Date(toIso + 'T00:00:00');
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

function loadState(): StudyProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<StudyProgressState>;
    const merged: StudyProgressState = {
      ...DEFAULT_STATE,
      ...parsed,
      practicalStats: {
        ...createInitialPracticalStats(),
        ...(parsed.practicalStats || {}),
      },
      subjectPracticeStats: parsed.subjectPracticeStats || {},
      topicNotes: parsed.topicNotes || {},
      bookmarks: parsed.bookmarks || [],
      customExamDates: parsed.customExamDates || {},
    };
    const today = getTodayStr();
    if (merged.lastStudyDate && merged.lastStudyDate !== today) {
      const diff = getDaysDiff(merged.lastStudyDate, today);
      merged.todayMinutes = 0;
      if (diff > 1) {
        merged.streakDays = 0;
      }
    }
    return merged;
  } catch {
    return DEFAULT_STATE;
  }
}

export function useStudyStore() {
  const [state, setState] = useState<StudyProgressState>(loadState);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota issues
    }
  }, [state]);

  const touchActivity = (prev: StudyProgressState, xpGain: number, minutesAdd = 0): Partial<StudyProgressState> => {
    const today = getTodayStr();
    let streakDays = prev.streakDays;
    let todayMinutes = prev.todayMinutes;

    if (prev.lastStudyDate !== today) {
      if (prev.lastStudyDate && getDaysDiff(prev.lastStudyDate, today) === 1) {
        streakDays = prev.streakDays + 1;
      } else if (!prev.lastStudyDate) {
        streakDays = Math.max(1, prev.streakDays);
      } else {
        streakDays = 1;
      }
      todayMinutes = 0;
    }

    return {
      xp: prev.xp + xpGain,
      streakDays,
      lastStudyDate: today,
      todayMinutes: todayMinutes + minutesAdd,
    };
  };

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'light' ? 'dark' : 'light',
    }));
  }, []);

  const setActiveSubject = useCallback((subjectId: string) => {
    setState((prev) => ({ ...prev, activeSubjectId: subjectId }));
  }, []);

  const setTopicStatus = useCallback((topicId: string, status: TopicStatus) => {
    setState((prev) => {
      const xpGain = status === 'mastered' && prev.topicStatus[topicId] !== 'mastered' ? 25 : 5;
      return {
        ...prev,
        ...touchActivity(prev, xpGain, 1),
        topicStatus: { ...prev.topicStatus, [topicId]: status },
      };
    });
  }, []);

  const recordFlashcardReview = useCallback((cardId: string, rating: 'hard' | 'good' | 'easy') => {
    setState((prev) => {
      const current = prev.flashcardProgress[cardId] || {
        box: 1,
        nextReviewAt: 0,
        correctStreak: 0,
        lastSeenAt: 0,
      };
      let nextBox = current.box;
      let correctStreak = current.correctStreak;
      let delayHours = 4;

      if (rating === 'hard') {
        nextBox = 1;
        correctStreak = 0;
        delayHours = 0.05; // review again very soon (~3 min)
      } else if (rating === 'good') {
        nextBox = Math.min(5, current.box + 1);
        correctStreak += 1;
        delayHours = [0, 6, 24, 72, 168, 336][nextBox];
      } else {
        nextBox = Math.min(5, current.box + 2);
        correctStreak += 1;
        delayHours = [0, 12, 48, 120, 240, 480][nextBox];
      }

      const now = Date.now();
      return {
        ...prev,
        ...touchActivity(prev, rating === 'hard' ? 3 : 8),
        flashcardProgress: {
          ...prev.flashcardProgress,
          [cardId]: {
            box: nextBox,
            nextReviewAt: now + delayHours * 3600 * 1000,
            correctStreak,
            lastSeenAt: now,
          },
        },
      };
    });
  }, []);

  const recordPracticalAttempt = useCallback(
    (
      type: PracticalTaskType,
      isCorrect: boolean,
      mistakePayload?: Omit<MistakeItem, 'id' | 'consecutiveCorrect' | 'addedAt'>
    ) => {
      setState((prev) => {
        const cur = prev.practicalStats[type] || { attempts: 0, correct: 0, streak: 0, bestStreak: 0 };
        const nextStreak = isCorrect ? cur.streak + 1 : 0;
        const nextStats: PracticalStats = {
          attempts: cur.attempts + 1,
          correct: cur.correct + (isCorrect ? 1 : 0),
          streak: nextStreak,
          bestStreak: Math.max(cur.bestStreak, nextStreak),
        };

        let nextMistakes = prev.mistakes;
        if (!isCorrect && mistakePayload) {
          const exists = prev.mistakes.some((m) => m.prompt === mistakePayload.prompt);
          if (!exists) {
            nextMistakes = [
              {
                ...mistakePayload,
                id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                consecutiveCorrect: 0,
                addedAt: Date.now(),
              },
              ...prev.mistakes,
            ].slice(0, 40);
          }
        }

        return {
          ...prev,
          ...touchActivity(prev, isCorrect ? 15 : 4, 1),
          practicalStats: { ...prev.practicalStats, [type]: nextStats },
          mistakes: nextMistakes,
        };
      });
    },
    []
  );

  const recordSubjectPracticeAttempt = useCallback(
    (
      subjectId: string,
      isCorrect: boolean,
      mistakePayload?: Omit<MistakeItem, 'id' | 'consecutiveCorrect' | 'addedAt'>
    ) => {
      setState((prev) => {
        const cur = prev.subjectPracticeStats[subjectId] || { attempts: 0, correct: 0, bestStreak: 0 };
        const nextStats = {
          attempts: cur.attempts + 1,
          correct: cur.correct + (isCorrect ? 1 : 0),
          bestStreak: isCorrect ? cur.bestStreak + 1 : cur.bestStreak,
        };
        let nextMistakes = prev.mistakes;
        if (!isCorrect && mistakePayload) {
          const exists = prev.mistakes.some((m) => m.prompt === mistakePayload.prompt);
          if (!exists) {
            nextMistakes = [
              {
                ...mistakePayload,
                id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                consecutiveCorrect: 0,
                addedAt: Date.now(),
              },
              ...prev.mistakes,
            ].slice(0, 60);
          }
        }
        return {
          ...prev,
          ...touchActivity(prev, isCorrect ? 15 : 4, 1),
          subjectPracticeStats: { ...prev.subjectPracticeStats, [subjectId]: nextStats },
          mistakes: nextMistakes,
        };
      });
    },
    []
  );

  const addMistake = useCallback((payload: Omit<MistakeItem, 'id' | 'consecutiveCorrect' | 'addedAt'>) => {
    setState((prev) => {
      const exists = prev.mistakes.some((m) => m.prompt === payload.prompt);
      if (exists) return prev;
      return {
        ...prev,
        mistakes: [
          {
            ...payload,
            id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            consecutiveCorrect: 0,
            addedAt: Date.now(),
          },
          ...prev.mistakes,
        ].slice(0, 40),
      };
    });
  }, []);

  const resolveMistakeAttempt = useCallback((mistakeId: string, correct: boolean) => {
    setState((prev) => {
      const nextMistakes = prev.mistakes
        .map((m) => {
          if (m.id !== mistakeId) return m;
          return {
            ...m,
            consecutiveCorrect: correct ? m.consecutiveCorrect + 1 : 0,
          };
        })
        .filter((m) => m.consecutiveCorrect < 2);

      return {
        ...prev,
        ...touchActivity(prev, correct ? 12 : 2),
        mistakes: nextMistakes,
      };
    });
  }, []);

  const markOralPracticed = useCallback((oralId: string) => {
    setState((prev) => {
      const already = prev.oralPracticedIds.includes(oralId);
      return {
        ...prev,
        ...touchActivity(prev, already ? 5 : 20, 1),
        oralPracticedIds: already ? prev.oralPracticedIds : [...prev.oralPracticedIds, oralId],
      };
    });
  }, []);

  const recordExamAttempt = useCallback((record: Omit<ExamAttemptRecord, 'id' | 'dateIso'>) => {
    setState((prev) => ({
      ...prev,
      ...touchActivity(prev, 50, Math.max(1, Math.round(record.durationSec / 60))),
      examHistory: [
        {
          ...record,
          id: `exam-${Date.now()}`,
          dateIso: new Date().toISOString(),
        },
        ...prev.examHistory,
      ].slice(0, 15),
    }));
  }, []);

  const setTopicNote = useCallback((topicId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      topicNotes: { ...prev.topicNotes, [topicId]: note },
    }));
  }, []);

  const toggleBookmark = useCallback((itemId: string) => {
    setState((prev) => {
      const exists = prev.bookmarks.includes(itemId);
      return {
        ...prev,
        bookmarks: exists ? prev.bookmarks.filter((x) => x !== itemId) : [itemId, ...prev.bookmarks],
      };
    });
  }, []);

  const setCustomExamDate = useCallback((subjectId: string, iso: string, room?: string) => {
    setState((prev) => ({
      ...prev,
      customExamDates: {
        ...prev.customExamDates,
        [subjectId]: { iso, room: room?.trim() || undefined },
      },
    }));
  }, []);

  const resetCustomExamDate = useCallback((subjectId: string) => {
    setState((prev) => {
      const next = { ...prev.customExamDates };
      delete next[subjectId];
      return { ...prev, customExamDates: next };
    });
  }, []);

  const exportProgressJson = useCallback(() => {
    return JSON.stringify(state, null, 2);
  }, [state]);

  const importProgressJson = useCallback((raw: string): boolean => {
    try {
      const parsed = JSON.parse(raw) as Partial<StudyProgressState>;
      if (!parsed || typeof parsed !== 'object') return false;
      setState((prev) => ({
        ...prev,
        ...parsed,
        practicalStats: { ...createInitialPracticalStats(), ...(parsed.practicalStats || {}) },
        subjectPracticeStats: parsed.subjectPracticeStats || prev.subjectPracticeStats,
        topicNotes: parsed.topicNotes || prev.topicNotes,
        bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : prev.bookmarks,
        customExamDates: parsed.customExamDates || prev.customExamDates,
      }));
      return true;
    } catch {
      return false;
    }
  }, []);

  const addStudyMinutes = useCallback((mins: number) => {
    setState((prev) => ({
      ...prev,
      ...touchActivity(prev, mins * 2, mins),
    }));
  }, []);

  return {
    state,
    toggleTheme,
    setActiveSubject,
    setTopicStatus,
    recordFlashcardReview,
    recordPracticalAttempt,
    recordSubjectPracticeAttempt,
    addMistake,
    resolveMistakeAttempt,
    markOralPracticed,
    recordExamAttempt,
    setTopicNote,
    toggleBookmark,
    setCustomExamDate,
    resetCustomExamDate,
    exportProgressJson,
    importProgressJson,
    addStudyMinutes,
  };
}
