import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Bug,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Eye,
  EyeOff,
  FileWarning,
  Flame,
  HelpCircle,
  Play,
  RotateCcw,
  XCircle,
  Zap,
} from 'lucide-react';
import type { SubjectInfo } from '../types/study';
import { CPP_BUG_HUNT_ITEMS, CPP_CODING_TASKS } from '../data/cppCodingTasks';

interface CppCodingPracticeScreenProps {
  subject: SubjectInfo;
  initialTab?: 'coding' | 'bughunt';
  sprintNonce?: number;
  onMarkSolved: (subjectId: string, isCorrect: boolean) => void;
}

export const CppCodingPracticeScreen: React.FC<CppCodingPracticeScreenProps> = ({
  subject,
  initialTab = 'coding',
  sprintNonce = 0,
  onMarkSolved,
}) => {
  const [studioTab, setStudioTab] = useState<'coding' | 'bughunt'>(initialTab);
  const [selectedId, setSelectedId] = useState(CPP_CODING_TASKS[0].id);
  const [codeByTask, setCodeByTask] = useState<Record<string, string>>({});
  const [solvedIds, setSolvedIds] = useState<Record<string, boolean>>({});
  const [showHintIdx, setShowHintIdx] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [showCheatSheet, setShowCheatSheet] = useState(false);
  const [checkResults, setCheckResults] = useState<{ label: string; ok: boolean; failTip: string }[] | null>(null);
  const [copied, setCopied] = useState(false);

  // Fast Bug Hunt State (for 10-min Sprint!)
  const [bugIdx, setBugIdx] = useState(0);
  const [bugPicked, setBugPicked] = useState<number | null>(null);
  const [bugStreak, setBugStreak] = useState(0);

  useEffect(() => {
    setStudioTab(initialTab);
  }, [initialTab, sprintNonce]);

  const activeBug = CPP_BUG_HUNT_ITEMS[bugIdx % CPP_BUG_HUNT_ITEMS.length];

  const handleNextBug = () => {
    setBugIdx((i) => (i + 1) % CPP_BUG_HUNT_ITEMS.length);
    setBugPicked(null);
  };

  useEffect(() => {
    if (studioTab !== 'bughunt' || bugPicked === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleNextBug();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handlePickBugOption = (idx: number) => {
    if (bugPicked !== null) return;
    setBugPicked(idx);
    const ok = idx === activeBug.correctIndex;
    setBugStreak((s) => (ok ? s + 1 : 0));
    onMarkSolved(subject.id, ok);
  };

  const task = CPP_CODING_TASKS.find((t) => t.id === selectedId) || CPP_CODING_TASKS[0];
  const code = codeByTask[task.id] ?? task.starterCode;

  const selectTask = (id: string) => {
    setSelectedId(id);
    setShowHintIdx(0);
    setShowSolution(false);
    setCheckResults(null);
    setCopied(false);
  };

  const handleRunStaticChecks = () => {
    // Strip // single-line and /* */ block comments so hints inside comments don't falsely pass checks
    const strippedCode = code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    const res = task.checkRules.map((rule) => ({
      label: rule.label,
      ok: rule.test(strippedCode),
      failTip: rule.failTip,
    }));
    setCheckResults(res);
    const allPass = res.every((r) => r.ok);
    if (allPass && !solvedIds[task.id]) {
      setSolvedIds((prev) => ({ ...prev, [task.id]: true }));
      onMarkSolved(subject.id, true);
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleToggleSolved = () => {
    const next = !solvedIds[task.id];
    setSolvedIds((prev) => ({ ...prev, [task.id]: next }));
    if (next) onMarkSolved(subject.id, true);
  };

  const solvedCount = Object.values(solvedIds).filter(Boolean).length;
  const isFileIO = task.inputChannel.includes('FAILAS') || task.outputChannel.includes('FAILAS');

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <div className="calm-kicker">C++ KODAVIMO STUDIJA · PRAKTINIAI UŽDAVINIAI ({CPP_CODING_TASKS.length})</div>
          <h1 style={{ fontSize: 25, fontWeight: 600, marginTop: 6 }}>Procedūrinis programavimas — tik kodavimas</h1>
          <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 4 }}>
            Rašyk C++ kodą tipinių egzamino ir pratybų uždavinių sąlygoms, tikrink spąstus ir lygink su pavyzdiniu sprendimu.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <div className="segmented-tabs">
            <button
              className={`segmented-tab ${studioTab === 'coding' ? 'active' : ''}`}
              onClick={() => setStudioTab('coding')}
              style={{ padding: '7px 13px', fontSize: 12.5 }}
            >
              <Code2 size={14} />
              C++ kodavimas ({CPP_CODING_TASKS.length})
            </button>
            <button
              className={`segmented-tab ${studioTab === 'bughunt' ? 'active' : ''}`}
              onClick={() => setStudioTab('bughunt')}
              style={{ padding: '7px 13px', fontSize: 12.5 }}
            >
              <Zap size={14} />
              Rask klaidą (Sprintui · {CPP_BUG_HUNT_ITEMS.length})
            </button>
          </div>
          {subject.cheatSheetBlocks && (
            <button className="btn-secondary" onClick={() => setShowCheatSheet((v) => !v)}>
              <BookOpen size={15} />
              {showCheatSheet ? 'Slėpti C++ šablonus' : 'C++ / STL šablonai'}
            </button>
          )}
        </div>
      </div>

      {/* Collapsible C++ / STL Templates */}
      {showCheatSheet && subject.cheatSheetBlocks && (
        <section className="calm-card animate-in" style={{ padding: 22 }}>
          <div className="calm-kicker" style={{ marginBottom: 12 }}>
            {subject.cheatSheetTitle}
          </div>
          <div className="grid-2" style={{ gap: 14 }}>
            {subject.cheatSheetBlocks.map((blk, i) => (
              <div key={i} className="formula-box" style={{ whiteSpace: 'pre-wrap', fontSize: 12.8 }}>
                <strong>{blk.title}</strong>
                {'\n'}
                {blk.content}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB B: Fast Bug Hunt Mode ("Rask klaidą C++ kode") */}
      {studioTab === 'bughunt' && (
        <section className="calm-card animate-in" style={{ padding: '26px 28px', maxWidth: 880 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className="status-pill review">
                <Bug size={12} />
                Bug Hunt {(bugIdx % CPP_BUG_HUNT_ITEMS.length) + 1} / {CPP_BUG_HUNT_ITEMS.length}
              </span>
              <span className="status-pill unseen">{activeBug.tag}</span>
              <span className="status-pill mastered">
                <Flame size={12} />
                Serija: {bugStreak}
              </span>
            </div>
            <button className="btn-ghost" onClick={handleNextBug}>
              Praleisti →
            </button>
          </div>

          <h2 style={{ fontSize: 19, fontWeight: 600, marginTop: 14 }}>{activeBug.title}</h2>
          <pre
            className="formula-box"
            style={{
              marginTop: 12,
              fontSize: 13.2,
              lineHeight: 1.6,
              whiteSpace: 'pre-wrap',
              background: 'var(--bg-code)',
            }}
          >
            {activeBug.snippet}
          </pre>

          <div style={{ fontSize: 15, fontWeight: 600, marginTop: 16 }}>{activeBug.question}</div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginTop: 12 }}>
            {activeBug.options.map((opt, idx) => {
              let border = 'var(--border-subtle)';
              let bg = 'var(--bg-card-elevated)';
              if (bugPicked !== null) {
                if (idx === activeBug.correctIndex) {
                  border = 'var(--status-success)';
                  bg = 'var(--status-success-bg)';
                } else if (idx === bugPicked) {
                  border = 'var(--status-danger)';
                  bg = 'var(--status-danger-bg)';
                }
              }
              return (
                <button
                  key={idx}
                  onClick={() => handlePickBugOption(idx)}
                  style={{
                    textAlign: 'left',
                    padding: '12px 15px',
                    borderRadius: 12,
                    border: `1px solid ${border}`,
                    background: bg,
                    cursor: bugPicked === null ? 'pointer' : 'default',
                    fontSize: 13.8,
                    lineHeight: 1.5,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <span>{opt}</span>
                  {bugPicked !== null && idx === activeBug.correctIndex && (
                    <CheckCircle2 size={16} style={{ color: 'var(--status-success)', flexShrink: 0 }} />
                  )}
                  {bugPicked !== null && idx === bugPicked && idx !== activeBug.correctIndex && (
                    <XCircle size={16} style={{ color: 'var(--status-danger)', flexShrink: 0 }} />
                  )}
                </button>
              );
            })}
          </div>

          {bugPicked !== null && (
            <div className="animate-in" style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div
                style={{
                  padding: '13px 16px',
                  borderRadius: 13,
                  background: bugPicked === activeBug.correctIndex ? 'var(--status-success-bg)' : 'var(--status-warning-bg)',
                  border: `1px solid ${bugPicked === activeBug.correctIndex ? 'var(--status-success)' : 'var(--status-warning)'}`,
                  fontSize: 13.5,
                  lineHeight: 1.55,
                }}
              >
                <strong>{bugPicked === activeBug.correctIndex ? 'Tiksliai pastebėta! (+15 XP) ' : 'Pataisyk šį spąstą! '}</strong>
                {activeBug.explanation}
              </div>
              <div>
                <button className="btn-primary" onClick={handleNextBug}>
                  Kitas kodo spąstas (Enter)
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* TAB A: Split Studio Layout: Task Selector + Problem & C++ Editor */}
      {studioTab === 'coding' && (
      <div className="exam-split-left">
        {/* Task List Sidebar */}
        <aside className="calm-card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div className="calm-kicker" style={{ padding: '6px 10px' }}>
            KODAVIMO UŽDAVINIAI ({solvedCount}/{CPP_CODING_TASKS.length})
          </div>
          {CPP_CODING_TASKS.map((t) => {
            const active = t.id === task.id;
            const done = !!solvedIds[t.id];
            return (
              <button
                key={t.id}
                onClick={() => selectTask(t.id)}
                style={{
                  textAlign: 'left',
                  padding: '10px 12px',
                  borderRadius: 12,
                  border: 'none',
                  background: active ? 'var(--sage)' : 'transparent',
                  color: active ? 'var(--text-on-sage)' : 'var(--text-primary)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>
                    {t.numberLabel}. {t.title}
                  </div>
                  <div style={{ fontSize: 11, opacity: active ? 0.85 : 0.65, marginTop: 2 }}>
                    {t.difficulty}
                    {(t.inputChannel.includes('FAILAS') || t.outputChannel.includes('FAILAS')) && ' · Failas!'}
                  </div>
                </div>
                {done && <Check size={15} style={{ flexShrink: 0 }} />}
              </button>
            );
          })}
        </aside>

        {/* Main Problem + Code Editor Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Problem Spec Card */}
          <section className="calm-card" style={{ padding: '24px 26px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <div className="calm-kicker">{task.source}</div>
                <h2 style={{ fontSize: 21, fontWeight: 600, marginTop: 4 }}>
                  {task.numberLabel}. {task.title}
                </h2>
              </div>
              <button
                className={solvedIds[task.id] ? 'btn-primary' : 'btn-secondary'}
                onClick={handleToggleSolved}
                style={{ padding: '7px 14px', fontSize: 12.5 }}
              >
                <Check size={14} />
                {solvedIds[task.id] ? 'Išspręsta' : 'Pažymėti kaip išspręstą'}
              </button>
            </div>

            {/* I/O Metadata Bar */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 8,
                marginTop: 14,
                padding: '12px 14px',
                borderRadius: 14,
                background: isFileIO ? 'var(--status-warning-bg)' : 'var(--bg-card-elevated)',
                border: `1px solid ${isFileIO ? 'var(--status-warning)' : 'var(--border-subtle)'}`,
                fontSize: 12.5,
              }}
            >
              {isFileIO && <FileWarning size={16} style={{ color: 'var(--status-warning)', flexShrink: 0 }} />}
              <span>
                <strong>Įvestis:</strong> <span className="mono">{task.inputChannel}</span>
              </span>
              <span>·</span>
              <span>
                <strong>Išvestis:</strong> <span className="mono">{task.outputChannel}</span>
              </span>
              <span>·</span>
              <span>
                <strong>Limitas:</strong> {task.timeLimit} / {task.memoryLimit}
              </span>
            </div>

            <p style={{ fontSize: 14.2, color: 'var(--text-primary)', marginTop: 16, lineHeight: 1.65, whiteSpace: 'pre-line' }}>
              {task.statement}
            </p>

            <div className="grid-2" style={{ gap: 12, marginTop: 14, fontSize: 13 }}>
              <div style={{ padding: 12, borderRadius: 12, background: 'var(--bg-card-elevated)', border: '1px solid var(--border-subtle)' }}>
                <div className="calm-kicker" style={{ marginBottom: 4 }}>ĮVESTIS (INPUT)</div>
                <div style={{ color: 'var(--text-secondary)', lineHeight: 1.55 }}>{task.inputSpec}</div>
              </div>
              <div style={{ padding: 12, borderRadius: 12, background: 'var(--bg-card-elevated)', border: '1px solid var(--border-subtle)' }}>
                <div className="calm-kicker" style={{ marginBottom: 4 }}>IŠVESTIS (OUTPUT)</div>
                <div style={{ color: 'var(--text-secondary)', lineHeight: 1.55 }}>{task.outputSpec}</div>
              </div>
            </div>

            {/* Test Examples */}
            <div style={{ marginTop: 16 }}>
              <div className="calm-kicker" style={{ marginBottom: 8 }}>PAVYZDŽIAI</div>
              <div className="grid-2" style={{ gap: 12 }}>
                {task.examples.map((ex, i) => (
                  <div
                    key={i}
                    style={{
                      padding: 12,
                      borderRadius: 12,
                      background: 'var(--bg-code)',
                      border: '1px solid var(--border-subtle)',
                      fontSize: 12.5,
                    }}
                  >
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                      <div>
                        <div style={{ fontSize: 10.5, color: 'var(--text-muted)', marginBottom: 4 }}>Input</div>
                        <pre className="mono" style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{ex.input}</pre>
                      </div>
                      <div>
                        <div style={{ fontSize: 10.5, color: 'var(--text-muted)', marginBottom: 4 }}>Output</div>
                        <pre className="mono" style={{ margin: 0, whiteSpace: 'pre-wrap', fontWeight: 600 }}>{ex.output}</pre>
                      </div>
                    </div>
                    {ex.note && <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 8 }}>{ex.note}</div>}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Interactive C++ Code Editor Card */}
          <section className="calm-card" style={{ padding: '22px 26px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Code2 size={17} style={{ color: 'var(--sage)' }} />
                <span className="calm-kicker">TAVO C++ KODAS (MAIN.CPP)</span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  className="btn-ghost"
                  onClick={() => handleCopy(code)}
                  style={{ padding: '6px 11px', fontSize: 12 }}
                >
                  <Copy size={13} />
                  {copied ? 'Nukopijuota!' : 'Kopijuoti'}
                </button>
                <button
                  className="btn-ghost"
                  onClick={() => {
                    setCodeByTask((p) => ({ ...p, [task.id]: task.starterCode }));
                    setCheckResults(null);
                  }}
                  style={{ padding: '6px 11px', fontSize: 12 }}
                >
                  <RotateCcw size={13} />
                  Atstatyti
                </button>
              </div>
            </div>

            <textarea
              className="mono"
              rows={13}
              spellCheck={false}
              value={code}
              onChange={(e) => setCodeByTask((p) => ({ ...p, [task.id]: e.target.value }))}
              onKeyDown={(e) => {
                if (e.key === 'Tab') {
                  e.preventDefault();
                  const start = e.currentTarget.selectionStart;
                  const end = e.currentTarget.selectionEnd;
                  const nextVal = code.substring(0, start) + '    ' + code.substring(end);
                  setCodeByTask((p) => ({ ...p, [task.id]: nextVal }));
                  requestAnimationFrame(() => {
                    e.currentTarget.selectionStart = e.currentTarget.selectionEnd = start + 4;
                  });
                }
              }}
              style={{
                width: '100%',
                padding: 16,
                borderRadius: 14,
                border: '1px solid var(--border-subtle)',
                background: 'var(--bg-code)',
                color: 'var(--text-primary)',
                fontSize: 13.2,
                lineHeight: 1.6,
                resize: 'vertical',
              }}
            />

            {/* Action Buttons */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 14 }}>
              <button className="btn-primary" onClick={handleRunStaticChecks}>
                <Play size={14} />
                Patikrinti pagal dažniausius spąstus
              </button>
              <button
                className="btn-secondary"
                onClick={() => setShowHintIdx((i) => Math.min(task.hints.length, i + 1))}
                disabled={showHintIdx >= task.hints.length}
              >
                <HelpCircle size={14} />
                Užuomina ({showHintIdx}/{task.hints.length})
              </button>
              <button className="btn-secondary" onClick={() => setShowSolution((s) => !s)}>
                {showSolution ? <EyeOff size={14} /> : <Eye size={14} />}
                {showSolution ? 'Slėpti pavyzdinį C++ sprendimą' : 'Rodyti pilną C++ sprendimą'}
              </button>
            </div>

            {/* Static Pitfall Check Results */}
            {checkResults && (
              <div className="animate-in" style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="calm-kicker">KODO PATIKROS REZULTATAI</div>
                {checkResults.map((r, i) => (
                  <div
                    key={i}
                    style={{
                      padding: '11px 14px',
                      borderRadius: 12,
                      background: r.ok ? 'var(--status-success-bg)' : 'var(--status-danger-bg)',
                      border: `1px solid ${r.ok ? 'var(--status-success)' : 'var(--status-danger)'}`,
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 10,
                      fontSize: 13,
                    }}
                  >
                    {r.ok ? (
                      <CheckCircle2 size={16} style={{ color: 'var(--status-success)', flexShrink: 0, marginTop: 2 }} />
                    ) : (
                      <XCircle size={16} style={{ color: 'var(--status-danger)', flexShrink: 0, marginTop: 2 }} />
                    )}
                    <div>
                      <div style={{ fontWeight: 600 }}>{r.label}</div>
                      {!r.ok && <div style={{ color: 'var(--text-secondary)', marginTop: 3 }}>{r.failTip}</div>}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Progressive Hints */}
            {showHintIdx > 0 && (
              <div className="animate-in" style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {task.hints.slice(0, showHintIdx).map((h, i) => (
                  <div key={i} className="calm-banner">
                    <div className="calm-banner-icon">
                      <HelpCircle size={15} />
                    </div>
                    <div style={{ fontSize: 13.2, lineHeight: 1.55 }}>
                      <strong>Užuomina #{i + 1}:</strong> {h}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Edge Cases & Reference Solution */}
            {showSolution && (
              <div className="animate-in" style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div
                  style={{
                    padding: '14px 16px',
                    borderRadius: 14,
                    background: 'var(--status-warning-bg)',
                    border: '1px solid var(--status-warning)',
                    fontSize: 13,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 600, marginBottom: 6 }}>
                    <AlertTriangle size={15} style={{ color: 'var(--status-warning)' }} />
                    Kraštiniai atvejai (Edge cases)
                  </div>
                  <ul style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 4, color: 'var(--text-secondary)' }}>
                    {task.edgeCases.map((ec, i) => (
                      <li key={i}>{ec}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span className="calm-kicker">PAVYZDINIS C++ SPRENDIMAS</span>
                    <button
                      className="btn-ghost"
                      onClick={() => handleCopy(task.referenceSolution)}
                      style={{ padding: '5px 10px', fontSize: 12 }}
                    >
                      <Copy size={13} />
                      Kopijuoti sprendimą
                    </button>
                  </div>
                  <pre className="formula-box" style={{ margin: 0, fontSize: 12.8, whiteSpace: 'pre-wrap' }}>
                    {task.referenceSolution}
                  </pre>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
      )}
    </div>
  );
};
