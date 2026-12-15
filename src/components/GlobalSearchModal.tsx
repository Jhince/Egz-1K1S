import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Layers, Search, ShieldAlert, X } from 'lucide-react';
import type { ScreenId, SubjectInfo } from '../types/study';
import { MathText } from './MathText';

interface SearchResult {
  id: string;
  subjectId: string;
  subjectShort: string;
  kind: 'topic' | 'flashcard' | 'trap';
  title: string;
  snippet: string;
  targetScreen: ScreenId;
  topicId?: string;
}

interface GlobalSearchModalProps {
  subjects: SubjectInfo[];
  onJump: (subjectId: string, screen: ScreenId, topicId?: string, examTab?: 'intel') => void;
  onClose: () => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  subjects,
  onJump,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const allEntries = useMemo<SearchResult[]>(() => {
    const out: SearchResult[] = [];
    for (const sub of subjects) {
      for (const t of sub.topics) {
        const body = t.sections.map((s) => `${s.heading} ${s.summary} ${s.keyPoints.join(' ')} ${s.formula || ''}`).join(' ');
        out.push({
          id: `t-${t.id}`,
          subjectId: sub.id,
          subjectShort: sub.shortName,
          kind: 'topic',
          title: `${t.number}. ${t.title}`,
          snippet: t.shortSummary + ' ' + body.slice(0, 180),
          targetScreen: 'topics',
          topicId: t.id,
        });
      }
      for (const fc of sub.flashcards) {
        out.push({
          id: `fc-${fc.id}`,
          subjectId: sub.id,
          subjectShort: sub.shortName,
          kind: 'flashcard',
          title: fc.front,
          snippet: fc.back,
          targetScreen: 'flashcards',
        });
      }
      for (const trap of sub.trapAlerts || []) {
        out.push({
          id: `tr-${trap.id}`,
          subjectId: sub.id,
          subjectShort: sub.shortName,
          kind: 'trap',
          title: trap.title,
          snippet: trap.verified2026,
          targetScreen: 'exam',
        });
      }
    }
    return out;
  }, [subjects]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allEntries.slice(0, 10);
    return allEntries
      .filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.snippet.toLowerCase().includes(q) ||
          e.subjectShort.toLowerCase().includes(q)
      )
      .slice(0, 14);
  }, [allEntries, query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  const handleSelect = (item: SearchResult) => {
    onJump(item.subjectId, item.targetScreen, item.topicId, item.kind === 'trap' ? 'intel' : undefined);
    onClose();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIdx((i) => Math.min(results.length - 1, i + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'Enter' && results[activeIdx]) {
        e.preventDefault();
        handleSelect(results[activeIdx]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(18, 22, 19, 0.52)',
        backdropFilter: 'blur(6px)',
        zIndex: 100,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        padding: '10vh 18px 24px',
      }}
      onClick={onClose}
    >
      <div
        className="calm-card animate-in"
        style={{
          maxWidth: 680,
          width: '100%',
          maxHeight: '76vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '16px 20px',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <Search size={18} style={{ color: 'var(--sage)', flexShrink: 0 }} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ieškok visuose 5 dalykuose: pvz., Leibnico, R4, Phong, bijekcija, ats.txt..."
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              background: 'transparent',
              fontSize: 15,
              color: 'var(--text-primary)',
            }}
          />
          <button className="btn-ghost" onClick={onClose} style={{ padding: 5 }}>
            <X size={17} />
          </button>
        </div>

        <div style={{ overflowY: 'auto', padding: 10, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {results.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '28px 16px', color: 'var(--text-muted)', fontSize: 13.5 }}>
              Nieko nerasta pagal „{query}“. Pabandyk trumpesnį raktinį žodį.
            </div>
          ) : (
            results.map((r, idx) => (
              <button
                key={r.id}
                onClick={() => handleSelect(r)}
                onMouseEnter={() => setActiveIdx(idx)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '11px 14px',
                  borderRadius: 12,
                  border: 'none',
                  background: idx === activeIdx ? 'var(--sage-soft)' : 'transparent',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 12,
                }}
              >
                <div style={{ marginTop: 2, color: 'var(--sage)', flexShrink: 0 }}>
                  {r.kind === 'topic' && <BookOpen size={15} />}
                  {r.kind === 'flashcard' && <Layers size={15} />}
                  {r.kind === 'trap' && <ShieldAlert size={15} />}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 13.8, fontWeight: 600, color: 'var(--text-primary)' }}>
                      <MathText text={r.title} />
                    </span>
                    <span className="status-pill unseen" style={{ fontSize: 10.5, flexShrink: 0 }}>
                      {r.subjectShort}
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: 12.2,
                      color: 'var(--text-secondary)',
                      marginTop: 3,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <MathText text={r.snippet.slice(0, 120)} />
                  </div>
                </div>
              </button>
            ))
          )}
        </div>

        <div
          style={{
            padding: '10px 18px',
            borderTop: '1px solid var(--border-subtle)',
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 11.5,
            color: 'var(--text-muted)',
          }}
        >
          <span>↑↓ judėti · Enter atidaryti · Esc uždaryti</span>
          <span>Rasta: {results.length}</span>
        </div>
      </div>
    </div>
  );
};
