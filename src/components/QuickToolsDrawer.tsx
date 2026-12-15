import React, { useState } from 'react';
import { Calculator, Check, Download, Printer, Upload, X } from 'lucide-react';
import type { SubjectInfo } from '../types/study';
import { MathText } from './MathText';

interface QuickToolsDrawerProps {
  activeSubject: SubjectInfo;
  onExportJson: () => string;
  onImportJson: (raw: string) => boolean;
  onClose: () => void;
}

export const QuickToolsDrawer: React.FC<QuickToolsDrawerProps> = ({
  activeSubject,
  onExportJson,
  onImportJson,
  onClose,
}) => {
  const [tab, setTab] = useState<'print' | 'calc' | 'backup'>('print');
  const [decInput, setDecInput] = useState('27');
  const [scratch, setScratch] = useState('');
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const parsedNum = Number.parseInt(decInput, 10);
  const validNum = !Number.isNaN(parsedNum) && Math.abs(parsedNum) <= 65535;
  const bin8 = validNum && parsedNum >= -128 && parsedNum <= 127
    ? ((parsedNum >>> 0) & 0xff).toString(2).padStart(8, '0').replace(/(.{4})/g, '$1 ').trim()
    : 'netelpa [-128; 127]';
  const bin16 = validNum && parsedNum >= -32768 && parsedNum <= 32767
    ? ((parsedNum >>> 0) & 0xffff).toString(2).padStart(16, '0').replace(/(.{4})/g, '$1 ').trim()
    : 'netelpa [-32768; 32767]';
  const hexVal = validNum
    ? (parsedNum < 0 ? '-' : '') + Math.abs(parsedNum).toString(16).toUpperCase()
    : '–';

  const handleDownloadJson = () => {
    const data = onExportJson();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pasiruosk-progresas-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUploadJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportJson(String(reader.result || ''));
      setImportStatus(ok ? 'Progresas sėkmingai atkurtas!' : 'Neteisingas JSON failo formatas.');
    };
    reader.readAsText(file);
  };

  return (
    <div
      className="no-print-backdrop"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(18, 22, 19, 0.5)',
        backdropFilter: 'blur(6px)',
        zIndex: 95,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
      onClick={onClose}
    >
      <div
        className="calm-card animate-in print-sheet-container"
        style={{
          maxWidth: 780,
          width: '100%',
          maxHeight: '88vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header (hidden on print) */}
        <div
          className="no-print"
          style={{
            padding: '18px 24px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div className="segmented-tabs">
            <button
              className={`segmented-tab ${tab === 'print' ? 'active' : ''}`}
              onClick={() => setTab('print')}
            >
              <Printer size={14} />
              Formulių lapas (PDF)
            </button>
            <button
              className={`segmented-tab ${tab === 'calc' ? 'active' : ''}`}
              onClick={() => setTab('calc')}
            >
              <Calculator size={14} />
              10↔2↔16 & Juodraštis
            </button>
            <button
              className={`segmented-tab ${tab === 'backup' ? 'active' : ''}`}
              onClick={() => setTab('backup')}
            >
              <Download size={14} />
              Progreso kopija
            </button>
          </div>

          <button className="btn-ghost" onClick={onClose} style={{ padding: 6 }}>
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '22px 26px', overflowY: 'auto' }}>
          {tab === 'print' && (
            <div className="printable-formula-sheet">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, gap: 12 }}>
                <div>
                  <div className="calm-kicker">
                    {activeSubject.code} · EGZAMINAS {activeSubject.examDateLabel}
                  </div>
                  <h2 style={{ fontSize: 20, fontWeight: 600, marginTop: 4 }}>
                    {activeSubject.name} — Formulių ir taisyklių lapas
                  </h2>
                </div>
                <button className="btn-primary no-print" onClick={() => window.print()}>
                  <Printer size={15} />
                  Spausdinti / PDF
                </button>
              </div>

              {activeSubject.cheatSheetBlocks && activeSubject.cheatSheetBlocks.length > 0 ? (
                <div className="grid-2 print-grid-2" style={{ gap: 14 }}>
                  {activeSubject.cheatSheetBlocks.map((blk, i) => (
                    <div key={i} className="formula-box" style={{ whiteSpace: 'pre-wrap', fontSize: 12.5 }}>
                      <strong><MathText text={blk.title} /></strong>
                      {'\n'}
                      <MathText text={blk.content} />
                    </div>
                  ))}
                </div>
              ) : null}

              <div className="calm-kicker" style={{ marginTop: 20, marginBottom: 10 }}>
                PAGRINDINĖS FORMULĖS IR APIBRĖŽIMAI IŠ TEMŲ
              </div>
              <div className="grid-2 print-grid-2" style={{ gap: 12 }}>
                {activeSubject.topics.map((t) => {
                  const formulas = t.sections.filter((s) => s.formula).map((s) => s.formula!);
                  return (
                    <div
                      key={t.id}
                      style={{
                        padding: 13,
                        borderRadius: 12,
                        border: '1px solid var(--border-subtle)',
                        background: 'var(--bg-card-elevated)',
                        fontSize: 12.5,
                      }}
                    >
                      <div style={{ fontWeight: 600, marginBottom: 5 }}>
                        {t.number}. {t.title}
                      </div>
                      {formulas.length > 0 ? (
                        <div className="mono" style={{ whiteSpace: 'pre-wrap', lineHeight: 1.65 }}>
                          <MathText text={formulas.join('\n')} />
                        </div>
                      ) : (
                        <div style={{ color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                          <MathText text={t.shortSummary} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'calc' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <div className="calm-kicker">GREITAS 10 ↔ 2 ↔ 16 SKAIČIUOTUVAS (IT IR KG)</div>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                  Įvesk teigiamą arba neigiamą sveikąjį skaičių — iškart matysi 8 bitų baitą, 16 bitų žodį (papildomu kodu neigiamiems!) ir 16-tainę reikšmę.
                </p>
              </div>

              <div className="calm-input-wrap" style={{ maxWidth: 280 }}>
                <input
                  type="text"
                  className="mono"
                  value={decInput}
                  onChange={(e) => setDecInput(e.target.value)}
                  placeholder="Pvz.: -27 arba 140"
                />
              </div>

              <div className="grid-3" style={{ gap: 12 }}>
                <div className="formula-box">
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Šešioliktainis (16)</div>
                  <div style={{ fontSize: 16, fontWeight: 600, marginTop: 4 }}>{hexVal}</div>
                </div>
                <div className="formula-box">
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Baitas (8 bitai)</div>
                  <div style={{ fontSize: 15, fontWeight: 600, marginTop: 4 }}>{bin8}</div>
                </div>
                <div className="formula-box">
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Žodis (16 bitų)</div>
                  <div style={{ fontSize: 14, fontWeight: 600, marginTop: 4 }}>{bin16}</div>
                </div>
              </div>

              <div>
                <div className="calm-kicker" style={{ marginBottom: 8 }}>JUODRAŠTIS SKAIČIAVIMAMS</div>
                <textarea
                  rows={5}
                  className="mono"
                  value={scratch}
                  onChange={(e) => setScratch(e.target.value)}
                  placeholder="Čia gali pasirašyti tarpinius žingsnius, Būlio sandaugas ar keitinius..."
                  style={{
                    width: '100%',
                    padding: 14,
                    borderRadius: 14,
                    border: '1px solid var(--border-subtle)',
                    background: 'var(--bg-input)',
                    fontSize: 13.5,
                    lineHeight: 1.6,
                  }}
                />
              </div>
            </div>
          )}

          {tab === 'backup' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <div className="calm-kicker">ATSARGINĖ PROGRESO KOPIJA (JSON)</div>
                <h3 style={{ fontSize: 18, fontWeight: 600, marginTop: 4 }}>Išsaugok arba perkelk savo progresą</h3>
                <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 6, lineHeight: 1.6 }}>
                  Visi tavo išmokti temų statusai, Leitnerio kortelės, pastabos, žvaigždutės, klaidų bankas ir XP saugomi
                  naršyklėje. Čia gali atsisiųsti atsarginę kopiją arba ją atkurti kitame kompiuteryje.
                </p>
              </div>

              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <button className="btn-primary" onClick={handleDownloadJson}>
                  <Download size={15} />
                  Atsisiųsti progreso kopiją (.json)
                </button>
                <label className="btn-secondary" style={{ cursor: 'pointer' }}>
                  <Upload size={15} />
                  Atkurti iš .json failo
                  <input type="file" accept=".json" onChange={handleUploadJson} style={{ display: 'none' }} />
                </label>
              </div>

              {importStatus && (
                <div className="calm-banner">
                  <div className="calm-banner-icon">
                    <Check size={15} />
                  </div>
                  <div style={{ fontSize: 13.5 }}>{importStatus}</div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
