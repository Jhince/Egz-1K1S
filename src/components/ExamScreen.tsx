import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  GraduationCap,
  MessageSquare,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type {
  ExamAttemptRecord,
  MistakeItem,
  OralQuestion,
  SubjectInfo,
} from '../types/study';
import { MathText } from './MathText';
import {
  ALL_PRACTICAL_TYPES,
  generatePracticalTask,
  type GeneratedPracticalTask,
} from '../engine/practicalGenerator';
import { generateDynamicPracticeForSubject } from '../engine/multiSubjectGenerators';
import {
  PAST_EXAM_PRACTICAL_CASES,
  PAST_MOODLE_CLOZE,
  PAST_MOODLE_MATCHING,
  PAST_MOODLE_MULTI,
  PAST_MOODLE_SINGLE,
  type MoodleClozeQuestion,
  type MoodleMatchingQuestion,
  type MoodleMultiSelectQuestion,
} from '../data/pastExamArchive';

export type ExamSubTab = 'moodle' | 'oral' | 'intel';

interface ExamScreenProps {
  subject: SubjectInfo;
  examHistory: ExamAttemptRecord[];
  oralPracticedIds: string[];
  initialSubTab?: ExamSubTab;
  onRecordExam: (record: Omit<ExamAttemptRecord, 'id' | 'dateIso'>) => void;
  onMarkOralPracticed: (id: string) => void;
  onAddMistake: (payload: Omit<MistakeItem, 'id' | 'consecutiveCorrect' | 'addedAt'>) => void;
  onGoToPastPractice: () => void;
}

type ExamQuestion =
  | {
      kind: 'single';
      id: string;
      topicNumber: number;
      points: number;
      isTrap?: boolean;
      prompt: string;
      options: string[];
      correctIndex: number;
      explanation: string;
    }
  | ({ kind: 'multi' } & MoodleMultiSelectQuestion)
  | ({ kind: 'matching'; shuffledRights: string[] } & MoodleMatchingQuestion)
  | ({ kind: 'cloze' } & MoodleClozeQuestion)
  | {
      kind: 'practical';
      id: string;
      points: number;
      task: GeneratedPracticalTask;
    };

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const ExamScreen: React.FC<ExamScreenProps> = ({
  subject,
  examHistory,
  oralPracticedIds,
  initialSubTab = 'moodle',
  onRecordExam,
  onMarkOralPracticed,
  onAddMistake,
  onGoToPastPractice,
}) => {
  const [subMode, setSubMode] = useState<ExamSubTab>(initialSubTab);

  useEffect(() => {
    setSubMode(initialSubTab);
  }, [initialSubTab]);

  // Reset exam state when switching subjects
  useEffect(() => {
    setExamPhase('setup');
    setQuestions([]);
    setCurrentIdx(0);
    setOralIdx(0);
    setOralDraft('');
    setOralRevealed(false);
    setCheckedPoints({});
  }, [subject.id]);

  // Moodle Exam State
  const [examPhase, setExamPhase] = useState<'setup' | 'running' | 'finished'>('setup');
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [singleAnswers, setSingleAnswers] = useState<Record<string, number>>({});
  const [multiAnswers, setMultiAnswers] = useState<Record<string, number[]>>({});
  const [matchingAnswers, setMatchingAnswers] = useState<Record<string, Record<number, string>>>({});
  const [clozeAnswers, setClozeAnswers] = useState<Record<string, Record<number, string>>>({});
  const [practicalAnswers, setPracticalAnswers] = useState<Record<string, string>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [elapsedUnlimited, setElapsedUnlimited] = useState(0);
  // Custom student-chosen duration for the mock exam simulator: 'default' | 'unlimited' | number (minutes)
  const [customMinutesMode, setCustomMinutesMode] = useState<'default' | 'unlimited' | 'custom'>('default');
  const [customMinutesValue, setCustomMinutesValue] = useState<number>(30);
  const [isUnlimitedRun, setIsUnlimitedRun] = useState(false);
  const [lastResult, setLastResult] = useState<{
    score10: number;
    percent: number;
    earnedPoints: number;
    maxPoints: number;
    theoryCorrect: number;
    theoryTotal: number;
    practicalCorrect: number;
    practicalTotal: number;
  } | null>(null);

  // Oral / Open Essay Prep State
  const [oralIdx, setOralIdx] = useState(0);
  const [oralDraft, setOralDraft] = useState('');
  const [oralRevealed, setOralRevealed] = useState(false);
  const [checkedPoints, setCheckedPoints] = useState<Record<number, boolean>>({});

  const startMoodleExam = (preset: 'past_real' | 'quick' | 'full') => {
    const topicMiniPool: ExamQuestion[] = subject.topics.flatMap((t) =>
      t.miniCheck.map((mc) => ({
        kind: 'single' as const,
        id: `et-${mc.id}`,
        topicNumber: t.number,
        points: 1,
        prompt: mc.question,
        options: mc.options,
        correctIndex: mc.correctIndex,
        explanation: mc.explanation,
      }))
    );

    let combined: ExamQuestion[] = [];
    let duration = 20 * 60;

    if (subject.id !== 'fm-it') {
      // Dynamic multi-subject exam generator for Math, C++, KG, DM1!
      const staticItems = subject.staticPracticeItems || [];
      const staticQuestions: ExamQuestion[] = staticItems.map((si, idx) =>
        si.inputMode === 'choice' && si.options
          ? {
              kind: 'single',
              id: `sub-s-${idx}-${si.id}`,
              topicNumber: 0,
              points: 2,
              prompt: si.codeOrMath ? `${si.prompt}\n\n${si.codeOrMath}` : si.prompt,
              options: si.options,
              correctIndex: si.correctIndex ?? 0,
              explanation: si.steps.map((s) => `${s.title} — ${s.detail}`).join(' '),
            }
          : {
              kind: 'practical',
              id: `sub-p-${idx}-${si.id}`,
              points: 2,
              task: {
                id: si.id,
                type: 'packed_dec',
                typeLabel: si.category,
                prompt: si.prompt,
                inputValue: si.codeOrMath || si.badge || si.category,
                placeholder: si.placeholder || 'Įveskite atsakymą...',
                hint: si.hint,
                canonicalAnswer: si.canonicalAnswer,
                steps: si.steps,
                checkAnswer: si.checkTextAnswer || ((u) => u.trim().toLowerCase() === si.canonicalAnswer.trim().toLowerCase()),
              },
            }
      );

      // Add extra dynamic items for DM1 / KG
      const extraDynamic: ExamQuestion[] = [];
      if (subject.id === 'fm-dm' && preset === 'full') {
        // Exact 20-question DM1 exam template (e1/e2): 16 relations/functions + 4 recurrences!
        const relCats = ['Sąryšių savybės ir kvantoriai', 'Sąryšių kompozicija ir matricos', 'Funkcijos ir bijekcija'];
        const dmRelStatic = staticQuestions.filter((q) => !q.id.includes('real-17') && !q.id.includes('real-18'));
        const dmRecStatic = staticQuestions.filter((q) => q.id.includes('real-17') || q.id.includes('real-18'));

        const relDyn: ExamQuestion[] = [];
        for (let k = 0; k < 10; k++) {
          const gen = generateDynamicPracticeForSubject('fm-dm', relCats[k % relCats.length], staticItems, 'all');
          relDyn.push({
            kind: 'single',
            id: `dm-full-rel-${k}-${Date.now()}`,
            topicNumber: 0,
            points: 1,
            prompt: gen.codeOrMath ? `${gen.prompt}\n\n${gen.codeOrMath}` : gen.prompt,
            options: gen.options || [gen.canonicalAnswer],
            correctIndex: gen.correctIndex ?? 0,
            explanation: gen.steps.map((s) => `${s.title} — ${s.detail}`).join(' '),
          });
        }
        const recDyn: ExamQuestion[] = [];
        for (let k = 0; k < 3; k++) {
          const gen = generateDynamicPracticeForSubject('fm-dm', 'Rekurentinės lygtys', staticItems, 'all');
          recDyn.push({
            kind: 'single',
            id: `dm-full-rec-${k}-${Date.now()}`,
            topicNumber: 5,
            points: 2,
            prompt: gen.codeOrMath ? `${gen.prompt}\n\n${gen.codeOrMath}` : gen.prompt,
            options: gen.options || [gen.canonicalAnswer],
            correctIndex: gen.correctIndex ?? 0,
            explanation: gen.steps.map((s) => `${s.title} — ${s.detail}`).join(' '),
          });
        }
        const pickedRel = shuffle([...dmRelStatic, ...relDyn, ...topicMiniPool.filter((q) => q.kind === 'single' && q.topicNumber !== 5)]).slice(0, 16);
        const pickedRec = shuffle([...dmRecStatic, ...recDyn]).slice(0, 4);
        combined = [...pickedRel, ...pickedRec];
        duration = 45 * 60;
      } else {
        if (subject.id === 'fm-dm' || subject.id === 'fm-kg') {
          const cats = subject.practiceCategories || ['all'];
          for (let k = 0; k < (preset === 'quick' ? 3 : 6); k++) {
            const gen = generateDynamicPracticeForSubject(subject.id, cats[k % cats.length], staticItems);
            if (gen.inputMode === 'choice' && gen.options) {
              extraDynamic.push({
                kind: 'single',
                id: `dyn-s-${k}-${Date.now()}`,
                topicNumber: 0,
                points: 2,
                prompt: gen.codeOrMath ? `${gen.prompt}\n\n${gen.codeOrMath}` : gen.prompt,
                options: gen.options,
                correctIndex: gen.correctIndex ?? 0,
                explanation: gen.steps.map((s) => `${s.title} — ${s.detail}`).join(' '),
              });
            } else {
              extraDynamic.push({
                kind: 'practical',
                id: `dyn-p-${k}-${Date.now()}`,
                points: 2,
                task: {
                  id: gen.id,
                  type: 'packed_dec',
                  typeLabel: gen.category,
                  prompt: gen.prompt,
                  inputValue: gen.codeOrMath || gen.badge || gen.category,
                  placeholder: gen.placeholder || 'Įveskite atsakymą...',
                  hint: gen.hint,
                  canonicalAnswer: gen.canonicalAnswer,
                  steps: gen.steps,
                  checkAnswer: gen.checkTextAnswer || ((u) => u.trim().toLowerCase() === gen.canonicalAnswer.trim().toLowerCase()),
                },
              });
            }
          }
        }

        const fullPool = shuffle([...topicMiniPool, ...staticQuestions, ...extraDynamic]);
        const count = preset === 'quick' ? Math.min(8, fullPool.length) : Math.min(15, fullPool.length);
        combined = fullPool.slice(0, count);
        duration = preset === 'quick' ? 15 * 60 : 30 * 60;
      }
    } else {
      const archSingles: ExamQuestion[] = PAST_MOODLE_SINGLE.map((q) => ({ kind: 'single', ...q }));
      const archMultis: ExamQuestion[] = PAST_MOODLE_MULTI.map((q) => ({ kind: 'multi', ...q }));
      const archMatchings: ExamQuestion[] = PAST_MOODLE_MATCHING.map((q) => ({
        kind: 'matching',
        ...q,
        shuffledRights: shuffle(q.pairs.map((p) => p.right)),
      }));
      const archClozes: ExamQuestion[] = PAST_MOODLE_CLOZE.map((q) => ({ kind: 'cloze', ...q }));

      if (preset === 'past_real') {
        const pickedPastPractical: ExamQuestion[] = shuffle(PAST_EXAM_PRACTICAL_CASES)
          .slice(0, 4)
          .map((c, idx) => ({
            kind: 'practical',
            id: `ep-real-${idx}`,
            points: 2,
            task: {
              id: c.id,
              type: c.type,
              typeLabel: c.sourceLabel,
              prompt: c.prompt,
              inputValue: c.inputValue,
              placeholder: c.type === 'packed_hex' ? 'Pvz.: 01111010 14DDE73AA58B' : 'Įveskite atsakymą...',
              hint: c.note2026 || 'Tiksliai laikykitės paskaitų taisyklių.',
              canonicalAnswer: c.canonical2026,
              steps: c.steps,
              checkAnswer: c.checkAnswer,
            },
          }));

        combined = [
          ...shuffle(archSingles).slice(0, 4),
          ...shuffle(archMultis).slice(0, 2),
          ...shuffle(archMatchings).slice(0, 2),
          ...shuffle(archClozes).slice(0, 2),
          ...pickedPastPractical,
        ];
        duration = 25 * 60;
      } else if (preset === 'quick') {
        const pickedPractical: ExamQuestion[] = shuffle(ALL_PRACTICAL_TYPES)
          .slice(0, 3)
          .map((pt, idx) => ({
            kind: 'practical',
            id: `ep-q-${idx}-${pt}`,
            points: 2,
            task: generatePracticalTask(pt),
          }));
        combined = [
          ...shuffle([...archSingles, ...topicMiniPool]).slice(0, 4),
          ...shuffle(archMultis).slice(0, 1),
          ...shuffle(archMatchings).slice(0, 1),
          ...shuffle(archClozes).slice(0, 1),
          ...pickedPractical,
        ];
        duration = 15 * 60;
      } else {
        const pickedPractical: ExamQuestion[] = shuffle(ALL_PRACTICAL_TYPES).map((pt, idx) => ({
          kind: 'practical',
          id: `ep-f-${idx}-${pt}`,
          points: 2,
          task: generatePracticalTask(pt),
        }));
        combined = [
          ...shuffle([...archSingles, ...topicMiniPool]).slice(0, 6),
          ...shuffle(archMultis).slice(0, 2),
          ...shuffle(archMatchings).slice(0, 2),
          ...shuffle(archClozes).slice(0, 2),
          ...pickedPractical,
        ];
        duration = 35 * 60;
      }
    }

    // Apply student's custom exam simulator duration if selected
    const unlimited = customMinutesMode === 'unlimited';
    const effectiveDuration =
      customMinutesMode === 'custom'
        ? Math.max(1, Math.min(240, customMinutesValue || 20)) * 60
        : duration;

    setQuestions(combined);
    setSingleAnswers({});
    setMultiAnswers({});
    setMatchingAnswers({});
    setClozeAnswers({});
    setPracticalAnswers({});
    setCurrentIdx(0);
    setIsUnlimitedRun(unlimited);
    setElapsedUnlimited(0);
    setSecondsLeft(effectiveDuration);
    setTotalSeconds(effectiveDuration);
    setLastResult(null);
    setExamPhase('running');
  };

  const evaluateQuestion = (q: ExamQuestion): { ok: boolean; expectedText: string; explain: string } => {
    if (q.kind === 'single') {
      const ok = singleAnswers[q.id] === q.correctIndex;
      return { ok, expectedText: q.options[q.correctIndex], explain: q.explanation };
    }
    if (q.kind === 'multi') {
      const picked = [...(multiAnswers[q.id] || [])].sort((a, b) => a - b);
      const expected = [...q.correctIndices].sort((a, b) => a - b);
      const ok = picked.length === expected.length && picked.every((v, i) => v === expected[i]);
      return {
        ok,
        expectedText: expected.map((i) => `• ${q.options[i]}`).join('\n'),
        explain: q.explanation,
      };
    }
    if (q.kind === 'matching') {
      const map = matchingAnswers[q.id] || {};
      const ok = q.pairs.every((p, i) => map[i] === p.right);
      return {
        ok,
        expectedText: q.pairs.map((p) => `${p.left} → ${p.right}`).join(' | '),
        explain: q.explanation,
      };
    }
    if (q.kind === 'cloze') {
      const map = clozeAnswers[q.id] || {};
      const blanks = q.segments.filter((s): s is { blankIndex: number; options: string[]; correct: string } => typeof s !== 'string');
      const ok = blanks.every((b) => map[b.blankIndex] === b.correct);
      return {
        ok,
        expectedText: blanks.map((b) => b.correct).join(', '),
        explain: q.explanation,
      };
    }
    const ans = practicalAnswers[q.id] || '';
    const ok = ans.trim() !== '' && q.task.checkAnswer(ans);
    return {
      ok,
      expectedText: q.task.canonicalAnswer,
      explain: q.task.steps.map((s) => s.highlight || s.detail).join(' → '),
    };
  };

  const finishExam = () => {
    let theoryCorrect = 0;
    let theoryTotal = 0;
    let practicalCorrect = 0;
    let practicalTotal = 0;
    let earnedPoints = 0;
    let maxPoints = 0;

    for (const q of questions) {
      const pts = q.points;
      maxPoints += pts;
      const res = evaluateQuestion(q);

      if (q.kind === 'practical') {
        practicalTotal++;
        if (res.ok) {
          practicalCorrect++;
          earnedPoints += pts;
        } else {
          onAddMistake({
            subjectId: subject.id,
            kind: 'practical',
            topicNumber: 10,
            practicalType: q.task.type,
            prompt: `${q.task.typeLabel}: ${q.task.inputValue}`,
            expectedAnswer: q.task.canonicalAnswer,
            explanation: res.explain,
          });
        }
      } else {
        theoryTotal++;
        if (res.ok) {
          theoryCorrect++;
          earnedPoints += pts;
        } else {
          onAddMistake({
            subjectId: subject.id,
            kind: 'theory',
            topicNumber: q.topicNumber,
            prompt: `[${q.topicNumber} tema] ${q.prompt}`,
            expectedAnswer: res.expectedText,
            explanation: res.explain,
          });
        }
      }
    }

    const percent = maxPoints > 0 ? Math.round((earnedPoints / maxPoints) * 100) : 0;
    const score10 = Math.max(1, Math.min(10, Math.round(percent / 10)));
    const durationSec = isUnlimitedRun ? Math.max(1, elapsedUnlimited) : Math.max(1, totalSeconds - secondsLeft);

    setLastResult({
      score10,
      percent,
      earnedPoints,
      maxPoints,
      theoryCorrect,
      theoryTotal,
      practicalCorrect,
      practicalTotal,
    });
    onRecordExam({
      subjectId: subject.id,
      score10,
      percent,
      theoryCorrect,
      theoryTotal,
      practicalCorrect,
      practicalTotal,
      durationSec,
    });
    setExamPhase('finished');
  };

  useEffect(() => {
    if (examPhase !== 'running') return;
    const id = window.setInterval(() => {
      if (isUnlimitedRun) {
        setElapsedUnlimited((e) => e + 1);
        return;
      }
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          finishExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  });

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const isQuestionAnswered = (q: ExamQuestion): boolean => {
    if (q.kind === 'single') return singleAnswers[q.id] !== undefined;
    if (q.kind === 'multi') return (multiAnswers[q.id] || []).length > 0;
    if (q.kind === 'matching') {
      const m = matchingAnswers[q.id] || {};
      return q.pairs.every((_, i) => !!m[i]);
    }
    if (q.kind === 'cloze') {
      const m = clozeAnswers[q.id] || {};
      const blanks = q.segments.filter((s) => typeof s !== 'string');
      return blanks.every((b) => !!m[(b as { blankIndex: number }).blankIndex]);
    }
    return (practicalAnswers[q.id] || '').trim() !== '';
  };

  const activeOral: OralQuestion = subject.oralQuestions[oralIdx % subject.oralQuestions.length];

  const selectOral = (idx: number) => {
    setOralIdx(idx);
    setOralDraft('');
    setOralRevealed(false);
    setCheckedPoints({});
  };

  const curQ = questions[currentIdx];

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header + 3 Submode Segmented Tabs */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <div className="calm-kicker">EGZAMINO CENTRAS · {subject.code} + ARCHYVAS</div>
          <h1 style={{ fontSize: 25, fontWeight: 600, marginTop: 6 }}>Moodle, atviri klausimai ir spąstai</h1>
        </div>

        <div className="segmented-tabs">
          <button
            className={`segmented-tab ${subMode === 'moodle' ? 'active' : ''}`}
            onClick={() => setSubMode('moodle')}
          >
            <GraduationCap size={15} />
            Moodle testas
          </button>
          <button
            className={`segmented-tab ${subMode === 'oral' ? 'active' : ''}`}
            onClick={() => setSubMode('oral')}
          >
            <MessageSquare size={15} />
            Atviri ir pokalbis ({oralPracticedIds.length}/{subject.oralQuestions.length})
          </button>
          <button
            className={`segmented-tab ${subMode === 'intel' ? 'active' : ''}`}
            onClick={() => setSubMode('intel')}
          >
            <ShieldAlert size={15} />
            Buvusių egzaminų analizė
          </button>
        </div>
      </div>

      {/* TAB 1: MOODLE EXAM SIMULATOR (or C++ Coding notice for fm-cpp) */}
      {subMode === 'moodle' && subject.practiceKind === 'cpp_coding' && (
        <section className="calm-card" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <span className="status-pill mastered" style={{ alignSelf: 'flex-start' }}>
            TIK PRAKTINIS KODAVIMAS · C++
          </span>
          <h2 style={{ fontSize: 21, fontWeight: 600 }}>
            Procedūrinio programavimo egzamine testinių teorijos klausimų nėra — tik C++ kodavimas!
          </h2>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.65 }}>
            Visi tipiniai algoritminiai egzamino ir pratybų uždaviniai kartu su interaktyviu C++ kodo redaktoriumi,
            dažniausių failų/spąstų patikra ir pilnais sprendimais paruošti tavo{' '}
            <strong>C++ kodavimo studijoje</strong>.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 4 }}>
            <button className="btn-primary" onClick={onGoToPastPractice}>
              <Play size={15} />
              Atidaryti C++ kodavimo studiją (14 uždavinių + Bug Hunt)
            </button>
            <button className="btn-secondary" onClick={() => setSubMode('intel')}>
              <ShieldAlert size={15} />
              Peržiūrėti kodavimo spąstus ir analizę
            </button>
          </div>
        </section>
      )}

      {subMode === 'moodle' && subject.practiceKind !== 'cpp_coding' && (
        <>
          {examPhase === 'setup' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {/* Custom Mock Exam Duration Bar */}
              <section
                className="calm-card"
                style={{
                  padding: '16px 20px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Clock size={16} style={{ color: 'var(--sage)' }} />
                  <div>
                    <div className="calm-kicker">BANDOMOJO EGZAMINO TRUKMĖ</div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                      Nustatyk savo laiką (min.) arba rinkis be laikmačio
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => setCustomMinutesMode('default')}
                    className={customMinutesMode === 'default' ? 'btn-primary' : 'btn-secondary'}
                    style={{ padding: '6px 12px', fontSize: 12.5 }}
                  >
                    Numatytas
                  </button>
                  {[10, 20, 30, 45, 60].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setCustomMinutesMode('custom');
                        setCustomMinutesValue(m);
                      }}
                      className={customMinutesMode === 'custom' && customMinutesValue === m ? 'btn-primary' : 'btn-secondary'}
                      style={{ padding: '6px 11px', fontSize: 12.5 }}
                    >
                      {m} min
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setCustomMinutesMode('unlimited')}
                    className={customMinutesMode === 'unlimited' ? 'btn-primary' : 'btn-secondary'}
                    style={{ padding: '6px 12px', fontSize: 12.5 }}
                  >
                    Be laikmačio
                  </button>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      padding: '4px 10px',
                      borderRadius: 999,
                      border: `1px solid ${customMinutesMode === 'custom' ? 'var(--sage)' : 'var(--border-subtle)'}`,
                      background: 'var(--bg-input)',
                    }}
                  >
                    <input
                      type="number"
                      min={1}
                      max={240}
                      value={customMinutesValue}
                      onFocus={() => setCustomMinutesMode('custom')}
                      onChange={(e) => {
                        setCustomMinutesMode('custom');
                        setCustomMinutesValue(Math.max(1, Math.min(240, Number(e.target.value) || 1)));
                      }}
                      aria-label="Savo egzamino trukmė minutėmis"
                      className="mono"
                      style={{
                        width: 46,
                        border: 'none',
                        outline: 'none',
                        background: 'transparent',
                        color: 'var(--text-primary)',
                        fontSize: 12.5,
                        fontWeight: 600,
                        textAlign: 'center',
                      }}
                    />
                    <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>min</span>
                  </div>
                </div>
              </section>

              <div className="grid-3">
                <section
                  className="calm-card"
                  style={{
                    padding: 24,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 16,
                    borderColor: 'var(--border-strong)',
                  }}
                >
                  <div>
                    <span className="status-pill mastered">REKOMENDUOJAMA · IŠ ARCHYVO</span>
                    <h2 style={{ fontSize: 18.5, fontWeight: 600, marginTop: 12 }}>
                      Realūs buvusių egzaminų klausimai (14 kl.)
                    </h2>
                    <p style={{ fontSize: 13.2, color: 'var(--text-secondary)', marginTop: 8, lineHeight: 1.6 }}>
                      Tipiniai egzamino klausimų formatai: vieno žodžio spąstai, 3 balų kelių pasirinkimų klausimai,
                      sujungimai, spragų pildymas ir 4 praktiniai skaičiavimai pagal naujausias taisykles.
                    </p>
                  </div>
                  <button className="btn-primary" onClick={() => startMoodleExam('past_real')}>
                    <Play size={15} />
                    {customMinutesMode === 'unlimited'
                      ? 'Pradėti (be laikmačio)'
                      : customMinutesMode === 'custom'
                      ? `Pradėti ${customMinutesValue} min rinkinį`
                      : 'Pradėti 25 min rinkinį'}
                  </button>
                </section>

                <section
                  className="calm-card"
                  style={{ padding: 24, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}
                >
                  <div>
                    <span className="status-pill unseen">GREITAS PATIKRINIMAS</span>
                    <h2 style={{ fontSize: 18.5, fontWeight: 600, marginTop: 12 }}>Mini Moodle testas (10 kl.)</h2>
                    <p style={{ fontSize: 13.2, color: 'var(--text-secondary)', marginTop: 8, lineHeight: 1.6 }}>
                      Mišrus 15 min testas: teorijos pasirinkimai, sujungimas, kelių pasirinkimų klausimas, spragos ir 3
                      atsitiktinės praktinės užduotys.
                    </p>
                  </div>
                  <button className="btn-secondary" onClick={() => startMoodleExam('quick')}>
                    <Play size={15} />
                    {customMinutesMode === 'unlimited'
                      ? 'Pradėti (be laikmačio)'
                      : customMinutesMode === 'custom'
                      ? `Pradėti ${customMinutesValue} min testą`
                      : 'Pradėti 15 min testą'}
                  </button>
                </section>

                <section
                  className="calm-card"
                  style={{ padding: 24, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}
                >
                  <div>
                    <span className="status-pill review">PILNA SIMULIACIJA</span>
                    <h2 style={{ fontSize: 18.5, fontWeight: 600, marginTop: 12 }}>
                      {subject.id === 'fm-dm'
                        ? 'Pilnas 20 užd. DM1 egzaminas (16 sąryšių + 4 rekurencijos)'
                        : 'Pilnas egzamino bandymas (20 kl.)'}
                    </h2>
                    <p style={{ fontSize: 13.2, color: 'var(--text-secondary)', marginTop: 8, lineHeight: 1.6 }}>
                      {subject.id === 'fm-dm'
                        ? 'Tipinis 20 uždavinių Diskrečiosios matematikos egzamino šablonas: 16 sąryšių, kompozicijų ir bijekcijų uždavinių + 4 rekurentinių lygčių uždaviniai. Laikas – 45 min.'
                        : '12 įvairių testo formato teorijos klausimų + VISI 8 praktinių užduočių tipai. Laikas – 35 min, svoriniai balai (1–3 balai už klausimą).'}
                    </p>
                  </div>
                  <button className="btn-secondary" onClick={() => startMoodleExam('full')}>
                    <Play size={15} />
                    {customMinutesMode === 'unlimited'
                      ? 'Pradėti (be laikmačio)'
                      : customMinutesMode === 'custom'
                      ? `Pradėti ${customMinutesValue} min egzaminą`
                      : subject.id === 'fm-dm'
                      ? 'Pradėti 45 min DM1 egzaminą'
                      : 'Pradėti 35 min egzaminą'}
                  </button>
                </section>
              </div>

              {examHistory.length > 0 && (
                <section className="calm-card" style={{ padding: 24 }}>
                  <div className="calm-kicker" style={{ marginBottom: 14 }}>
                    ANKSTESNI BANDYMAI
                  </div>
                  <div className="study-table-wrap">
                    <table className="study-table">
                      <thead>
                        <tr>
                          <th>Data</th>
                          <th>Įvertinimas</th>
                          <th>Teorija</th>
                          <th>Praktika</th>
                          <th>Trukmė</th>
                        </tr>
                      </thead>
                      <tbody>
                        {examHistory.map((h) => (
                          <tr key={h.id}>
                            <td>{new Date(h.dateIso).toLocaleString('lt-LT', { dateStyle: 'short', timeStyle: 'short' })}</td>
                            <td>
                              <strong style={{ color: h.score10 >= 5 ? 'var(--status-success)' : 'var(--status-danger)' }}>
                                {h.score10}/10 ({h.percent}%)
                              </strong>
                            </td>
                            <td>{h.theoryCorrect}/{h.theoryTotal}</td>
                            <td>{h.practicalCorrect}/{h.practicalTotal}</td>
                            <td className="mono">{formatTimer(h.durationSec)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}
            </div>
          )}

          {examPhase === 'running' && curQ && (
            <div className="exam-split-right">
              {/* Active Question Card */}
              <section className="calm-card" style={{ padding: 28 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <span className="status-pill review">
                      Klausimas {currentIdx + 1} / {questions.length} · Įvertinti iš {curQ.points}.00
                    </span>
                    <span className="status-pill unseen">
                      {curQ.kind === 'single' && 'Vienas pasirinkimas'}
                      {curQ.kind === 'multi' && 'Keli pasirinkimai (žymėk visus teisingus)'}
                      {curQ.kind === 'matching' && 'Sujungimas'}
                      {curQ.kind === 'cloze' && 'Trūkstami žodžiai'}
                      {curQ.kind === 'practical' && `Praktika · ${curQ.task.typeLabel}`}
                    </span>
                  </div>
                  <span className="mono" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600, color: 'var(--sage)' }}>
                    <Clock size={15} />
                    {isUnlimitedRun ? `∞ (${formatTimer(elapsedUnlimited)})` : formatTimer(secondsLeft)}
                  </span>
                </div>

                {/* SINGLE CHOICE */}
                {curQ.kind === 'single' && (
                  <div>
                    <h2 style={{ fontSize: 17.5, fontWeight: 600, lineHeight: 1.5, marginBottom: 16, whiteSpace: 'pre-line' }}>
                      <MathText text={curQ.prompt} />
                    </h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                      {curQ.options.map((opt, oIdx) => {
                        const isPicked = singleAnswers[curQ.id] === oIdx;
                        return (
                          <button
                            key={oIdx}
                            onClick={() => setSingleAnswers((p) => ({ ...p, [curQ.id]: oIdx }))}
                            style={{
                              textAlign: 'left',
                              padding: '13px 16px',
                              borderRadius: 13,
                              border: `1px solid ${isPicked ? 'var(--sage)' : 'var(--border-subtle)'}`,
                              background: isPicked ? 'var(--sage-soft)' : 'var(--bg-card-elevated)',
                              cursor: 'pointer',
                              fontSize: 14,
                              lineHeight: 1.5,
                            }}
                          >
                            <MathText text={opt} />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* MULTI-SELECT (Checkboxes, Moodle 2–3 pts!) */}
                {curQ.kind === 'multi' && (
                  <div>
                    <h2 style={{ fontSize: 17.5, fontWeight: 600, lineHeight: 1.5, marginBottom: 8 }}>{curQ.prompt}</h2>
                    <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 14 }}>
                      Pasirinkite vieną ar daugiau (skaitykite kiekvieną žodį atidžiai!).
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {curQ.options.map((opt, oIdx) => {
                        const list = multiAnswers[curQ.id] || [];
                        const checked = list.includes(oIdx);
                        return (
                          <label
                            key={oIdx}
                            style={{
                              display: 'flex',
                              alignItems: 'flex-start',
                              gap: 11,
                              padding: '11px 14px',
                              borderRadius: 12,
                              border: `1px solid ${checked ? 'var(--sage)' : 'var(--border-subtle)'}`,
                              background: checked ? 'var(--sage-soft)' : 'var(--bg-card-elevated)',
                              cursor: 'pointer',
                              fontSize: 13.8,
                              lineHeight: 1.5,
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => {
                                setMultiAnswers((prev) => {
                                  const cur = prev[curQ.id] || [];
                                  const next = cur.includes(oIdx) ? cur.filter((x) => x !== oIdx) : [...cur, oIdx];
                                  return { ...prev, [curQ.id]: next };
                                });
                              }}
                              style={{ marginTop: 3, width: 16, height: 16, accentColor: 'var(--sage)', flexShrink: 0 }}
                            />
                            <span>{opt}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* MATCHING DROPDOWNS */}
                {curQ.kind === 'matching' && (
                  <div>
                    <h2 style={{ fontSize: 17.5, fontWeight: 600, lineHeight: 1.5, marginBottom: 16 }}>{curQ.prompt}</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      {curQ.pairs.map((pair, pIdx) => (
                        <div
                          key={pIdx}
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'minmax(150px, 1fr) minmax(220px, 2fr)',
                            gap: 12,
                            alignItems: 'center',
                            padding: '12px 14px',
                            borderRadius: 13,
                            background: 'var(--bg-card-elevated)',
                            border: '1px solid var(--border-subtle)',
                          }}
                        >
                          <div style={{ fontWeight: 600, fontSize: 14 }}>{pair.left}</div>
                          <select
                            value={(matchingAnswers[curQ.id] || {})[pIdx] || ''}
                            onChange={(e) =>
                              setMatchingAnswers((prev) => ({
                                ...prev,
                                [curQ.id]: { ...(prev[curQ.id] || {}), [pIdx]: e.target.value },
                              }))
                            }
                            style={{
                              width: '100%',
                              padding: '9px 12px',
                              borderRadius: 10,
                              border: '1px solid var(--border-subtle)',
                              background: 'var(--bg-input)',
                              fontSize: 13,
                            }}
                          >
                            <option value="">Pasirinkti...</option>
                            {curQ.shuffledRights.map((r, rIdx) => (
                              <option key={rIdx} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* CLOZE / DROPDOWN IN SENTENCE */}
                {curQ.kind === 'cloze' && (
                  <div>
                    <h2 style={{ fontSize: 17.5, fontWeight: 600, lineHeight: 1.5, marginBottom: 16 }}>{curQ.prompt}</h2>
                    <div
                      style={{
                        padding: 20,
                        borderRadius: 16,
                        background: 'var(--bg-card-elevated)',
                        border: '1px solid var(--border-subtle)',
                        fontSize: 15,
                        lineHeight: 2.2,
                      }}
                    >
                      {curQ.segments.map((seg, sIdx) => {
                        if (typeof seg === 'string') return <span key={sIdx}>{seg}</span>;
                        return (
                          <select
                            key={sIdx}
                            value={(clozeAnswers[curQ.id] || {})[seg.blankIndex] || ''}
                            onChange={(e) =>
                              setClozeAnswers((prev) => ({
                                ...prev,
                                [curQ.id]: { ...(prev[curQ.id] || {}), [seg.blankIndex]: e.target.value },
                              }))
                            }
                            style={{
                              margin: '0 4px',
                              padding: '4px 10px',
                              borderRadius: 9,
                              border: '1px solid var(--border-strong)',
                              background: 'var(--bg-card)',
                              fontWeight: 600,
                              fontSize: 14,
                            }}
                          >
                            <option value="">...</option>
                            {seg.options.map((o) => (
                              <option key={o} value={o}>
                                {o}
                              </option>
                            ))}
                          </select>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* PRACTICAL SHORT ANSWER */}
                {curQ.kind === 'practical' && (
                  <div>
                    <p style={{ fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.55 }}>{curQ.task.prompt}</p>
                    <div
                      className="mono"
                      style={{
                        margin: '16px 0',
                        padding: '18px 20px',
                        borderRadius: 14,
                        background: 'var(--bg-card-elevated)',
                        border: '1px solid var(--border-strong)',
                        fontSize: 24,
                        fontWeight: 600,
                        textAlign: 'center',
                        wordBreak: 'break-all',
                      }}
                    >
                      {curQ.task.inputValue}
                    </div>
                    <div className="calm-input-wrap" style={{ padding: '12px 16px' }}>
                      <input
                        type="text"
                        className="mono"
                        value={practicalAnswers[curQ.id] || ''}
                        onChange={(e) =>
                          setPracticalAnswers((prev) => ({ ...prev, [curQ.id]: e.target.value }))
                        }
                        placeholder={curQ.task.placeholder}
                        style={{ fontSize: 15 }}
                      />
                    </div>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>{curQ.task.hint}</p>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 26 }}>
                  <button
                    className="btn-secondary"
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  >
                    <ArrowLeft size={15} />
                    Atgal
                  </button>

                  {currentIdx < questions.length - 1 ? (
                    <button
                      className="btn-primary"
                      onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                    >
                      Kitas klausimas
                      <ArrowRight size={15} />
                    </button>
                  ) : (
                    <button className="btn-primary" onClick={finishExam}>
                      Pateikti egzaminą
                    </button>
                  )}
                </div>
              </section>

              {/* Moodle Navigator Sidebar */}
              <aside className="calm-card" style={{ padding: 18 }}>
                <div className="calm-kicker" style={{ marginBottom: 12 }}>
                  MOODLE NAVIGACIJA
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 7 }}>
                  {questions.map((q, idx) => {
                    const answered = isQuestionAnswered(q);
                    const active = idx === currentIdx;
                    return (
                      <button
                        key={q.id}
                        onClick={() => setCurrentIdx(idx)}
                        className="mono"
                        style={{
                          height: 34,
                          borderRadius: 9,
                          border: `1px solid ${active ? 'var(--sage)' : 'var(--border-subtle)'}`,
                          background: active
                            ? 'var(--sage)'
                            : answered
                              ? 'var(--sage-soft)'
                              : 'var(--bg-card-elevated)',
                          color: active ? 'var(--text-on-sage)' : 'var(--text-primary)',
                          fontWeight: 600,
                          fontSize: 12.5,
                          cursor: 'pointer',
                        }}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
                <button
                  className="btn-secondary"
                  style={{ width: '100%', marginTop: 16, fontSize: 13 }}
                  onClick={finishExam}
                >
                  Baigti ir įvertinti
                </button>
              </aside>
            </div>
          )}

          {examPhase === 'finished' && lastResult && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <section className="calm-card" style={{ padding: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 20 }}>
                <div>
                  <div className="calm-kicker">EGZAMINO REZULTATAS</div>
                  <h2 style={{ fontSize: 28, fontWeight: 600, marginTop: 6 }}>
                    Įvertinimas: <span style={{ color: 'var(--sage)' }}>{lastResult.score10} / 10</span> ({lastResult.percent}%)
                  </h2>
                  <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 6 }}>
                    Surinkta taškų: <strong>{lastResult.earnedPoints}/{lastResult.maxPoints}</strong> · Teorija:{' '}
                    <strong>{lastResult.theoryCorrect}/{lastResult.theoryTotal}</strong> · Praktika:{' '}
                    <strong>{lastResult.practicalCorrect}/{lastResult.practicalTotal}</strong>. Klaidos įrašytos į klaidų banką.
                  </p>
                </div>
                <button className="btn-primary" onClick={() => setExamPhase('setup')}>
                  <RotateCcw size={15} />
                  Naujas bandymas
                </button>
              </section>

              <section className="calm-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="calm-kicker">IŠSAMI KLAIDŲ ANALIZĖ</div>
                {questions.map((q, idx) => {
                  const res = evaluateQuestion(q);
                  return (
                    <div
                      key={q.id}
                      style={{
                        padding: 16,
                        borderRadius: 14,
                        background: 'var(--bg-card-elevated)',
                        border: `1px solid ${res.ok ? 'var(--status-success)' : 'var(--status-danger)'}`,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: 14 }}>
                        {res.ok ? (
                          <CheckCircle2 size={16} style={{ color: 'var(--status-success)', flexShrink: 0 }} />
                        ) : (
                          <XCircle size={16} style={{ color: 'var(--status-danger)', flexShrink: 0 }} />
                        )}
                        <span>
                          {idx + 1}. ({q.points} b.) {q.kind === 'practical' ? `${q.task.typeLabel}: ${q.task.inputValue}` : q.prompt}
                        </span>
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 8, lineHeight: 1.55, whiteSpace: 'pre-line' }}>
                        <div>
                          <strong style={{ color: 'var(--text-primary)' }}>Teisingas atsakymas:</strong> <MathText text={res.expectedText} />
                        </div>
                        <div style={{ marginTop: 4 }}><MathText text={res.explain} /></div>
                      </div>
                    </div>
                  );
                })}
              </section>
            </div>
          )}
        </>
      )}

      {/* TAB 2: OPEN MOODLE ESSAYS & ORAL INTERVIEW PREP */}
      {subMode === 'oral' && (
        <div className="exam-split-left">
          <aside className="calm-card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 560, overflowY: 'auto' }}>
            <div className="calm-kicker" style={{ padding: '6px 10px' }}>
              ATVIRI IR POKALBIO ({subject.oralQuestions.length})
            </div>
            {subject.oralQuestions.map((oq, idx) => {
              const done = oralPracticedIds.includes(oq.id);
              const active = idx === oralIdx;
              const isMoodleEssay = oq.question.startsWith('[Moodle');
              return (
                <button
                  key={oq.id}
                  onClick={() => selectOral(idx)}
                  style={{
                    textAlign: 'left',
                    padding: '9px 11px',
                    borderRadius: 11,
                    border: 'none',
                    background: active ? 'var(--sage)' : 'transparent',
                    color: active ? 'var(--text-on-sage)' : 'var(--text-primary)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    fontSize: 12.5,
                  }}
                >
                  <span>
                    {oq.topicNumber} tema · {isMoodleEssay ? 'Moodle esė' : 'Pokalbis'} #{idx + 1}
                  </span>
                  {done && <Check size={14} />}
                </button>
              );
            })}
          </aside>

          <section className="calm-card" style={{ padding: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
              <span className="status-pill review">
                {activeOral.question.startsWith('[Moodle')
                  ? `Realus Moodle atviras klausimas · ${activeOral.topicNumber} tema`
                  : `Žodinis patikslinimas · ${activeOral.topicNumber} tema`}
              </span>
              {oralPracticedIds.includes(activeOral.id) && (
                <span className="status-pill mastered">Pratreniruota</span>
              )}
            </div>

            <h2 style={{ fontSize: 19.5, fontWeight: 600, lineHeight: 1.45 }}>{activeOral.question}</h2>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 8 }}>
              Moodle sistemoje atviri klausimai sudaro didelę dalį egzamino (2–3 balai už klausimą). Surašyk esmę žemiau ir
              pasitikrink pagal raktinius punktus!
            </p>

            <textarea
              rows={5}
              value={oralDraft}
              onChange={(e) => setOralDraft(e.target.value)}
              placeholder="Parašyk savo atsakymą taip, kaip rašytum Moodle teksto laukelyje..."
              style={{
                width: '100%',
                marginTop: 14,
                padding: 14,
                borderRadius: 14,
                border: '1px solid var(--border-subtle)',
                background: 'var(--bg-input)',
                fontSize: 14,
                lineHeight: 1.55,
                resize: 'vertical',
              }}
            />

            <div style={{ marginTop: 16, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {!oralRevealed ? (
                <button className="btn-primary" onClick={() => setOralRevealed(true)}>
                  Pasitikrinti pagal raktinius punktus
                </button>
              ) : (
                <button
                  className="btn-primary"
                  onClick={() => {
                    onMarkOralPracticed(activeOral.id);
                    selectOral((oralIdx + 1) % subject.oralQuestions.length);
                  }}
                >
                  <Check size={15} />
                  Pažymėti kaip išmoktą ir eiti toliau
                </button>
              )}
            </div>

            {oralRevealed && (
              <div className="animate-in" style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <div className="calm-kicker" style={{ marginBottom: 10 }}>
                    PRIVALOMI RAKTINIAI PUNKTAI (PAŽYMĖK, KĄ PAMINĖJAI)
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {activeOral.mustMention.map((pt, i) => (
                      <label
                        key={i}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 10,
                          padding: '10px 14px',
                          borderRadius: 12,
                          background: checkedPoints[i] ? 'var(--sage-soft)' : 'var(--bg-card-elevated)',
                          border: '1px solid var(--border-subtle)',
                          cursor: 'pointer',
                          fontSize: 13.5,
                          lineHeight: 1.5,
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={!!checkedPoints[i]}
                          onChange={() => setCheckedPoints((prev) => ({ ...prev, [i]: !prev[i] }))}
                          style={{ marginTop: 3, accentColor: 'var(--sage)', width: 16, height: 16 }}
                        />
                        <span><MathText text={pt} /></span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="calm-banner">
                  <div className="calm-banner-icon">
                    <MessageSquare size={15} />
                  </div>
                  <div>
                    <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--sage)' }}>
                      2026 M. PATIKRINTAS PAVYZDINIS ATSAKYMAS
                    </div>
                    <p style={{ fontSize: 13.5, color: 'var(--text-primary)', marginTop: 5, lineHeight: 1.65 }}>
                      <MathText text={activeOral.modelAnswer} />
                    </p>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 3: PAST EXAM INTEL & MYTH-BUSTER TRAP RADAR */}
      {subMode === 'intel' && (
        <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <section className="calm-card" style={{ padding: 26 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
              <div>
                <div className="calm-kicker">EGZAMINO ANALIZĖ · {subject.code}</div>
                <h2 style={{ fontSize: 20, fontWeight: 600, marginTop: 6 }}>
                  {subject.examAnatomyTitle || `${subject.name} — egzamino struktūra`}
                </h2>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button className="btn-primary" onClick={() => { setSubMode('moodle'); startMoodleExam('past_real'); }}>
                  <Sparkles size={15} />
                  Spręsti bandomąjį testą
                </button>
                <button className="btn-secondary" onClick={onGoToPastPractice}>
                  Atidaryti praktiką
                </button>
              </div>
            </div>

            {subject.examAnatomyCards && (
              <div className="grid-3" style={{ marginTop: 18 }}>
                {subject.examAnatomyCards.map((card, cIdx) => (
                  <div
                    key={cIdx}
                    style={{
                      padding: 16,
                      borderRadius: 15,
                      background: 'var(--bg-card-elevated)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <span className={`status-pill ${card.badgeTone}`}>{card.badge}</span>
                    <div style={{ fontSize: 14, fontWeight: 600, marginTop: 10 }}><MathText text={card.title} /></div>
                    <p style={{ fontSize: 12.8, color: 'var(--text-secondary)', marginTop: 6, lineHeight: 1.55 }}>
                      <MathText text={card.desc} />
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {subject.trapAlerts && subject.trapAlerts.length > 0 && (
            <section>
              <div className="calm-kicker" style={{ marginBottom: 12, paddingLeft: 4 }}>
                SVARBU · DAŽNIAUSI EGZAMINO SPĄSTAI IR KLAIDOS ({subject.trapAlerts.length})
              </div>
              <div className="grid-2">
                {subject.trapAlerts.map((trap) => (
                  <div
                    key={trap.id}
                    className="calm-card"
                    style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 12 }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <span className="status-pill danger">
                        <AlertTriangle size={12} />
                        Spąstai · {trap.topicNumber} tema
                      </span>
                    </div>

                    <h3 style={{ fontSize: 16, fontWeight: 600, lineHeight: 1.4 }}><MathText text={trap.title} /></h3>

                    <div
                      style={{
                        padding: '10px 13px',
                        borderRadius: 12,
                        background: 'var(--status-danger-bg)',
                        fontSize: 13,
                        lineHeight: 1.55,
                      }}
                    >
                      <strong style={{ color: 'var(--status-danger)' }}>Klaida / spąstai:</strong> <MathText text={trap.oldMistake} />
                    </div>

                    <div
                      style={{
                        padding: '10px 13px',
                        borderRadius: 12,
                        background: 'var(--status-success-bg)',
                        fontSize: 13,
                        lineHeight: 1.55,
                      }}
                    >
                      <strong style={{ color: 'var(--status-success)' }}>Teisingai:</strong> <MathText text={trap.verified2026} />
                    </div>

                    <p style={{ fontSize: 12.5, color: 'var(--text-muted)', lineHeight: 1.5 }}><MathText text={trap.whyItMatters} /></p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
