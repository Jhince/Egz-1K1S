import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  HelpCircle,
  Search,
  Sparkles,
  Star,
  StickyNote,
  XCircle,
} from 'lucide-react';
import type { MistakeItem, TopicData, TopicStatus } from '../types/study';
import { MathText } from './MathText';
import { ColorModelVisualizer } from './ColorModelVisualizer';

interface TopicsScreenProps {
  subjectId: string;
  topics: TopicData[];
  topicStatus: Record<string, TopicStatus>;
  topicNotes: Record<string, string>;
  bookmarks: string[];
  selectedTopicId: string | null;
  onSelectTopic: (id: string | null) => void;
  onSetStatus: (topicId: string, status: TopicStatus) => void;
  onSetTopicNote: (topicId: string, note: string) => void;
  onToggleBookmark: (id: string) => void;
  onAddMistake: (payload: Omit<MistakeItem, 'id' | 'consecutiveCorrect' | 'addedAt'>) => void;
  onGoToPractice: () => void;
}

const STATUS_LABELS: Record<TopicStatus, string> = {
  unseen: 'Nemoku / Nauja',
  review: 'Reikia kartoti',
  mastered: 'Moku',
};

// Interactive Command Format Visualizer for Topic 9 (RR, RX, RS, SI, SS)
const VariableCommandVisualizer: React.FC = () => {
  const [fmt, setFmt] = useState<'RR' | 'RX' | 'RS' | 'SI' | 'SS1' | 'SS2'>('RX');
  const configs: Record<
    string,
    { bytes: number; form: string; exec: string; addr: string; blocks: { name: string; bits: string; flex: number; accent?: boolean }[] }
  > = {
    RR: {
      bytes: 2,
      form: 'OK  R₁  R₂',
      exec: '(R₁) α (R₂) → R₁',
      addr: 'Tikrieji atminties adresai neskaičiuojami (abu operandai registruose).',
      blocks: [
        { name: 'OK', bits: '0–7 (1 B)', flex: 2, accent: true },
        { name: 'R₁', bits: '8–11', flex: 1 },
        { name: 'R₂', bits: '12–15', flex: 1 },
      ],
    },
    RX: {
      bytes: 4,
      form: 'OK  R₁  D₂(X₂ B₂)',
      exec: '(R₁) α (A₂tikras) → R₁',
      addr: 'A₂tikras = D₂ + (X₂) + (B₂)',
      blocks: [
        { name: 'OK', bits: '0–7', flex: 2, accent: true },
        { name: 'R₁', bits: '8–11', flex: 1 },
        { name: 'X₂', bits: '12–15', flex: 1 },
        { name: 'B₂', bits: '16–19', flex: 1 },
        { name: 'D₂', bits: '20–31 (1,5 B)', flex: 3 },
      ],
    },
    RS: {
      bytes: 4,
      form: 'OK  R₁  R₃  D₂(B₂)',
      exec: '(R₁) α (A₂tikras) → R₃',
      addr: 'A₂tikras = D₂ + (B₂)',
      blocks: [
        { name: 'OK', bits: '0–7', flex: 2, accent: true },
        { name: 'R₁', bits: '8–11', flex: 1 },
        { name: 'R₃', bits: '12–15', flex: 1 },
        { name: 'B₂', bits: '16–19', flex: 1 },
        { name: 'D₂', bits: '20–31', flex: 3 },
      ],
    },
    SI: {
      bytes: 4,
      form: 'OK  D₁(B₁)  I₂',
      exec: '(A₁tikras) α I₂ → A₁tikras',
      addr: 'A₁tikras = D₁ + (B₁)',
      blocks: [
        { name: 'OK', bits: '0–7', flex: 2, accent: true },
        { name: 'I₂ (tiesiog.)', bits: '8–15 (1 B)', flex: 2 },
        { name: 'B₁', bits: '16–19', flex: 1 },
        { name: 'D₁', bits: '20–31', flex: 3 },
      ],
    },
    SS1: {
      bytes: 6,
      form: 'OK  D₁(L₁ B₁)  D₂(L₂ B₂)',
      exec: '(A₁tikras) α (A₂tikras) → A₁tikras',
      addr: 'A₁tikras = D₁ + (B₁);  A₂tikras = D₂ + (B₂)',
      blocks: [
        { name: 'OK', bits: '0–7', flex: 2, accent: true },
        { name: 'L₁', bits: '8–11', flex: 1 },
        { name: 'L₂', bits: '12–15', flex: 1 },
        { name: 'B₁', bits: '16–19', flex: 1 },
        { name: 'D₁', bits: '20–31', flex: 3 },
        { name: 'B₂', bits: '32–35', flex: 1 },
        { name: 'D₂', bits: '36–47', flex: 3 },
      ],
    },
    SS2: {
      bytes: 6,
      form: 'OK  D₁(L B₁)  D₂(B₂)',
      exec: '(A₁tikras) α (A₂tikras) → A₁tikras',
      addr: 'A₁tikras = D₁ + (B₁);  A₂tikras = D₂ + (B₂)',
      blocks: [
        { name: 'OK', bits: '0–7', flex: 2, accent: true },
        { name: 'L', bits: '8–15 (1 B)', flex: 2 },
        { name: 'B₁', bits: '16–19', flex: 1 },
        { name: 'D₁', bits: '20–31', flex: 3 },
        { name: 'B₂', bits: '32–35', flex: 1 },
        { name: 'D₂', bits: '36–47', flex: 3 },
      ],
    },
  };

  const cur = configs[fmt];

  return (
    <div
      style={{
        background: 'var(--bg-card-elevated)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 16,
        padding: 18,
        marginTop: 14,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
        <span className="calm-kicker">INTERAKTYVUS FORMATŲ VIZUALIZATORIUS</span>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {(['RR', 'RX', 'RS', 'SI', 'SS1', 'SS2'] as const).map((k) => (
            <button
              key={k}
              onClick={() => setFmt(k)}
              className={fmt === k ? 'btn-primary' : 'btn-secondary'}
              style={{ padding: '5px 12px', fontSize: 12 }}
            >
              {k === 'SS1' ? 'SS (L₁,L₂)' : k === 'SS2' ? 'SS (L)' : k}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 4, overflowX: 'auto', paddingBottom: 6 }}>
        {cur.blocks.map((b, i) => (
          <div
            key={i}
            style={{
              flex: b.flex,
              minWidth: 58,
              background: b.accent ? 'var(--sage)' : 'var(--bg-subtle)',
              color: b.accent ? 'var(--text-on-sage)' : 'var(--text-primary)',
              borderRadius: 10,
              padding: '10px 8px',
              textAlign: 'center',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div className="mono" style={{ fontSize: 13.5, fontWeight: 600 }}>
              {b.name}
            </div>
            <div style={{ fontSize: 10.5, opacity: 0.8, marginTop: 3 }}>{b.bits}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10, marginTop: 12, fontSize: 12.5 }}>
        <div className="formula-box" style={{ padding: '8px 12px' }}>
          <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Pavidalas ({cur.bytes} baitai)</div>
          <div>{cur.form}</div>
        </div>
        <div className="formula-box" style={{ padding: '8px 12px' }}>
          <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Vykdymo schema</div>
          <div>{cur.exec}</div>
        </div>
        <div className="formula-box" style={{ padding: '8px 12px' }}>
          <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Tikrieji adresai</div>
          <div>{cur.addr}</div>
        </div>
      </div>
    </div>
  );
};

// Interactive 6-Byte Cell & Executive Address Calculator for Topic 11
const FixedCommandCalculator: React.FC = () => {
  const [blockM, setBlockM] = useState(2);
  const [addrA, setAddrA] = useState(120);
  const [regIdx, setRegIdx] = useState(1);

  const regBits = regIdx.toString(2).padStart(3, '0');
  const blockBits = blockM.toString(2).padStart(5, '0');
  const execAddr = 65536 * blockM + addrA;

  return (
    <div
      style={{
        background: 'var(--bg-card-elevated)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 16,
        padding: 18,
        marginTop: 14,
      }}
    >
      <div className="calm-kicker" style={{ marginBottom: 12 }}>
        INTERAKTYVUS INDEKSINIO BAITO IR VYKDOMOJO ADRESO SKAIČIUOKLIS
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12, marginBottom: 16 }}>
        <label style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
          Registras R₀–R₇: <strong className="mono">R{regIdx}</strong>
          <input
            type="range"
            min={0}
            max={7}
            value={regIdx}
            onChange={(e) => setRegIdx(Number(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--sage)', marginTop: 6 }}
          />
        </label>
        <label style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
          Bloko numeris m (0–31): <strong className="mono">{blockM}</strong>
          <input
            type="range"
            min={0}
            max={31}
            value={blockM}
            onChange={(e) => setBlockM(Number(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--sage)', marginTop: 6 }}
          />
        </label>
        <label style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
          Adresas bloke a (0–65535):
          <input
            type="number"
            min={0}
            max={65535}
            value={addrA}
            onChange={(e) => setAddrA(Math.max(0, Math.min(65535, Number(e.target.value) || 0)))}
            style={{
              width: '100%',
              marginTop: 4,
              padding: '6px 10px',
              borderRadius: 10,
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-input)',
              fontFamily: 'var(--font-mono)',
            }}
          />
        </label>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginBottom: 6 }}>
            Indeksinis baitas I (0–2 b: registras, 3–7 b: blokas m)
          </div>
          <div className="bit-grid">
            {regBits.split('').map((v, i) => (
              <div key={`r-${i}`} className="bit-cell group-a">
                <span className="bit-index">{i}</span>
                <span className="bit-val">{v}</span>
              </div>
            ))}
            {blockBits.split('').map((v, i) => (
              <div key={`b-${i}`} className="bit-cell group-b">
                <span className="bit-index">{3 + i}</span>
                <span className="bit-val">{v}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="formula-box" style={{ flex: 1, minWidth: 230 }}>
          <div>Vykdomasis adresas = 65536 × {blockM} + {addrA}</div>
          <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--sage)', marginTop: 4 }}>
            = {execAddr.toLocaleString('lt-LT')}₁₀ ({execAddr.toString(16).toUpperCase()}₁₆)
          </div>
        </div>
      </div>
    </div>
  );
};

export const TopicsScreen: React.FC<TopicsScreenProps> = ({
  subjectId,
  topics,
  topicStatus,
  topicNotes,
  bookmarks,
  selectedTopicId,
  onSelectTopic,
  onSetStatus,
  onSetTopicNote,
  onToggleBookmark,
  onAddMistake,
  onGoToPractice,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'starred' | TopicStatus>('all');
  const [recallMode, setRecallMode] = useState(false);
  const [revealedPoints, setRevealedPoints] = useState<Record<string, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  const selectedTopic = useMemo(
    () => topics.find((t) => t.id === selectedTopicId) || null,
    [topics, selectedTopicId]
  );

  const filteredTopics = useMemo(() => {
    return topics.filter((t) => {
      const st = topicStatus[t.id] || 'unseen';
      if (statusFilter === 'starred') {
        if (!bookmarks.includes(t.id)) return false;
      } else if (statusFilter !== 'all' && st !== statusFilter) {
        return false;
      }
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        t.title.toLowerCase().includes(q) ||
        t.shortSummary.toLowerCase().includes(q) ||
        String(t.number).includes(q)
      );
    });
  }, [topics, topicStatus, bookmarks, statusFilter, search]);

  if (selectedTopic) {
    const currentStatus = topicStatus[selectedTopic.id] || 'unseen';
    const currentIndex = topics.findIndex((t) => t.id === selectedTopic.id);
    const prevTopic = currentIndex > 0 ? topics[currentIndex - 1] : null;
    const nextTopic = currentIndex < topics.length - 1 ? topics[currentIndex + 1] : null;

    const handlePickAnswer = (qId: string, optionIdx: number, correctIdx: number, question: string, correctText: string, explanation: string) => {
      if (quizAnswers[qId] !== undefined) return;
      setQuizAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
      if (optionIdx !== correctIdx) {
        onAddMistake({
          subjectId,
          kind: 'theory',
          topicNumber: selectedTopic.number,
          prompt: `[${selectedTopic.number} tema] ${question}`,
          expectedAnswer: correctText,
          explanation,
        });
      }
    };

    return (
      <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Back + Active Recall Toggle */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <button
            className="btn-secondary"
            onClick={() => {
              onSelectTopic(null);
              setRevealedPoints({});
            }}
          >
            <ArrowLeft size={15} />
            Visos temos ({topics.length})
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button
              className="btn-secondary"
              onClick={() => onToggleBookmark(selectedTopic.id)}
              style={{
                color: bookmarks.includes(selectedTopic.id) ? 'var(--status-warning)' : undefined,
                borderColor: bookmarks.includes(selectedTopic.id) ? 'var(--status-warning)' : undefined,
              }}
              title="Pažymėti šią temą žvaigždute"
            >
              <Star size={15} fill={bookmarks.includes(selectedTopic.id) ? 'currentColor' : 'none'} />
              {bookmarks.includes(selectedTopic.id) ? 'Pažymėta ★' : 'Pažymėti'}
            </button>
            <button
              className={recallMode ? 'btn-primary' : 'btn-secondary'}
              onClick={() => {
                setRecallMode((r) => !r);
                setRevealedPoints({});
              }}
              title="Paslėpk pagrindinius punktus ir bandyk prisiminti prieš atidengiant!"
            >
              {recallMode ? <EyeOff size={15} /> : <Eye size={15} />}
              {recallMode ? 'Aktyvus atgaminimas: ĮJUNGTA' : 'Aktyvus atgaminimas'}
            </button>

            {subjectId === 'fm-it' && selectedTopic.number === 10 && (
              <button className="btn-primary" onClick={onGoToPractice}>
                <Sparkles size={15} />
                Treniruoti 8 praktikos užduotis
              </button>
            )}
          </div>
        </div>

        {/* Topic Header Card */}
        <section className="calm-card" style={{ padding: '26px 28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
            <div style={{ maxWidth: 680 }}>
              <div className="calm-kicker">
                {String(selectedTopic.number).padStart(2, '0')} TEMA · {selectedTopic.slideSource}
              </div>
              <h1 style={{ fontSize: 25, fontWeight: 600, marginTop: 6 }}>{selectedTopic.title}</h1>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 8, lineHeight: 1.6 }}>
                {selectedTopic.shortSummary}
              </p>
            </div>

            {/* Status Switcher */}
            <div>
              <div className="calm-kicker" style={{ marginBottom: 8 }}>
                TAVO BŪSENA
              </div>
              <div className="segmented-tabs">
                {(['unseen', 'review', 'mastered'] as TopicStatus[]).map((st) => (
                  <button
                    key={st}
                    onClick={() => onSetStatus(selectedTopic.id, st)}
                    className={`segmented-tab ${currentStatus === st ? 'active' : ''}`}
                    style={{ padding: '7px 13px', fontSize: 12.5 }}
                  >
                    {st === 'mastered' && <Check size={13} />}
                    {STATUS_LABELS[st]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Sections */}
        {selectedTopic.sections.map((sec, sIdx) => (
          <section key={sIdx} className="calm-card" style={{ padding: '24px 28px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <div className="calm-kicker">POSKYRIS {selectedTopic.number}.{sIdx + 1}</div>
                <h2 style={{ fontSize: 18, fontWeight: 600, marginTop: 4 }}>{sec.heading}</h2>
              </div>
              {sec.examRequirement && (
                <span className="status-pill review" style={{ fontSize: 11.5 }}>
                  Egzamino reikalavimas: {sec.examRequirement}
                </span>
              )}
            </div>

            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 10, lineHeight: 1.65 }}>
              <MathText text={sec.summary} />
            </p>

            {/* Key Points with optional Active Recall blur */}
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10, marginTop: 16 }}>
              {sec.keyPoints.map((pt, pIdx) => {
                const key = `${selectedTopic.id}-${sIdx}-${pIdx}`;
                const isHidden = recallMode && !revealedPoints[key];
                const colonIdx = pt.indexOf('–');
                const lead = colonIdx > 0 && colonIdx < 55 ? pt.slice(0, colonIdx + 1) : '';
                const rest = lead ? pt.slice(colonIdx + 1) : pt;

                return (
                  <li
                    key={key}
                    onClick={() => {
                      if (recallMode) setRevealedPoints((prev) => ({ ...prev, [key]: !prev[key] }));
                    }}
                    style={{
                      display: 'flex',
                      gap: 11,
                      padding: '11px 14px',
                      borderRadius: 13,
                      background: 'var(--bg-card-elevated)',
                      border: '1px solid var(--border-subtle)',
                      cursor: recallMode ? 'pointer' : 'default',
                      fontSize: 13.8,
                      lineHeight: 1.6,
                    }}
                  >
                    <span
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: '50%',
                        background: 'var(--sage)',
                        marginTop: 8,
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      {lead && <strong style={{ color: 'var(--text-primary)' }}><MathText text={lead} /></strong>}
                      <span
                        style={{
                          color: 'var(--text-secondary)',
                          filter: isHidden ? 'blur(6px)' : 'none',
                          userSelect: isHidden ? 'none' : 'auto',
                          transition: 'filter 0.2s ease',
                        }}
                      >
                        <MathText text={rest} />
                      </span>
                      {isHidden && (
                        <span style={{ fontSize: 11, color: 'var(--sage)', marginLeft: 8, fontWeight: 500 }}>
                          (paspausk, kad atidengtum)
                        </span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>

            {sec.formula && (
              <div className="formula-box" style={{ marginTop: 16, whiteSpace: 'pre-wrap' }}>
                <MathText text={sec.formula} />
              </div>
            )}

            {sec.table && (
              <div className="study-table-wrap" style={{ marginTop: 16 }}>
                <table className="study-table">
                  <thead>
                    <tr>
                      {sec.table.headers.map((h, hi) => (
                        <th key={hi}><MathText text={h} /></th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {sec.table.rows.map((row, ri) => (
                      <tr key={ri}>
                        {row.map((cell, ci) => (
                          <td key={ci} style={{ whiteSpace: 'pre-line', fontWeight: ci === 0 ? 500 : 400, color: ci === 0 ? 'var(--text-primary)' : undefined }}>
                            <MathText text={cell} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {sec.callout && (
              <div className="calm-banner" style={{ marginTop: 16 }}>
                <div className="calm-banner-icon">
                  <Sparkles size={15} />
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{sec.callout.title}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2, lineHeight: 1.55 }}>
                    {sec.callout.text}
                  </div>
                </div>
              </div>
            )}

            {/* Embedded interactive visualizers (IT & KG subjects) */}
            {subjectId === 'fm-it' && selectedTopic.number === 9 && sIdx === 1 && <VariableCommandVisualizer />}
            {subjectId === 'fm-it' && selectedTopic.number === 11 && sIdx === 2 && <FixedCommandCalculator />}
            {subjectId === 'fm-kg' && selectedTopic.id === 'kg-02' && sIdx === 0 && <ColorModelVisualizer />}
          </section>
        ))}

        {/* Personal Topic Notes (Saved in localStorage) */}
        <section className="calm-card" style={{ padding: '20px 26px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <StickyNote size={16} style={{ color: 'var(--sage)' }} />
              <span className="calm-kicker">TAVO PASTABOS PRIE ŠIOS TEMOS (IŠSAUGOMA AUTOMATIŠKAI)</span>
            </div>
            {topicNotes[selectedTopic.id] && (
              <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                {topicNotes[selectedTopic.id].length} simb.
              </span>
            )}
          </div>
          <textarea
            rows={3}
            placeholder="Užsirašyk savo mnemoniką, svarbiausias pastabas, sunkiausias vietas ar formules..."
            value={topicNotes[selectedTopic.id] || ''}
            onChange={(e) => onSetTopicNote(selectedTopic.id, e.target.value)}
            style={{
              width: '100%',
              padding: '12px 14px',
              borderRadius: 13,
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-input)',
              color: 'var(--text-primary)',
              fontSize: 13.5,
              lineHeight: 1.55,
              resize: 'vertical',
            }}
          />
        </section>

        {/* End-of-topic Mini Check (Active Recall) */}
        <section className="calm-card" style={{ padding: '24px 28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <HelpCircle size={19} style={{ color: 'var(--sage)' }} />
            <div>
              <div className="calm-kicker">GREITAS PASITIKRINIMAS · AKTYVUS ATGAMINIMAS</div>
              <h2 style={{ fontSize: 17.5, fontWeight: 600, marginTop: 2 }}>
                Patikrink, ar įsisavinai {selectedTopic.number} temą
              </h2>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {selectedTopic.miniCheck.map((q, qIdx) => {
              const picked = quizAnswers[q.id];
              const isAnswered = picked !== undefined;
              const isCorrect = picked === q.correctIndex;

              return (
                <div
                  key={q.id}
                  style={{
                    padding: 18,
                    borderRadius: 16,
                    background: 'var(--bg-card-elevated)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ fontSize: 14.5, fontWeight: 600, marginBottom: 12 }}>
                    {qIdx + 1}. <MathText text={q.question} />
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {q.options.map((opt, oIdx) => {
                      let borderColor = 'var(--border-subtle)';
                      let bg = 'var(--bg-card)';
                      if (isAnswered) {
                        if (oIdx === q.correctIndex) {
                          borderColor = 'var(--status-success)';
                          bg = 'var(--status-success-bg)';
                        } else if (oIdx === picked) {
                          borderColor = 'var(--status-danger)';
                          bg = 'var(--status-danger-bg)';
                        }
                      }
                      return (
                        <button
                          key={oIdx}
                          onClick={() =>
                            handlePickAnswer(
                              q.id,
                              oIdx,
                              q.correctIndex,
                              q.question,
                              q.options[q.correctIndex],
                              q.explanation
                            )
                          }
                          style={{
                            textAlign: 'left',
                            padding: '11px 14px',
                            borderRadius: 12,
                            border: `1px solid ${borderColor}`,
                            background: bg,
                            cursor: isAnswered ? 'default' : 'pointer',
                            fontSize: 13.5,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 10,
                          }}
                        >
                          <span><MathText text={opt} /></span>
                          {isAnswered && oIdx === q.correctIndex && <CheckCircle2 size={16} style={{ color: 'var(--status-success)', flexShrink: 0 }} />}
                          {isAnswered && oIdx === picked && oIdx !== q.correctIndex && <XCircle size={16} style={{ color: 'var(--status-danger)', flexShrink: 0 }} />}
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div
                      style={{
                        marginTop: 12,
                        padding: '10px 14px',
                        borderRadius: 12,
                        fontSize: 13,
                        background: isCorrect ? 'var(--status-success-bg)' : 'var(--status-warning-bg)',
                        color: 'var(--text-primary)',
                        lineHeight: 1.55,
                      }}
                    >
                      <strong>{isCorrect ? 'Teisingai!' : 'Įrašyta į klaidų banką.'}</strong> <MathText text={q.explanation} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom Prev / Next navigation */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          {prevTopic ? (
            <button className="btn-secondary" onClick={() => onSelectTopic(prevTopic.id)}>
              <ArrowLeft size={15} />
              {prevTopic.number}. {prevTopic.title}
            </button>
          ) : (
            <div />
          )}

          {nextTopic && (
            <button className="btn-primary" onClick={() => onSelectTopic(nextTopic.id)}>
              {nextTopic.number}. {nextTopic.title}
              <ArrowRight size={15} />
            </button>
          )}
        </div>
      </div>
    );
  }

  // Topics Map List View
  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div className="calm-kicker">TEMŲ ŽEMĖLAPIS · {topics.length} EGZAMINO TEMŲ</div>
          <h1 style={{ fontSize: 25, fontWeight: 600, marginTop: 6 }}>Teorijos konspektai</h1>
        </div>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="calm-input-wrap" style={{ width: 260 }}>
            <Search size={15} style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Ieškoti temos ar sąvokos..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="segmented-tabs">
            {([
              { id: 'all', label: 'Visos' },
              { id: 'starred', label: '★' },
              { id: 'unseen', label: 'Naujos' },
              { id: 'review', label: 'Kartoti' },
              { id: 'mastered', label: 'Moku' },
            ] as const).map((f) => (
              <button
                key={f.id}
                onClick={() => setStatusFilter(f.id)}
                className={`segmented-tab ${statusFilter === f.id ? 'active' : ''}`}
                style={{ padding: '7px 12px', fontSize: 12.5 }}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid-3">
        {filteredTopics.map((topic) => {
          const st = topicStatus[topic.id] || 'unseen';
          return (
            <div
              key={topic.id}
              className="calm-card calm-card-interactive"
              onClick={() => onSelectTopic(topic.id)}
              style={{
                padding: 22,
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 14,
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className="calm-kicker">{String(topic.number).padStart(2, '0')} TEMA</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleBookmark(topic.id);
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: 2,
                        color: bookmarks.includes(topic.id) ? 'var(--status-warning)' : 'var(--text-muted)',
                      }}
                      title="Pažymėti temą"
                    >
                      <Star size={14} fill={bookmarks.includes(topic.id) ? 'currentColor' : 'none'} />
                    </button>
                    <span className={`status-pill ${st}`}>{STATUS_LABELS[st]}</span>
                  </div>
                </div>

                <h3 style={{ fontSize: 16.5, fontWeight: 600, marginTop: 10, lineHeight: 1.35 }}>
                  {topic.title}
                </h3>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 8, lineHeight: 1.55 }}>
                  {topic.shortSummary}
                </p>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: 12,
                  borderTop: '1px solid var(--border-subtle)',
                  fontSize: 12,
                  color: 'var(--text-muted)',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <FileText size={13} />
                  ~{topic.estimatedMinutes} min · {topic.miniCheck.length} kl.
                </span>
                <span style={{ color: 'var(--sage)', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  Atidaryti <ArrowRight size={13} />
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
