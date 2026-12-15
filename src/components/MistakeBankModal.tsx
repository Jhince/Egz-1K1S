import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Eye, X, XCircle } from 'lucide-react';
import type { MistakeItem } from '../types/study';

interface MistakeBankModalProps {
  mistakes: MistakeItem[];
  onResolve: (id: string, correct: boolean) => void;
  onClose: () => void;
}

export const MistakeBankModal: React.FC<MistakeBankModalProps> = ({
  mistakes,
  onResolve,
  onClose,
}) => {
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(18, 22, 19, 0.5)',
        backdropFilter: 'blur(6px)',
        zIndex: 90,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
      onClick={onClose}
    >
      <div
        className="calm-card animate-in"
        style={{
          maxWidth: 680,
          width: '100%',
          maxHeight: '85vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: '22px 26px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <div className="calm-kicker">KLAIDŲ BANKAS · SILPNOSIOS VIETOS</div>
            <h2 style={{ fontSize: 19, fontWeight: 600, marginTop: 4 }}>
              Ištaisyk 2 kartus iš eilės, kad klaida dingtų ({mistakes.length})
            </h2>
          </div>
          <button className="btn-ghost" onClick={onClose} style={{ padding: 6 }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '20px 26px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {mistakes.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 12px' }}>
              <CheckCircle2 size={32} style={{ color: 'var(--status-success)', marginBottom: 10 }} />
              <div style={{ fontSize: 16, fontWeight: 600 }}>Klaidų bankas tuščias!</div>
              <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 6 }}>
                Puikus darbas — visas ankstesnes klaidas jau ištaisei.
              </p>
            </div>
          ) : (
            mistakes.map((m) => {
              const revealed = !!revealedIds[m.id];
              return (
                <div
                  key={m.id}
                  style={{
                    padding: 18,
                    borderRadius: 16,
                    background: 'var(--bg-card-elevated)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span className="status-pill danger">
                      <AlertCircle size={12} />
                      {m.kind === 'practical' ? 'Praktika' : 'Teorija'} · Pažanga: {m.consecutiveCorrect}/2
                    </span>
                  </div>

                  <div style={{ fontSize: 14.5, fontWeight: 600, marginTop: 10, lineHeight: 1.5 }}>{m.prompt}</div>

                  {!revealed ? (
                    <button
                      className="btn-secondary"
                      style={{ marginTop: 12, padding: '7px 14px', fontSize: 13 }}
                      onClick={() => setRevealedIds((p) => ({ ...p, [m.id]: true }))}
                    >
                      <Eye size={14} />
                      Prisiminiau — rodyti atsakymą
                    </button>
                  ) : (
                    <div className="animate-in" style={{ marginTop: 12 }}>
                      <div className="formula-box" style={{ fontSize: 13 }}>
                        <strong>Teisingas atsakymas:</strong> {m.expectedAnswer}
                      </div>
                      <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 8, lineHeight: 1.55 }}>
                        {m.explanation}
                      </p>
                      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                        <button
                          className="btn-primary"
                          style={{ padding: '7px 14px', fontSize: 12.5 }}
                          onClick={() => {
                            onResolve(m.id, true);
                            setRevealedIds((p) => ({ ...p, [m.id]: false }));
                          }}
                        >
                          <CheckCircle2 size={14} />
                          Žinojau (+1/2)
                        </button>
                        <button
                          className="btn-secondary"
                          style={{ padding: '7px 14px', fontSize: 12.5 }}
                          onClick={() => {
                            onResolve(m.id, false);
                            setRevealedIds((p) => ({ ...p, [m.id]: false }));
                          }}
                        >
                          <XCircle size={14} />
                          Dar pamiršau (atstatyti)
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
