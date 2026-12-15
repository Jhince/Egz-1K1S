import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  Flame,
  GitBranch,
  HelpCircle,
  History,
  Printer,
  RefreshCw,
  Shuffle,
  XCircle,
  Zap,
} from 'lucide-react';
import type { MistakeItem, PracticalStats, PracticalTaskType } from '../types/study';
import {
  ALL_PRACTICAL_TYPES,
  generatePracticalTask,
  type GeneratedPracticalTask,
  PRACTICAL_TYPE_META,
} from '../engine/practicalGenerator';
import { PAST_EXAM_PRACTICAL_CASES } from '../data/pastExamArchive';
import { MathText } from './MathText';

interface PracticeScreenProps {
  subjectId: string;
  stats: Record<PracticalTaskType, PracticalStats>;
  initialSprintQuick?: boolean;
  sprintNonce?: number;
  onOpenPrintTools?: () => void;
  onRecordAttempt: (
    type: PracticalTaskType,
    isCorrect: boolean,
    mistakePayload?: Omit<MistakeItem, 'id' | 'consecutiveCorrect' | 'addedAt'>
  ) => void;
}

type PracticeMode =
  | 'mixed'
  | 'sprint_quick'
  | 'weakest'
  | 'past_exams'
  | 'automata'
  | 'addressing'
  | PracticalTaskType;

const QUICK_IT_TYPES: PracticalTaskType[] = ['packed_dec', 'float_dec', 'float_hex', 'pos_byte', 'neg_byte'];

function genItAutomataTask(): GeneratedPracticalTask & { sourceLabel?: string; note2026?: string } {
  const isMealy = Math.random() < 0.55;
  const seqLen = 3;
  const seq: (0 | 1)[] = Array.from({ length: seqLen }, () => (Math.random() < 0.5 ? 0 : 1));
  const seqLabel = seq.map((x) => (x === 0 ? 'x₁' : 'x₂')).join(' → ');

  if (isMealy) {
    // 3-state Mealy machine: transitions[state][input] = [nextState, output]
    const transitions: Record<string, [string, string][]> = {
      'a₁': [
        ['a₂', 'y₁'],
        ['a₃', 'y₂'],
      ],
      'a₂': [
        ['a₁', 'y₂'],
        ['a₂', 'y₁'],
      ],
      'a₃': [
        ['a₂', 'y₁'],
        ['a₁', 'y₂'],
      ],
    };
    let cur = 'a₁';
    const outs: string[] = [];
    const traceSteps: { title: string; detail: string; highlight?: string }[] = [];
    seq.forEach((inp, idx) => {
      const [nxt, out] = transitions[cur][inp];
      outs.push(out);
      traceSteps.push({
        title: `${idx + 1}. Taktas: esame būsenoje ${cur}, paduodama ${inp === 0 ? 'x₁' : 'x₂'}`,
        detail: `Mili (Mealy) automate išvestis priklauso nuo (būsenos, įvesties): (${cur}, ${inp === 0 ? 'x₁' : 'x₂'}) → pereiname į ${nxt}, išvedame ${out}.`,
        highlight: `${cur} --(${inp === 0 ? 'x₁' : 'x₂'}/${out})--> ${nxt}`,
      });
      cur = nxt;
    });
    const canonical = `${cur}, ${outs.join(' ')}`;
    return {
      id: `it-mealy-${Date.now()}`,
      type: 'packed_dec',
      typeLabel: 'Mili (Mealy) automatas',
      sourceLabel: '7 tema · Automato sekimas',
      prompt: `Duotas Mili (Mealy) automatas (pradinė būsena a₁). Perėjimų lentelė: a₁:(x₁→a₂/y₁, x₂→a₃/y₂); a₂:(x₁→a₁/y₂, x₂→a₂/y₁); a₃:(x₁→a₂/y₁, x₂→a₁/y₂). Kokia bus galutinė būsena ir išvesties seka (pvz.: a2, y1 y2 y1)?`,
      inputValue: `Pradžia: a₁  |  Įvestis: ${seqLabel}`,
      placeholder: 'Pvz.: a2, y1 y2 y1',
      hint: 'Mili automate išvestis y generuojama perėjimo metu ir priklauso tiek nuo dabartinės būsenos, tiek nuo įvesties x.',
      canonicalAnswer: canonical,
      steps: traceSteps,
      checkAnswer: (u) => {
        const clean = u.toLowerCase().replace(/₁/g, '1').replace(/₂/g, '2').replace(/₃/g, '3').replace(/[^a-z0-9]/g, '');
        const exp = canonical.toLowerCase().replace(/₁/g, '1').replace(/₂/g, '2').replace(/₃/g, '3').replace(/[^a-z0-9]/g, '');
        return clean === exp;
      },
    };
  }

  // Moore machine: output depends ONLY on state!
  const mooreNext: Record<string, [string, string]> = {
    'a₁': ['a₂', 'a₃'],
    'a₂': ['a₃', 'a₁'],
    'a₃': ['a₁', 'a₂'],
  };
  const mooreOut: Record<string, string> = { 'a₁': 'y₁', 'a₂': 'y₂', 'a₃': 'y₁' };
  let cur = 'a₁';
  const traceSteps: { title: string; detail: string; highlight?: string }[] = [];
  seq.forEach((inp, idx) => {
    const nxt = mooreNext[cur][inp];
    traceSteps.push({
      title: `${idx + 1}. Taktas: būsena ${cur}, įvestis ${inp === 0 ? 'x₁' : 'x₂'}`,
      detail: `Pereina į ${nxt}. Muro automate išvestis priklauso TIK nuo būsenos: λ(${nxt}) = ${mooreOut[nxt]}.`,
      highlight: `${cur} --(${inp === 0 ? 'x₁' : 'x₂'})--> ${nxt} (išvestis ${mooreOut[nxt]})`,
    });
    cur = nxt;
  });
  const canonical = `${cur}, ${mooreOut[cur]}`;
  return {
    id: `it-moore-${Date.now()}`,
    type: 'packed_dec',
    typeLabel: 'Muro (Moore) automatas',
    sourceLabel: '7 tema · Automato sekimas',
    prompt: `Duotas Muro (Moore) automatas (pradinė būsena a₁). Perėjimai: a₁:(x₁→a₂, x₂→a₃); a₂:(x₁→a₃, x₂→a₁); a₃:(x₁→a₁, x₂→a₂). Būsenų išvestys: a₁→y₁, a₂→y₂, a₃→y₁. Raskite galutinę būseną ir jos išvestį (pvz.: a3, y1).`,
    inputValue: `Pradžia: a₁  |  Įvestis: ${seqLabel}`,
    placeholder: 'Pvz.: a3, y1',
    hint: 'Muro automate išvestis priklauso TIK nuo būsenos (ne nuo įvesties x). Atsekite perėjimus ir pažiūrėkite galutinės būsenos išvestį.',
    canonicalAnswer: canonical,
    steps: traceSteps,
    checkAnswer: (u) => {
      const clean = u.toLowerCase().replace(/₁/g, '1').replace(/₂/g, '2').replace(/₃/g, '3').replace(/[^a-z0-9]/g, '');
      const exp = canonical.toLowerCase().replace(/₁/g, '1').replace(/₂/g, '2').replace(/₃/g, '3').replace(/[^a-z0-9]/g, '');
      return clean === exp;
    },
  };
}

function genItAddressingTask(): GeneratedPracticalTask & { sourceLabel?: string; note2026?: string } {
  const isSixByte = Math.random() < 0.5;
  if (isSixByte) {
    const m = Math.floor(Math.random() * 8) + 1; // 1..8
    const a = (Math.floor(Math.random() * 40) + 5) * 10; // 50..440
    const exec = 65536 * m + a;
    return {
      id: `it-addr6b-${Date.now()}`,
      type: 'pos_word',
      typeLabel: '6 B komandos vykdomasis adresas',
      sourceLabel: '11 tema · 6 baitų ląstelė',
      prompt: 'Apskaičiuokite vykdomąjį (tikrąjį) operacijos adresą 6 baitų fiksuoto ilgio komandoje (dešimtainiu skaičiumi).',
      inputValue: `Bloko nr. m = ${m},  adresas bloke a = ${a}`,
      placeholder: 'Pvz.: 131192',
      hint: '6 baitų komandoje vieno bloko dydis yra 2¹⁶ = 65536. Formulė: A_vykdomasis = 65536 × m + a.',
      canonicalAnswer: String(exec),
      steps: [
        {
          title: '1. Taikome 6 baitų komandos adreso formulę',
          detail: 'Indeksinio baito I bitai 3–7 nurodo 1 iš 32 blokų (m), o kiekviename bloke yra 2¹⁶ = 65536 ląstelės.',
          highlight: `A = 65536 × ${m} + ${a}`,
        },
        {
          title: '2. Suskaičiuojame galutinį adresą',
          detail: `65536 × ${m} = ${65536 * m}. Pridedame poslinkį bloke a = ${a}.`,
          highlight: `A = ${exec}`,
        },
      ],
      checkAnswer: (u) => u.replace(/\s+/g, '') === String(exec),
    };
  }

  // RX format effective address in HEX: D2 + (B2) + (X2)
  const d = [0x10, 0x24, 0x3a, 0x40, 0x80, 0xff][Math.floor(Math.random() * 6)];
  const b = [0x100, 0x200, 0x1a0, 0x300, 0x1000][Math.floor(Math.random() * 5)];
  const x = [0x08, 0x10, 0x1a, 0x20, 0x0c][Math.floor(Math.random() * 5)];
  const sum = d + b + x;
  const hexAns = sum.toString(16).toUpperCase();
  return {
    id: `it-rx-${Date.now()}`,
    type: 'packed_hex',
    typeLabel: 'RX tikrasis adresas (16-tainis)',
    sourceLabel: '9 tema · Kintamo ilgio komandos',
    prompt: 'Apskaičiuokite RX formato komandos tikrąjį antrojo operando adresą A₂ = D₂ + (B₂) + (X₂) šešioliktainiu (HEX) skaičiumi.',
    inputValue: `D₂ = ${d.toString(16).toUpperCase()}₁₆,  (B₂) = ${b.toString(16).toUpperCase()}₁₆,  (X₂) = ${x.toString(16).toUpperCase()}₁₆`,
    placeholder: 'Pvz.: 244 (be 16 indekso)',
    hint: 'RX formate tikrasis adresas yra poslinkio D₂, bazinio registro (B₂) ir indeksinio registro (X₂) suma šešioliktainėje sistemoje.',
    canonicalAnswer: hexAns,
    steps: [
      {
        title: '1. RX formato adreso skaičiavimo formulė',
        detail: 'RX komanda turi 4 baitus ir naudoja abu registrus (bazinį B₂ ir indeksinį X₂) kartu su 12 bitų poslinkiu D₂.',
        highlight: `A₂ = ${d.toString(16).toUpperCase()}₁₆ + ${b.toString(16).toUpperCase()}₁₆ + ${x.toString(16).toUpperCase()}₁₆`,
      },
      {
        title: '2. Sudedame 16-tainius skaičius',
        detail: `Dešimtainėje: ${d} + ${b} + ${x} = ${sum}₁₀ = ${hexAns}₁₆.`,
        highlight: `A₂ = ${hexAns}₁₆`,
      },
    ],
    checkAnswer: (u) => u.trim().toUpperCase().replace(/^0X/, '').replace(/₁₆|16$/, '') === hexAns,
  };
}

function makeTaskFromPastCase(idx: number): GeneratedPracticalTask & { sourceLabel?: string; note2026?: string } {
  const c = PAST_EXAM_PRACTICAL_CASES[idx % PAST_EXAM_PRACTICAL_CASES.length];
  return {
    id: `${c.id}-${Date.now()}`,
    type: c.type,
    typeLabel: PRACTICAL_TYPE_META[c.type].shortTitle,
    prompt: c.prompt,
    inputValue: c.inputValue,
    placeholder: c.type === 'packed_hex' ? 'Pvz.: 01111010 14DDE73AA58B' : 'Įveskite atsakymą...',
    hint: PRACTICAL_TYPE_META[c.type].ruleSummary,
    canonicalAnswer: c.canonical2026,
    secondaryDisplay: c.note2026,
    steps: c.steps,
    checkAnswer: c.checkAnswer,
    sourceLabel: c.sourceLabel,
    note2026: c.note2026,
  };
}

export const PracticeScreen: React.FC<PracticeScreenProps> = ({
  subjectId,
  stats,
  initialSprintQuick = false,
  sprintNonce = 0,
  onOpenPrintTools,
  onRecordAttempt,
}) => {
  const [mode, setMode] = useState<PracticeMode>(initialSprintQuick ? 'sprint_quick' : 'mixed');
  const [pastCursor, setPastCursor] = useState(0);
  const [task, setTask] = useState<GeneratedPracticalTask & { sourceLabel?: string; note2026?: string }>(() =>
    generatePracticalTask('packed_dec')
  );
  const [userInput, setUserInput] = useState('');
  const [result, setResult] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [showCheatSheet, setShowCheatSheet] = useState(false);
  const [sessionStreak, setSessionStreak] = useState(0);

  useEffect(() => {
    if (initialSprintQuick) {
      setMode('sprint_quick');
      setTask(generatePracticalTask(QUICK_IT_TYPES[Math.floor(Math.random() * QUICK_IT_TYPES.length)]));
      setUserInput('');
      setResult('idle');
      setShowHint(false);
    }
  }, [initialSprintQuick, sprintNonce]);

  const pickNextType = (nextMode: Exclude<PracticeMode, 'past_exams' | 'automata' | 'addressing'>): PracticalTaskType => {
    if (nextMode === 'sprint_quick') {
      return QUICK_IT_TYPES[Math.floor(Math.random() * QUICK_IT_TYPES.length)];
    }
    if (nextMode === 'mixed') {
      return ALL_PRACTICAL_TYPES[Math.floor(Math.random() * ALL_PRACTICAL_TYPES.length)];
    }
    if (nextMode === 'weakest') {
      let weakest = ALL_PRACTICAL_TYPES[0];
      let lowest = Infinity;
      for (const t of ALL_PRACTICAL_TYPES) {
        const s = stats[t];
        const score = s.attempts === 0 ? -1 : s.correct / s.attempts;
        if (score < lowest) {
          lowest = score;
          weakest = t;
        }
      }
      return weakest;
    }
    return nextMode;
  };

  const loadNewTask = (nextMode: PracticeMode = mode, nextPastIdx?: number) => {
    if (nextMode === 'past_exams') {
      const idx = nextPastIdx !== undefined ? nextPastIdx : (pastCursor + 1) % PAST_EXAM_PRACTICAL_CASES.length;
      setPastCursor(idx);
      setTask(makeTaskFromPastCase(idx));
    } else if (nextMode === 'automata') {
      setTask(genItAutomataTask());
    } else if (nextMode === 'addressing') {
      setTask(genItAddressingTask());
    } else {
      const nextType = pickNextType(nextMode);
      setTask(generatePracticalTask(nextType));
    }
    setUserInput('');
    setResult('idle');
    setShowHint(false);
  };

  // Enter -> Next task shortcut when already checked!
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && result !== 'idle') {
        if (e.target instanceof HTMLTextAreaElement) return;
        e.preventDefault();
        loadNewTask();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleModeChange = (nextMode: PracticeMode) => {
    setMode(nextMode);
    if (nextMode === 'past_exams') {
      loadNewTask('past_exams', 0);
    } else {
      loadNewTask(nextMode);
    }
  };

  const handleCheck = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!userInput.trim() || result !== 'idle') return;
    const ok = task.checkAnswer(userInput);
    setResult(ok ? 'correct' : 'wrong');
    setSessionStreak((prev) => (ok ? prev + 1 : 0));

    onRecordAttempt(
      task.type,
      ok,
      ok
        ? undefined
        : {
            subjectId,
            kind: 'practical',
            topicNumber: 10,
            practicalType: task.type,
            prompt: `${task.typeLabel}: ${task.inputValue}`,
            expectedAnswer: task.canonicalAnswer,
            explanation: task.steps.map((s) => `${s.title} — ${s.detail}`).join(' '),
          }
    );
  };

  const totalAccuracy = useMemo(() => {
    let attempts = 0;
    let correct = 0;
    for (const t of ALL_PRACTICAL_TYPES) {
      attempts += stats[t].attempts;
      correct += stats[t].correct;
    }
    return { attempts, correct, pct: attempts > 0 ? Math.round((correct / attempts) * 100) : 0 };
  }, [stats]);

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <div className="calm-kicker">PRAKTINIŲ UŽDUOČIŲ TRENIRUOKLIS · 13 PASKAITA + BUVĘ EGZAMINAI</div>
          <h1 style={{ fontSize: 25, fontWeight: 600, marginTop: 6 }}>Skaičių vaizdavimas atmintyje</h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span className="status-pill mastered">
            <Flame size={13} />
            Serija: {sessionStreak}
          </span>
          <span className="status-pill unseen">
            Tikslumas: {totalAccuracy.pct}% ({totalAccuracy.correct}/{totalAccuracy.attempts})
          </span>
          <button className="btn-secondary" onClick={() => setShowCheatSheet((v) => !v)}>
            <BookOpen size={15} />
            {showCheatSheet ? 'Slėpti atmintinę' : 'Atmintinė (taisyklės)'}
          </button>
        </div>
      </div>

      {/* Collapsible Cheat Sheet */}
      {showCheatSheet && (
        <section className="calm-card animate-in" style={{ padding: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
            <div className="calm-kicker">
              GREITA ATMINTINĖ · SKAIČIŲ VAIZDAVIMO TAISYKLĖS
            </div>
            {onOpenPrintTools && (
              <button className="btn-secondary" onClick={onOpenPrintTools} style={{ padding: '6px 12px', fontSize: 12 }}>
                <Printer size={13} />
                Spausdinti formulių lapą (PDF)
              </button>
            )}
          </div>
          <div className="grid-2" style={{ gap: 14 }}>
            <div className="formula-box">
              <strong>1. Dešimtainis supakuotas:</strong>
              {'\n'}Skaitmuo 0–9 → tas pats (4 bitai)
              {'\n'}„.“ → D (1101) | „+“ → E (1110) | „-“ → F (1111)
              {'\n'}Pvz.: -315.637+91.3813 → F315D637E91D3813
            </div>
            <div className="formula-box">
              <strong>2. Šešioliktainis supakuotas (2026 m. reikalavimas!):</strong>
              {'\n'}Struktūros baitas BŪTINAI 2-tainis: [xxxx yyy ±]
              {'\n'}x = sveikosios ilgis (4 b), y = trupm. ilgis (3 b), +→0, -→1
              {'\n'}Pvz.: +14DDE73.AA58B → 01111010 14DDE73AA58B
            </div>
            <div className="formula-box">
              <strong>3–4. Normalizuotas slankusis taškas:</strong>
              {'\n'}x = ±m · a^p  (a = 10 arba 16)
              {'\n'}PRIVALOMA: 0 &lt; m &lt; 1 ir 1-as skaitmuo po kablelio ≠ 0!
              {'\n'}Pvz.: -A3000 → -0,A3·16^5  |  -0,00000000000954 → -0,954·10^-11
            </div>
            <div className="formula-box">
              <strong>5–8. Fiksuotas kablelis (Baitas 8b / Žodis 16b):</strong>
              {'\n'}Teigiami: tiesioginis kodas (ženklo bitas = 0)
              {'\n'}Neigiami: papildomas kodas = ¬(|s|) + 1 (ženklo bitas = 1)
              {'\n'}Rėžiai: baitas [-128; 127], žodis [-32768; 32767]
            </div>
          </div>
        </section>
      )}

      {/* Mode Selector Grid */}
      <section className="calm-card" style={{ padding: 18 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button
            onClick={() => handleModeChange('sprint_quick')}
            className={mode === 'sprint_quick' ? 'btn-primary' : 'btn-secondary'}
            style={{ padding: '7px 14px', fontSize: 12.5 }}
          >
            <Zap size={14} />
            Sprintui (greiti)
          </button>
          <button
            onClick={() => handleModeChange('mixed')}
            className={mode === 'mixed' ? 'btn-primary' : 'btn-secondary'}
            style={{ padding: '7px 14px', fontSize: 12.5 }}
          >
            <Shuffle size={14} />
            Mišrus (visi 8)
          </button>
          <button
            onClick={() => handleModeChange('past_exams')}
            className={mode === 'past_exams' ? 'btn-primary' : 'btn-secondary'}
            style={{ padding: '7px 14px', fontSize: 12.5 }}
          >
            <History size={14} />
            Tikri buvusių egzaminų ({PAST_EXAM_PRACTICAL_CASES.length})
          </button>
          <button
            onClick={() => handleModeChange('automata')}
            className={mode === 'automata' ? 'btn-primary' : 'btn-secondary'}
            style={{ padding: '7px 14px', fontSize: 12.5 }}
          >
            <GitBranch size={14} />
            Mili/Muro sekimas
          </button>
          <button
            onClick={() => handleModeChange('addressing')}
            className={mode === 'addressing' ? 'btn-primary' : 'btn-secondary'}
            style={{ padding: '7px 14px', fontSize: 12.5 }}
          >
            <Cpu size={14} />
            Adresų skaičiavimas (RX/6B)
          </button>
          <button
            onClick={() => handleModeChange('weakest')}
            className={mode === 'weakest' ? 'btn-primary' : 'btn-secondary'}
            style={{ padding: '7px 14px', fontSize: 12.5 }}
          >
            Silpniausias tipas
          </button>

          <div style={{ width: 1, background: 'var(--border-subtle)', margin: '0 4px' }} />

          {ALL_PRACTICAL_TYPES.map((t) => {
            const meta = PRACTICAL_TYPE_META[t];
            const st = stats[t];
            const acc = st.attempts > 0 ? Math.round((st.correct / st.attempts) * 100) : null;
            return (
              <button
                key={t}
                onClick={() => handleModeChange(t)}
                className={mode === t ? 'btn-primary' : 'btn-secondary'}
                style={{ padding: '7px 13px', fontSize: 12.5 }}
              >
                <span>
                  {meta.number}. {meta.shortTitle}
                </span>
                {acc !== null && (
                  <span style={{ opacity: 0.75, fontSize: 11, marginLeft: 3 }}>({acc}%)</span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Active Problem Card */}
      <section className="calm-card" style={{ padding: '28px 30px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="status-pill review">
              Tipas #{PRACTICAL_TYPE_META[task.type].number} · {task.typeLabel}
            </span>
            {task.sourceLabel && (
              <span className="status-pill mastered">
                {mode === 'past_exams'
                  ? `${task.sourceLabel} (${pastCursor + 1}/${PAST_EXAM_PRACTICAL_CASES.length})`
                  : task.sourceLabel}
              </span>
            )}
          </div>
          <button className="btn-ghost" onClick={() => loadNewTask()}>
            <RefreshCw size={14} />
            {mode === 'past_exams' ? 'Kitas realus pavyzdys' : 'Sugeneruoti naują skaičių'}
          </button>
        </div>

        <p style={{ fontSize: 15, color: 'var(--text-secondary)', marginTop: 16, lineHeight: 1.55 }}>
          {task.prompt}
        </p>

        {/* Given Input Number Display */}
        <div
          className="mono"
          style={{
            marginTop: 16,
            padding: '20px 24px',
            borderRadius: 16,
            background: 'var(--bg-card-elevated)',
            border: '1px solid var(--border-strong)',
            fontSize: 26,
            fontWeight: 600,
            letterSpacing: '0.03em',
            textAlign: 'center',
            color: 'var(--text-primary)',
            wordBreak: 'break-all',
          }}
        >
          {task.inputValue}
        </div>

        {/* Input Form */}
        <form onSubmit={handleCheck} style={{ marginTop: 20, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <div className="calm-input-wrap" style={{ flex: 1, minWidth: 260, padding: '12px 18px' }}>
            <input
              type="text"
              className="mono"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder={task.placeholder}
              disabled={result !== 'idle'}
              autoFocus
              style={{ fontSize: 15 }}
            />
          </div>

          {result === 'idle' ? (
            <>
              <button type="submit" className="btn-primary" disabled={!userInput.trim()}>
                Tikrinti atsakymą
              </button>
              <button type="button" className="btn-secondary" onClick={() => setShowHint((h) => !h)}>
                <HelpCircle size={15} />
                Užuomina
              </button>
            </>
          ) : (
            <button type="button" className="btn-primary" onClick={() => loadNewTask()}>
              Kita užduotis (Enter)
              <ArrowRight size={15} />
            </button>
          )}
        </form>

        {/* Hint Box */}
        {showHint && result === 'idle' && (
          <div className="calm-banner animate-in" style={{ marginTop: 16 }}>
            <div className="calm-banner-icon">
              <HelpCircle size={16} />
            </div>
            <div style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.55 }}>{task.hint}</div>
          </div>
        )}

        {/* Result & Worked Step-by-Step Solution */}
        {result !== 'idle' && (
          <div className="animate-in" style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '16px 20px',
                borderRadius: 16,
                background: result === 'correct' ? 'var(--status-success-bg)' : 'var(--status-danger-bg)',
                border: `1px solid ${result === 'correct' ? 'var(--status-success)' : 'var(--status-danger)'}`,
              }}
            >
              {result === 'correct' ? (
                <CheckCircle2 size={24} style={{ color: 'var(--status-success)', flexShrink: 0 }} />
              ) : (
                <XCircle size={24} style={{ color: 'var(--status-danger)', flexShrink: 0 }} />
              )}
              <div>
                <div style={{ fontSize: 15, fontWeight: 600 }}>
                  {result === 'correct'
                    ? 'Puiku! Atsakymas visiškai teisingas (+15 XP).'
                    : 'Suklydai — užduotis pridėta į klaidų banką. Peržiūrėk žingsnius žemiau:'}
                </div>
                <div className="mono" style={{ fontSize: 14.5, marginTop: 4, fontWeight: 600 }}>
                  Teisingas atsakymas: <MathText text={task.canonicalAnswer} />
                </div>
                {task.secondaryDisplay && (
                  <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 4, lineHeight: 1.5 }}>
                    {task.secondaryDisplay}
                  </div>
                )}
              </div>
            </div>

            {task.bitVisual && (
              <div
                style={{
                  padding: 18,
                  borderRadius: 16,
                  background: 'var(--bg-card-elevated)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div className="calm-kicker" style={{ marginBottom: 10 }}>
                  {task.bitVisual.label}
                </div>
                <div className="bit-grid">
                  {task.bitVisual.bits.map((b, i) => (
                    <div key={i} className={`bit-cell ${b.role || ''}`}>
                      <span className="bit-index">{b.index}</span>
                      <span className="bit-val">{b.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="calm-kicker">SPRENDIMAS ŽINGSNIS PO ŽINGSNIO</div>
              {task.steps.map((st, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '13px 16px',
                    borderRadius: 14,
                    background: 'var(--bg-card-elevated)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ fontSize: 13.5, fontWeight: 600 }}><MathText text={st.title} /></div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 3, lineHeight: 1.55 }}>
                    <MathText text={st.detail} />
                  </div>
                  {st.highlight && (
                    <div className="formula-box" style={{ marginTop: 8, padding: '8px 12px', fontSize: 13 }}>
                      <MathText text={st.highlight} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Per-Type Mastery Breakdown */}
      <section className="calm-card" style={{ padding: 22 }}>
        <div className="calm-kicker" style={{ marginBottom: 14 }}>
          TAVO PROGRESAS PAGAL VISUS 8 EGZAMINO TIPUS
        </div>
        <div className="grid-4" style={{ gap: 12 }}>
          {ALL_PRACTICAL_TYPES.map((t) => {
            const meta = PRACTICAL_TYPE_META[t];
            const st = stats[t];
            const pct = st.attempts > 0 ? Math.round((st.correct / st.attempts) * 100) : 0;
            return (
              <div
                key={t}
                onClick={() => handleModeChange(t)}
                style={{
                  padding: 14,
                  borderRadius: 14,
                  background: 'var(--bg-card-elevated)',
                  border: `1px solid ${mode === t ? 'var(--sage)' : 'var(--border-subtle)'}`,
                  cursor: 'pointer',
                }}
              >
                <div style={{ fontSize: 12.5, fontWeight: 600 }}>
                  {meta.number}. {meta.shortTitle}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 4 }}>
                  {st.correct}/{st.attempts} teisingai · Geriausia serija: {st.bestStreak}
                </div>
                <div className="calm-progress-row" style={{ marginTop: 10 }}>
                  <div className="calm-progress-track" style={{ height: 7 }}>
                    <div className="calm-progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="calm-progress-label" style={{ fontSize: 11.5, minWidth: 32 }}>
                    {pct}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
