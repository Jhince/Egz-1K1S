import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Calculator,
  Calendar,
  ChevronDown,
  Clock,
  GraduationCap,
  Home,
  Layers,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Search,
  Sun,
  Wrench,
  X,
} from 'lucide-react';
import type { ScreenId, SubjectInfo } from '../types/study';

interface TopHeaderProps {
  subjects: SubjectInfo[];
  activeSubject: SubjectInfo;
  onSelectSubject: (id: string) => void;
  activeScreen: ScreenId;
  onSelectScreen: (screen: ScreenId) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onOpenTools: () => void;
  onTimerCompleteMinutes: (mins: number) => void;
  externalTimerTrigger?: { durationMin: number; nonce: number } | null;
}

const NAV_ITEMS: { id: ScreenId; label: string; icon: React.ComponentType<{ size?: number; strokeWidth?: number }> }[] = [
  { id: 'dashboard', label: 'Apžvalga', icon: Home },
  { id: 'topics', label: 'Temos', icon: BookOpen },
  { id: 'practice', label: 'Praktika', icon: Calculator },
  { id: 'flashcards', label: 'Kortelės', icon: Layers },
  { id: 'exam', label: 'Egzaminas', icon: GraduationCap },
];

export const TopHeader: React.FC<TopHeaderProps> = ({
  subjects,
  activeSubject,
  onSelectSubject,
  activeScreen,
  onSelectScreen,
  theme,
  onToggleTheme,
  onOpenSearch,
  onOpenTools,
  onTimerCompleteMinutes,
  externalTimerTrigger,
}) => {
  const [subjectDropdownOpen, setSubjectDropdownOpen] = useState(false);
  const [addSubjectModalOpen, setAddSubjectModalOpen] = useState(false);

  // Calm Pomodoro / 10-min Sprint timer
  const [timerModeMin, setTimerModeMin] = useState<number>(10);
  const [secondsLeft, setSecondsLeft] = useState<number>(10 * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [timerPopover, setTimerPopover] = useState<boolean>(false);

  useEffect(() => {
    if (externalTimerTrigger) {
      setTimerModeMin(externalTimerTrigger.durationMin);
      setSecondsLeft(externalTimerTrigger.durationMin * 60);
      setTimerRunning(true);
    }
  }, [externalTimerTrigger]);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          onTimerCompleteMinutes(timerModeMin);
          return timerModeMin * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning, timerModeMin, onTimerCompleteMinutes]);

  const formatClock = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const switchTimerMode = (mins: number) => {
    setTimerModeMin(mins);
    setSecondsLeft(mins * 60);
    setTimerRunning(false);
  };

  return (
    <>
      <header className="top-header">
        <div className="top-header-inner">
          {/* Left: Brand & Subject Switcher */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, position: 'relative', flexShrink: 0 }}>
            <button
              onClick={() => onSelectScreen('dashboard')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 9,
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: 0,
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  background: 'var(--sage)',
                  color: 'var(--text-on-sage)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 600,
                  fontSize: 14.5,
                  letterSpacing: '-0.02em',
                  flexShrink: 0,
                }}
              >
                P
              </div>
              <div style={{ textAlign: 'left', lineHeight: 1.15, whiteSpace: 'nowrap' }}>
                <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '0.11em', textTransform: 'uppercase' }}>
                  PASIRUOŠK
                </div>
                <div style={{ fontSize: 10.5, color: 'var(--text-muted)', letterSpacing: '0.03em' }}>
                  Egzaminų studija · 1 kursas
                </div>
              </div>
            </button>

            <div style={{ width: 1, height: 24, background: 'var(--border-subtle)', flexShrink: 0 }} />

            {/* Subject Switcher Pill */}
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setSubjectDropdownOpen((v) => !v)}
                className="btn-secondary"
                style={{ padding: '6px 11px', fontSize: 12.5, gap: 6 }}
                aria-label="Perjungti mokomąjį dalyką"
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: 'var(--sage)',
                    display: 'inline-block',
                  }}
                />
                <span style={{ fontWeight: 500, whiteSpace: 'nowrap' }}>{activeSubject.shortName}</span>
                <ChevronDown size={14} strokeWidth={1.8} style={{ color: 'var(--text-muted)' }} />
              </button>

              {subjectDropdownOpen && (
                <div
                  className="calm-card animate-in"
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 8px)',
                    left: 0,
                    minWidth: 290,
                    padding: 10,
                    zIndex: 60,
                  }}
                >
                  <div className="calm-kicker" style={{ padding: '6px 10px 8px' }}>
                    PERJUNGTI MOKOMĄJĮ DALYKĄ ({subjects.length})
                  </div>
                  {subjects.map((sub) => (
                    <button
                      key={sub.id}
                      onClick={() => {
                        onSelectSubject(sub.id);
                        setSubjectDropdownOpen(false);
                      }}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 12px',
                        borderRadius: 12,
                        border: 'none',
                        background: sub.id === activeSubject.id ? 'var(--sage-soft)' : 'transparent',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-primary)' }}>{sub.name}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                          {sub.examDateLabel} · {sub.code}
                        </div>
                      </div>
                      <span
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          background: sub.id === activeSubject.id ? 'var(--sage)' : 'transparent',
                          flexShrink: 0,
                        }}
                      />
                    </button>
                  ))}

                  <div style={{ height: 1, background: 'var(--border-subtle)', margin: '8px 0' }} />

                  <button
                    onClick={() => {
                      setSubjectDropdownOpen(false);
                      setAddSubjectModalOpen(true);
                    }}
                    className="btn-ghost"
                    style={{ width: '100%', justifyContent: 'flex-start', padding: '9px 12px', color: 'var(--sage)' }}
                  >
                    <Calendar size={15} />
                    Visas sesijos tvarkaraštis
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Center: CALM / KIT Segmented Navigation Tabs */}
          <nav className="segmented-tabs desktop-nav-tabs" aria-label="Pagrindinė navigacija">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectScreen(item.id)}
                  className={`segmented-tab ${isActive ? 'active' : ''}`}
                >
                  <Icon size={15} strokeWidth={1.85} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right: Quick Search, Tools/PDF, Pomodoro Timer & Calm Dark Mode Toggle */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, position: 'relative', flexShrink: 0 }}>
            <button
              onClick={onOpenSearch}
              className="btn-secondary"
              style={{ padding: '6px 9px', fontSize: 12, gap: 4 }}
              title="Greita paieška per visus 5 dalykus (Ctrl+K)"
              aria-label="Globali paieška"
            >
              <Search size={13.5} strokeWidth={1.9} />
              <span className="mono" style={{ fontSize: 10, opacity: 0.72 }}>⌘K</span>
            </button>

            <button
              onClick={onOpenTools}
              className="btn-secondary"
              style={{ padding: '6px 8px', fontSize: 12 }}
              title="Formulių lapas (PDF), 10↔2↔16 skaičiuotuvas ir progreso kopija"
              aria-label="Įrankiai ir formulių lapas"
            >
              <Wrench size={13.5} strokeWidth={1.9} />
            </button>

            {/* Compact Focus Timer Pill */}
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setTimerPopover((v) => !v)}
                className="btn-secondary"
                style={{
                  padding: '6px 10px',
                  fontSize: 12.5,
                  gap: 6,
                  borderColor: timerRunning ? 'var(--sage)' : undefined,
                  background: timerRunning ? 'var(--sage-soft)' : undefined,
                }}
                title="Mokymosi laikmatis (Sprintas / Pomodoro)"
              >
                <Clock size={14} strokeWidth={1.8} style={{ color: 'var(--sage)' }} />
                <span className="mono" style={{ fontWeight: 600, fontSize: 12.5 }}>
                  {formatClock(secondsLeft)}
                </span>
              </button>

              {timerPopover && (
                <div
                  className="calm-card animate-in"
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 10px)',
                    right: 0,
                    width: 260,
                    padding: 16,
                    zIndex: 60,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <span className="calm-kicker">FOKUSO LAIKMATIS</span>
                    <button
                      onClick={() => setTimerPopover(false)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                    >
                      <X size={15} />
                    </button>
                  </div>

                  <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
                    {[10, 25, 45].map((m) => (
                      <button
                        key={m}
                        onClick={() => switchTimerMode(m)}
                        className={timerModeMin === m ? 'btn-primary' : 'btn-secondary'}
                        style={{ flex: 1, padding: '6px 0', fontSize: 12 }}
                      >
                        {m} min
                      </button>
                    ))}
                  </div>

                  <div
                    className="mono"
                    style={{
                      fontSize: 32,
                      fontWeight: 600,
                      textAlign: 'center',
                      padding: '8px 0 14px',
                      letterSpacing: '0.03em',
                    }}
                  >
                    {formatClock(secondsLeft)}
                  </div>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      onClick={() => setTimerRunning((r) => !r)}
                      className="btn-primary"
                      style={{ flex: 1, padding: '8px 14px', fontSize: 13 }}
                    >
                      {timerRunning ? <Pause size={14} /> : <Play size={14} />}
                      {timerRunning ? 'Pauzė' : 'Pradėti'}
                    </button>
                    <button
                      onClick={() => {
                        setTimerRunning(false);
                        setSecondsLeft(timerModeMin * 60);
                      }}
                      className="btn-secondary"
                      style={{ padding: '8px 11px' }}
                      title="Atstatyti"
                    >
                      <RotateCcw size={14} />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* CALM / KIT Toggle Switch for Dark Mode */}
            <button
              onClick={onToggleTheme}
              className={`calm-toggle ${theme === 'dark' ? 'on' : ''}`}
              aria-label={theme === 'dark' ? 'Perjungti į šviesų režimą' : 'Perjungti į tamsų režimą'}
              title={theme === 'dark' ? 'Šviesus režimas' : 'Tamsus režimas'}
            >
              <span className="calm-toggle-thumb">
                {theme === 'dark' ? <Moon size={11} strokeWidth={2.2} /> : <Sun size={11} strokeWidth={2.2} />}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Nav (CALM / KIT #10) */}
      <nav className="mobile-bottom-nav" aria-label="Mobilioji navigacija">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeScreen === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectScreen(item.id)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
                border: 'none',
                background: 'none',
                cursor: 'pointer',
                color: isActive ? 'var(--sage)' : 'var(--text-muted)',
                fontSize: 11,
                fontWeight: isActive ? 600 : 500,
                padding: '4px 8px',
              }}
            >
              <Icon size={18} strokeWidth={isActive ? 2.2 : 1.7} />
              <span>{item.label}</span>
              <span
                style={{
                  width: 4,
                  height: 4,
                  borderRadius: '50%',
                  background: isActive ? 'var(--sage)' : 'transparent',
                }}
              />
            </button>
          );
        })}
      </nav>

      {/* Add Subject / Session Schedule Modal */}
      {addSubjectModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(18, 22, 19, 0.48)',
            backdropFilter: 'blur(6px)',
            zIndex: 80,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
          onClick={() => setAddSubjectModalOpen(false)}
        >
          <div
            className="calm-card animate-in"
            style={{ maxWidth: 620, width: '100%', padding: 28 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div>
                <div className="calm-kicker">SESIJOS TVARKARAŠTIS · VISI 5 DALYKAI AKTYVŪS</div>
                <h2 style={{ fontSize: 20, fontWeight: 600, marginTop: 6 }}>Tavo sausio egzaminų tvarkaraštis</h2>
              </div>
              <button
                onClick={() => setAddSubjectModalOpen(false)}
                className="btn-ghost"
                style={{ padding: 6 }}
              >
                <X size={18} />
              </button>
            </div>

            <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 18 }}>
              Visi 5 dalykai jau paruošti su konspektais, praktikos treniruokliais, kortelėmis ir egzamino analize.
              Paspausk ant bet kurios eilutės, kad iškart perjungtum dalyką!
            </p>

            <div className="study-table-wrap">
              <table className="study-table">
                <thead>
                  <tr>
                    <th>Dalykas</th>
                    <th>Kodas</th>
                    <th>Egzaminas</th>
                    <th>Vieta</th>
                  </tr>
                </thead>
                <tbody>
                  {subjects.map((sub) => (
                    <tr
                      key={sub.id}
                      onClick={() => {
                        onSelectSubject(sub.id);
                        setAddSubjectModalOpen(false);
                      }}
                      style={{
                        cursor: 'pointer',
                        background: sub.id === activeSubject.id ? 'var(--sage-soft)' : undefined,
                      }}
                    >
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{sub.name}</div>
                        <div style={{ fontSize: 11.5, color: sub.id === activeSubject.id ? 'var(--sage)' : 'var(--text-muted)' }}>
                          {sub.credits} kr.
                        </div>
                      </td>
                      <td className="mono" style={{ fontSize: 12 }}>{sub.code}</td>
                      <td className="mono" style={{ fontSize: 12.5 }}>{sub.examDateLabel}</td>
                      <td>{sub.examRoom || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
              <button className="btn-primary" onClick={() => setAddSubjectModalOpen(false)}>
                Supratau
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
