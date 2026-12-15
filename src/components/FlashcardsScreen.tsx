import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Layers, RotateCw, Sparkles, Star } from 'lucide-react';
import type { FlashcardItem, FlashcardProgress, TopicData } from '../types/study';
import { MathText } from './MathText';

interface FlashcardsScreenProps {
  cards: FlashcardItem[];
  topics: TopicData[];
  progress: Record<string, FlashcardProgress>;
  bookmarks: string[];
  onToggleBookmark: (id: string) => void;
  onReview: (cardId: string, rating: 'hard' | 'good' | 'easy') => void;
}

export const FlashcardsScreen: React.FC<FlashcardsScreenProps> = ({
  cards,
  topics,
  progress,
  bookmarks,
  onToggleBookmark,
  onReview,
}) => {
  const [filterMode, setFilterMode] = useState<'due' | 'all' | 'starred' | string>('due');
  const [flipped, setFlipped] = useState(false);
  const [cursorIndex, setCursorIndex] = useState(0);
  const [reviewedInSession, setReviewedInSession] = useState(0);

  const deck = useMemo(() => {
    const now = Date.now();
    if (filterMode === 'due') {
      return cards.filter((c) => {
        const p = progress[c.id];
        return !p || p.nextReviewAt <= now;
      });
    }
    if (filterMode === 'starred') {
      return cards.filter((c) => bookmarks.includes(c.id));
    }
    if (filterMode === 'all') return cards;
    return cards.filter((c) => c.topicId === filterMode);
  }, [cards, progress, bookmarks, filterMode]);

  const safeIndex = deck.length > 0 ? cursorIndex % deck.length : 0;
  const activeCard = deck[safeIndex] || null;

  const boxCounts = useMemo(() => {
    const counts = [0, 0, 0, 0, 0];
    for (const c of cards) {
      const box = progress[c.id]?.box || 1;
      counts[Math.min(5, Math.max(1, box)) - 1]++;
    }
    return counts;
  }, [cards, progress]);

  const handleRate = (rating: 'hard' | 'good' | 'easy') => {
    if (!activeCard) return;
    onReview(activeCard.id, rating);
    setReviewedInSession((r) => r + 1);
    setFlipped(false);
    if (filterMode !== 'due') {
      setCursorIndex((i) => i + 1);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped && e.key === '1') {
        handleRate('hard');
      } else if (flipped && e.key === '2') {
        handleRate('good');
      } else if (flipped && e.key === '3') {
        handleRate('easy');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <div className="calm-kicker">INTERVALINIS KARTOJIMAS · LEITNERIO SISTEMA</div>
          <h1 style={{ fontSize: 25, fontWeight: 600, marginTop: 6 }}>Išmanios kortelės</h1>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="status-pill mastered">Sesijoje pakartota: {reviewedInSession}</span>
          <select
            value={filterMode}
            onChange={(e) => {
              setFilterMode(e.target.value);
              setCursorIndex(0);
              setFlipped(false);
            }}
            style={{
              padding: '8px 14px',
              borderRadius: 999,
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-card-elevated)',
              fontSize: 13,
              cursor: 'pointer',
            }}
          >
            <option value="due">Šiandien kartoti (pagal algoritmą)</option>
            <option value="all">Visos kortelės ({cards.length})</option>
            <option value="starred">
              Pažymėtos ★ ({cards.filter((c) => bookmarks.includes(c.id)).length})
            </option>
            {topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.number}. {t.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Flashcard Stage */}
      {activeCard ? (
        <div style={{ maxWidth: 760, width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5, color: 'var(--text-muted)' }}>
            <span>
              Kortelė {safeIndex + 1} iš {deck.length} · {activeCard.topicNumber} tema ({activeCard.category})
            </span>
            <span>
              Leitnerio dėžutė: <strong>{progress[activeCard.id]?.box || 1} / 5</strong>
            </span>
          </div>

          <div className="flashcard-scene">
            <div
              className={`flashcard-inner ${flipped ? 'flipped' : ''}`}
              onClick={() => setFlipped((f) => !f)}
              role="button"
              tabIndex={0}
              aria-label="Apversti kortelę"
            >
              {/* Front */}
              <div className="flashcard-face">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="calm-kicker">KLAUSIMAS</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleBookmark(activeCard.id);
                      }}
                      className="btn-ghost"
                      style={{
                        padding: '4px 8px',
                        color: bookmarks.includes(activeCard.id) ? 'var(--status-warning)' : 'var(--text-muted)',
                      }}
                      title="Pažymėti kortelę žvaigždute"
                    >
                      <Star size={15} fill={bookmarks.includes(activeCard.id) ? 'currentColor' : 'none'} />
                    </button>
                    <span className="status-pill unseen">{activeCard.category}</span>
                  </div>
                </div>

                <div style={{ textAlign: 'center', padding: '24px 12px' }}>
                  <h2 style={{ fontSize: 21, fontWeight: 600, lineHeight: 1.45, color: 'var(--text-primary)' }}>
                    <MathText text={activeCard.front} />
                  </h2>
                </div>

                <div style={{ textAlign: 'center', fontSize: 12.5, color: 'var(--text-muted)', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6 }}>
                  <RotateCw size={13} />
                  Paspausk ant kortelės arba <kbd className="mono">Space</kbd>, kad pamatytum atsakymą
                </div>
              </div>

              {/* Back */}
              <div className="flashcard-face flashcard-back">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="calm-kicker" style={{ color: 'var(--sage)' }}>ATSAKYMAS</span>
                  <span className="status-pill mastered">{activeCard.topicNumber} tema</span>
                </div>

                <div style={{ padding: '16px 4px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <p style={{ fontSize: 15.5, lineHeight: 1.65, color: 'var(--text-primary)', whiteSpace: 'pre-line' }}>
                    <MathText text={activeCard.back} />
                  </p>
                  {activeCard.formula && (
                    <div className="formula-box" style={{ whiteSpace: 'pre-wrap' }}>
                      <MathText text={activeCard.formula} />
                    </div>
                  )}
                </div>

                <div style={{ textAlign: 'center', fontSize: 12, color: 'var(--text-muted)' }}>
                  Įvertink, kaip lengvai prisiminei (klavišai 1, 2, 3)
                </div>
              </div>
            </div>
          </div>

          {/* Rating Controls */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap', minHeight: 46 }}>
            {!flipped ? (
              <button className="btn-primary" onClick={() => setFlipped(true)}>
                Rodyti atsakymą
              </button>
            ) : (
              <>
                <button
                  className="btn-secondary"
                  onClick={() => handleRate('hard')}
                  style={{ borderColor: 'var(--status-danger)', color: 'var(--status-danger)' }}
                >
                  1 · Sunku (pakartoti tuoj pat)
                </button>
                <button className="btn-secondary" onClick={() => handleRate('good')}>
                  2 · Vidutiniškai (po 1–3 d.)
                </button>
                <button className="btn-primary" onClick={() => handleRate('easy')}>
                  3 · Lengva (į ilgalaikę atmintį)
                </button>
              </>
            )}
          </div>
        </div>
      ) : (
        <section className="calm-card" style={{ padding: 40, textAlign: 'center', maxWidth: 640, margin: '0 auto' }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: '50%',
              background: 'var(--status-success-bg)',
              color: 'var(--status-success)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 14px',
            }}
          >
            <CheckCircle2 size={26} />
          </div>
          <h2 style={{ fontSize: 20, fontWeight: 600 }}>Šiandienos kortelės pakartotos!</h2>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 8, lineHeight: 1.6 }}>
            Visos kortelės sudėtos į atitinkamas Leitnerio dėžutes ir sugrįš tik tada, kai reikės jas atnaujinti.
          </p>
          <button
            className="btn-primary"
            style={{ marginTop: 18 }}
            onClick={() => {
              setFilterMode('all');
              setCursorIndex(0);
            }}
          >
            <Sparkles size={15} />
            Kartoti visas {cards.length} korteles dar kartą
          </button>
        </section>
      )}

      {/* Leitner Memory Distribution */}
      <section className="calm-card" style={{ padding: 22 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
          <Layers size={16} style={{ color: 'var(--sage)' }} />
          <span className="calm-kicker">ATMINTIES DĖŽUČIŲ PASISKIRSTYMAS (LEITNER)</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 10 }}>
          {boxCounts.map((count, idx) => {
            const labels = ['1 · Naujos / Sunkios', '2 · Mokomasi', '3 · Pažįstamos', '4 · Tvirtos', '5 · Ilgalaikė'];
            const pct = Math.round((count / cards.length) * 100);
            return (
              <div
                key={idx}
                style={{
                  padding: 12,
                  borderRadius: 14,
                  background: 'var(--bg-card-elevated)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{labels[idx]}</div>
                <div className="mono" style={{ fontSize: 20, fontWeight: 600, marginTop: 4 }}>
                  {count}
                </div>
                <div className="calm-progress-track" style={{ height: 6, marginTop: 8 }}>
                  <div className="calm-progress-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
