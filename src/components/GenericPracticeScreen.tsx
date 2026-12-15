import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Clock,
  Flame,
  HelpCircle,
  Printer,
  RefreshCw,
  Shuffle,
  XCircle,
  Zap,
} from 'lucide-react';
import type { GenericPracticeItem, MistakeItem, PracticePace, SubjectInfo } from '../types/study';
import { generateDynamicPracticeForSubject } from '../engine/multiSubjectGenerators';
import { MathText } from './MathText';
import { MathAreaDiagram } from './MathAreaDiagram';

interface GenericPracticeScreenProps {
  subject: SubjectInfo;
  stats: { attempts: number; correct: number; bestStreak: number };
  initialPace?: 'all' | PracticePace;
  paceTriggerNonce?: number;
  onOpenPrintTools?: () => void;
  onRecordAttempt: (
    subjectId: string,
    isCorrect: boolean,
    mistakePayload?: Omit<MistakeItem, 'id' | 'consecutiveCorrect' | 'addedAt'>
  ) => void;
}

export const GenericPracticeScreen: React.FC<GenericPracticeScreenProps> = ({
  subject,
  stats,
  initialPace = 'all',
  paceTriggerNonce = 0,
  onOpenPrintTools,
  onRecordAttempt,
}) => {
  const staticPool = subject.staticPracticeItems || [];
  const categories = subject.practiceCategories || [];
  const [paceFilter, setPaceFilter] = useState<'all' | PracticePace>(initialPace);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [item, setItem] = useState<GenericPracticeItem>(() =>
    generateDynamicPracticeForSubject(subject.id, 'all', staticPool, initialPace)
  );
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [textInput, setTextInput] = useState('');
  const [result, setResult] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [showCheatSheet, setShowCheatSheet] = useState(false);
  const [sessionStreak, setSessionStreak] = useState(0);

  // Reset when switching subjects or when triggered by 10-min Sprint
  useEffect(() => {
    const pool = subject.staticPracticeItems || [];
    setPaceFilter(initialPace);
    setSelectedCategory('all');
    setItem(generateDynamicPracticeForSubject(subject.id, 'all', pool, initialPace));
    setPickedOption(null);
    setTextInput('');
    setResult('idle');
    setShowHint(false);
    setShowCheatSheet(false);
    setSessionStreak(0);
  }, [subject.id, initialPace, paceTriggerNonce]);

  const loadNext = (cat = selectedCategory, pace = paceFilter) => {
    setItem(generateDynamicPracticeForSubject(subject.id, cat, staticPool, pace));
    setPickedOption(null);
    setTextInput('');
    setResult('idle');
    setShowHint(false);
  };

  // Enter -> Next task shortcut when already checked!
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && result !== 'idle') {
        if (e.target instanceof HTMLTextAreaElement) return;
        e.preventDefault();
        loadNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    loadNext(cat, paceFilter);
  };

  const handlePaceChange = (nextPace: 'all' | PracticePace) => {
    setPaceFilter(nextPace);
    loadNext(selectedCategory, nextPace);
  };

  const finalize = (ok: boolean) => {
    setResult(ok ? 'correct' : 'wrong');
    setSessionStreak((s) => (ok ? s + 1 : 0));
    onRecordAttempt(
      subject.id,
      ok,
      ok
        ? undefined
        : {
            subjectId: subject.id,
            kind: 'practical',
            prompt: `${item.category}: ${item.prompt}`,
            expectedAnswer: item.canonicalAnswer,
            explanation: item.steps.map((s) => `${s.title} — ${s.detail}`).join(' '),
          }
    );
  };

  const handlePickChoice = (idx: number) => {
    if (result !== 'idle') return;
    setPickedOption(idx);
    finalize(idx === item.correctIndex);
  };

  const handleSubmitText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim() || result !== 'idle') return;
    const ok = item.checkTextAnswer
      ? item.checkTextAnswer(textInput)
      : textInput.trim().toLowerCase() === item.canonicalAnswer.trim().toLowerCase();
    finalize(ok);
  };

  const accPct = stats.attempts > 0 ? Math.round((stats.correct / stats.attempts) * 100) : 0;

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <div className="calm-kicker">PRAKTIKOS TRENIRUOKLIS · {subject.code}</div>
          <h1 style={{ fontSize: 25, fontWeight: 600, marginTop: 6 }}>{subject.name}</h1>
          <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 4 }}>{subject.practiceSubtitle}</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span className="status-pill mastered">
            <Flame size={13} />
            Serija: {sessionStreak}
          </span>
          <span className="status-pill unseen">
            Tikslumas: {accPct}% ({stats.correct}/{stats.attempts})
          </span>
          {subject.cheatSheetBlocks && subject.cheatSheetBlocks.length > 0 && (
            <button className="btn-secondary" onClick={() => setShowCheatSheet((v) => !v)}>
              <BookOpen size={15} />
              {showCheatSheet ? 'Slėpti formules' : 'Formulių atmintinė'}
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Cheat Sheet */}
      {showCheatSheet && subject.cheatSheetBlocks && (
        <section className="calm-card animate-in" style={{ padding: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
            <div className="calm-kicker">
              {subject.cheatSheetTitle || 'FORMULIŲ ATMINTINĖ'}
            </div>
            {onOpenPrintTools && (
              <button className="btn-secondary" onClick={onOpenPrintTools} style={{ padding: '6px 12px', fontSize: 12 }}>
                <Printer size={13} />
                Spausdinti formulių lapą (PDF)
              </button>
            )}
          </div>
          <div className="grid-2" style={{ gap: 14 }}>
            {subject.cheatSheetBlocks.map((blk, i) => (
              <div key={i} className="formula-box" style={{ whiteSpace: 'pre-wrap' }}>
                <strong><MathText text={blk.title} /></strong>
                {'\n'}
                <MathText text={blk.content} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Pace Filter (Quick Sprint vs Exam Deep) + Category Filter Pills */}
      <section className="calm-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div className="segmented-tabs">
            <button
              onClick={() => handlePaceChange('quick')}
              className={`segmented-tab ${paceFilter === 'quick' ? 'active' : ''}`}
              style={{ padding: '6px 13px', fontSize: 12.5 }}
            >
              <Zap size={13} />
              Sprintui (≤ 1 min)
            </button>
            <button
              onClick={() => handlePaceChange('deep')}
              className={`segmented-tab ${paceFilter === 'deep' ? 'active' : ''}`}
              style={{ padding: '6px 13px', fontSize: 12.5 }}
            >
              <Calculator size={13} />
              Egzamininės (su sąsiuviniu)
            </button>
            <button
              onClick={() => handlePaceChange('all')}
              className={`segmented-tab ${paceFilter === 'all' ? 'active' : ''}`}
              style={{ padding: '6px 13px', fontSize: 12.5 }}
            >
              Visos
            </button>
          </div>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {paceFilter === 'quick'
              ? 'Tik greitos 15–60 sek. užduotys — idealu 10 min sprintui.'
              : paceFilter === 'deep'
              ? 'Ilgesni pilni egzamininiai uždaviniai sprendimui ant popieriaus.'
              : 'Visi uždavinių sudėtingumo lygiai kartu.'}
          </span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button
            onClick={() => handleCategoryChange('all')}
            className={selectedCategory === 'all' ? 'btn-primary' : 'btn-secondary'}
            style={{ padding: '7px 14px', fontSize: 12.5 }}
          >
            <Shuffle size={14} />
            Mišrus (visi tipai)
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={selectedCategory === cat ? 'btn-primary' : 'btn-secondary'}
              style={{ padding: '7px 13px', fontSize: 12.5 }}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Active Drill Card */}
      <section className="calm-card" style={{ padding: '28px 30px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="status-pill review">{item.category}</span>
            {item.badge && <span className="status-pill mastered">{item.badge}</span>}
            {item.estimatedLabel && (
              <span className="status-pill unseen" style={{ gap: 4 }}>
                <Clock size={11} />
                {item.estimatedLabel}
              </span>
            )}
          </div>
          <button className="btn-ghost" onClick={() => loadNext()}>
            <RefreshCw size={14} />
            Nauja užduotis
          </button>
        </div>

        <h2 style={{ fontSize: 17.5, fontWeight: 600, marginTop: 16, lineHeight: 1.55, whiteSpace: 'pre-line' }}>
          <MathText text={item.prompt} />
        </h2>

        {item.svgDiagram && <MathAreaDiagram kind={item.svgDiagram} />}

        {item.codeOrMath && (
          <div className="formula-box" style={{ marginTop: 14, fontSize: 14.5, whiteSpace: 'pre-wrap' }}>
            <MathText text={item.codeOrMath} />
          </div>
        )}

        {/* Choice Input Mode */}
        {item.inputMode === 'choice' && item.options && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginTop: 18 }}>
            {item.options.map((opt, oIdx) => {
              let borderColor = 'var(--border-subtle)';
              let bg = 'var(--bg-card-elevated)';
              if (result !== 'idle') {
                if (oIdx === item.correctIndex) {
                  borderColor = 'var(--status-success)';
                  bg = 'var(--status-success-bg)';
                } else if (oIdx === pickedOption) {
                  borderColor = 'var(--status-danger)';
                  bg = 'var(--status-danger-bg)';
                }
              }
              return (
                <button
                  key={oIdx}
                  onClick={() => handlePickChoice(oIdx)}
                  style={{
                    textAlign: 'left',
                    padding: '13px 16px',
                    borderRadius: 13,
                    border: `1px solid ${borderColor}`,
                    background: bg,
                    cursor: result === 'idle' ? 'pointer' : 'default',
                    fontSize: 14,
                    lineHeight: 1.5,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <span><MathText text={opt} /></span>
                  {result !== 'idle' && oIdx === item.correctIndex && (
                    <CheckCircle2 size={16} style={{ color: 'var(--status-success)', flexShrink: 0 }} />
                  )}
                  {result !== 'idle' && oIdx === pickedOption && oIdx !== item.correctIndex && (
                    <XCircle size={16} style={{ color: 'var(--status-danger)', flexShrink: 0 }} />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Text Input Mode */}
        {item.inputMode === 'text' && (
          <form onSubmit={handleSubmitText} style={{ marginTop: 18, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <div className="calm-input-wrap" style={{ flex: 1, minWidth: 240, padding: '12px 16px' }}>
              <input
                type="text"
                className="mono"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder={item.placeholder || 'Įveskite atsakymą...'}
                disabled={result !== 'idle'}
                style={{ fontSize: 15 }}
              />
            </div>
            {result === 'idle' && (
              <button type="submit" className="btn-primary" disabled={!textInput.trim()}>
                Tikrinti atsakymą
              </button>
            )}
          </form>
        )}

        {/* Controls */}
        <div style={{ marginTop: 18, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {result === 'idle' ? (
            <button type="button" className="btn-secondary" onClick={() => setShowHint((h) => !h)}>
              <HelpCircle size={15} />
              Užuomina
            </button>
          ) : (
            <button type="button" className="btn-primary" onClick={() => loadNext()}>
              Kita užduotis (Enter)
              <ArrowRight size={15} />
            </button>
          )}
        </div>

        {showHint && result === 'idle' && (
          <div className="calm-banner animate-in" style={{ marginTop: 16 }}>
            <div className="calm-banner-icon">
              <HelpCircle size={15} />
            </div>
            <div style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.55 }}><MathText text={item.hint} /></div>
          </div>
        )}

        {/* Result & Step-by-Step Solution */}
        {result !== 'idle' && (
          <div className="animate-in" style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '15px 18px',
                borderRadius: 15,
                background: result === 'correct' ? 'var(--status-success-bg)' : 'var(--status-danger-bg)',
                border: `1px solid ${result === 'correct' ? 'var(--status-success)' : 'var(--status-danger)'}`,
              }}
            >
              {result === 'correct' ? (
                <CheckCircle2 size={22} style={{ color: 'var(--status-success)', flexShrink: 0 }} />
              ) : (
                <XCircle size={22} style={{ color: 'var(--status-danger)', flexShrink: 0 }} />
              )}
              <div>
                <div style={{ fontSize: 14.5, fontWeight: 600 }}>
                  {result === 'correct'
                    ? 'Teisingai! (+15 XP)'
                    : 'Suklydai — užduotis pridėta į klaidų banką.'}
                </div>
                <div className="mono" style={{ fontSize: 13.5, marginTop: 3, fontWeight: 600 }}>
                  Teisingas atsakymas: <MathText text={item.canonicalAnswer} />
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="calm-kicker">SPRENDIMAS ŽINGSNIS PO ŽINGSNIO</div>
              {item.steps.map((st, idx) => (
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
    </div>
  );
};
