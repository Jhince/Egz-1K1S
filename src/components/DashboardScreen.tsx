import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  Calendar,
  Check,
  CheckCircle2,
  Flame,
  Layers,
  MapPin,
  Pencil,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react';
import type { ScreenId, StudyProgressState, SubjectInfo } from '../types/study';
import { ALL_PRACTICAL_TYPES, PRACTICAL_TYPE_META } from '../engine/practicalGenerator';

interface DashboardScreenProps {
  subjects: SubjectInfo[];
  subject: SubjectInfo;
  state: StudyProgressState;
  hasCustomExamDate?: boolean;
  onSetCustomExamDate: (subjectId: string, iso: string, room?: string) => void;
  onResetCustomExamDate: (subjectId: string) => void;
  onSelectSubject: (id: string) => void;
  onNavigate: (screen: ScreenId, topicId?: string) => void;
  onStartSprint: () => void;
  onOpenMistakes: () => void;
  onOpenExamIntel: () => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  subjects,
  subject,
  state,
  hasCustomExamDate = false,
  onSetCustomExamDate,
  onResetCustomExamDate,
  onSelectSubject,
  onNavigate,
  onStartSprint,
  onOpenMistakes,
  onOpenExamIntel,
}) => {
  const [editingDate, setEditingDate] = useState(false);
  const [draftDateTime, setDraftDateTime] = useState(subject.examDateIso.slice(0, 16));
  const [draftRoom, setDraftRoom] = useState(subject.examRoom || '');

  useEffect(() => {
    setEditingDate(false);
    setDraftDateTime(subject.examDateIso.slice(0, 16));
    setDraftRoom(subject.examRoom || '');
  }, [subject.id, subject.examDateIso, subject.examRoom]);

  const handleSaveExamTime = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftDateTime) return;
    onSetCustomExamDate(subject.id, draftDateTime, draftRoom);
    setEditingDate(false);
  };
  // Days left until IT exam (2027-01-05 13:00)
  const countdown = useMemo(() => {
    const target = new Date(subject.examDateIso).getTime();
    const now = Date.now();
    const diffMs = Math.max(0, target - now);
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    return { days, hours };
  }, [subject.examDateIso]);

  // Theory readiness: mastered = 1, review = 0.45, unseen = 0
  const theoryMetrics = useMemo(() => {
    let mastered = 0;
    let review = 0;
    let score = 0;
    for (const t of subject.topics) {
      const st = state.topicStatus[t.id] || 'unseen';
      if (st === 'mastered') {
        mastered++;
        score += 1;
      } else if (st === 'review') {
        review++;
        score += 0.45;
      }
    }
    const percent = Math.round((score / subject.topics.length) * 100);
    return { mastered, review, total: subject.topics.length, percent };
  }, [subject.topics, state.topicStatus]);

  // Practical readiness (IT uses 8 binary types; other subjects use subjectPracticeStats)
  const practicalMetrics = useMemo(() => {
    if (subject.practiceKind === 'it_binary') {
      let totalTypesMastered = 0;
      let combinedScore = 0;
      let totalSolved = 0;
      let weakestType = ALL_PRACTICAL_TYPES[0];
      let weakestScore = 2;

      for (const t of ALL_PRACTICAL_TYPES) {
        const st = state.practicalStats[t];
        totalSolved += st.correct;
        const acc = st.attempts > 0 ? st.correct / st.attempts : 0;
        const volumeFactor = Math.min(1, st.correct / 3);
        const typeReadiness = acc * volumeFactor;
        combinedScore += typeReadiness;
        if (typeReadiness >= 0.75) totalTypesMastered++;
        if (typeReadiness < weakestScore) {
          weakestScore = typeReadiness;
          weakestType = t;
        }
      }
      return {
        percent: Math.round((combinedScore / ALL_PRACTICAL_TYPES.length) * 100),
        subtitle: `${totalTypesMastered}/8 užduočių tipų įvaldyta`,
        totalSolved,
        weakestLabel: PRACTICAL_TYPE_META[weakestType].fullTitle,
        weakestRule: PRACTICAL_TYPE_META[weakestType].ruleSummary,
      };
    }

    const st = state.subjectPracticeStats[subject.id] || { attempts: 0, correct: 0, bestStreak: 0 };
    const acc = st.attempts > 0 ? st.correct / st.attempts : 0;
    const volume = Math.min(1, st.correct / 10);
    const percent = Math.round(acc * volume * 100);
    return {
      percent,
      subtitle: `${st.correct}/${st.attempts} teisingai (serija: ${st.bestStreak})`,
      totalSolved: st.correct,
      weakestLabel: subject.practiceSubtitle,
      weakestRule: 'Spręsk praktines užduotis ir naudokis formulių atmintine.',
    };
  }, [state.practicalStats, state.subjectPracticeStats, subject]);

  // Flashcards due now
  const dueFlashcardsCount = useMemo(() => {
    const now = Date.now();
    return subject.flashcards.filter((fc) => {
      const p = state.flashcardProgress[fc.id];
      return !p || p.nextReviewAt <= now;
    }).length;
  }, [subject.flashcards, state.flashcardProgress]);

  // Smart recommendation for "Ką mokytis šiandien?"
  const recommendation = useMemo(() => {
    const subjectMistakes = state.mistakes.filter((m) => m.subjectId === subject.id);
    if (subjectMistakes.length >= 3) {
      return {
        kicker: 'PRIORITETAS · KLAIDŲ BANKAS',
        title: `Ištaisyk ${subjectMistakes.length} silpnąsias vietas`,
        description: 'Kiekviena klaida dingsta tik ją teisingai išsprendus 2 kartus iš eilės. Greičiausias kelias pakelti egzamino balą.',
        actionLabel: 'Atidaryti klaidų banką',
        onClick: onOpenMistakes,
      };
    }

    const reviewTopic = subject.topics.find((t) => state.topicStatus[t.id] === 'review');
    if (reviewTopic) {
      return {
        kicker: `REIKIA KARTOTI · ${reviewTopic.number} TEMA`,
        title: reviewTopic.title,
        description: reviewTopic.shortSummary,
        actionLabel: 'Kartoti temą',
        onClick: () => onNavigate('topics', reviewTopic.id),
      };
    }

    if (practicalMetrics.percent < 50) {
      return {
        kicker: 'GARANTUOTI EGZAMINO TAŠKAI · PRAKTIKA',
        title: `Pasitreniruok: ${practicalMetrics.weakestLabel}`,
        description: practicalMetrics.weakestRule,
        actionLabel: 'Pradėti praktiką',
        onClick: () => onNavigate('practice'),
      };
    }

    const nextUnseen = subject.topics.find((t) => !state.topicStatus[t.id] || state.topicStatus[t.id] === 'unseen');
    if (nextUnseen) {
      return {
        kicker: `KITAS ŽINGSNIS · ${nextUnseen.number} TEMA`,
        title: nextUnseen.title,
        description: nextUnseen.shortSummary,
        actionLabel: 'Mokytis temą',
        onClick: () => onNavigate('topics', nextUnseen.id),
      };
    }

    return {
      kicker: 'EGZAMINO SIMULIACIJA',
      title: 'Laikas pasitikrinti Moodle režimu',
      description: 'Visos temos peržiūrėtos! Išspręsk laiku ribotą bandomąjį egzaminą ir pasitreniruok žodinį pokalbį.',
      actionLabel: 'Pradėti simuliatorių',
      onClick: () => onNavigate('exam'),
    };
  }, [state.mistakes, state.topicStatus, subject, practicalMetrics, onNavigate, onOpenMistakes]);

  // Mastery Badges
  const badges = useMemo(() => {
    const negMaster =
      state.practicalStats.neg_byte.correct >= 2 && state.practicalStats.neg_word.correct >= 2;
    const packedMaster =
      state.practicalStats.packed_dec.correct >= 2 && state.practicalStats.packed_hex.correct >= 2;
    const automataMaster =
      state.topicStatus['it-07'] === 'mastered' && state.topicStatus['it-08'] === 'mastered';
    const archMaster =
      state.topicStatus['it-09'] === 'mastered' &&
      state.topicStatus['it-11'] === 'mastered' &&
      state.topicStatus['it-12'] === 'mastered';
    const examPassed = state.examHistory.some((e) => e.score10 >= 8);

    return [
      { id: 'b1', title: 'Papildomo kodo meistras', desc: 'Teisingai išspręsti neigiami skaičiai baite ir žodyje', earned: negMaster },
      { id: 'b2', title: 'Supakuotų skaičių asas', desc: 'Įvaldyti 10-tainiai ir 16-tainiai supakuoti skaičiai', earned: packedMaster },
      { id: 'b3', title: 'Automatų teorijos žinovas', desc: 'Įvaldytos 7 ir 8 temos (Mili/Muro ir Tiuringo mašina)', earned: automataMaster },
      { id: 'b4', title: 'Komandų architektas', desc: 'Įvaldytos 9, 11 ir 12 temos (RR–SS, 6B ląstelė, R₀–R₇)', earned: archMaster },
      { id: 'b5', title: 'Pasiruošęs Moodle 8+', desc: 'Simuliatoriuje surinktas bent 8 balų įvertinimas', earned: examPassed },
    ];
  }, [state]);

  const subjectMistakesCount = state.mistakes.filter((m) => m.subjectId === subject.id).length;
  const overallReadiness = Math.round(theoryMetrics.percent * 0.55 + practicalMetrics.percent * 0.45);

  // Compact readiness + days left for all 5 subjects (Session Overview strip)
  const sessionOverview = useMemo(() => {
    const now = Date.now();
    return subjects.map((sub) => {
      const diffMs = Math.max(0, new Date(sub.examDateIso).getTime() - now);
      const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      let tScore = 0;
      for (const t of sub.topics) {
        const st = state.topicStatus[t.id] || 'unseen';
        if (st === 'mastered') tScore += 1;
        else if (st === 'review') tScore += 0.45;
      }
      const theoryPct = sub.topics.length > 0 ? Math.round((tScore / sub.topics.length) * 100) : 0;

      let pracPct = 0;
      if (sub.practiceKind === 'it_binary') {
        let comb = 0;
        for (const pt of ALL_PRACTICAL_TYPES) {
          const ps = state.practicalStats[pt];
          const acc = ps.attempts > 0 ? ps.correct / ps.attempts : 0;
          comb += acc * Math.min(1, ps.correct / 3);
        }
        pracPct = Math.round((comb / ALL_PRACTICAL_TYPES.length) * 100);
      } else {
        const ps = state.subjectPracticeStats[sub.id] || { attempts: 0, correct: 0, bestStreak: 0 };
        const acc = ps.attempts > 0 ? ps.correct / ps.attempts : 0;
        pracPct = Math.round(acc * Math.min(1, ps.correct / 10) * 100);
      }

      const readiness = Math.round(theoryPct * 0.55 + pracPct * 0.45);
      return { sub, days, readiness };
    });
  }, [subjects, state.topicStatus, state.practicalStats, state.subjectPracticeStats]);

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* 00. Session Overview Strip (All 5 January Exams at a Glance) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))',
          gap: 10,
        }}
      >
        {sessionOverview.map(({ sub, days, readiness }) => {
          const active = sub.id === subject.id;
          return (
            <button
              key={sub.id}
              onClick={() => onSelectSubject(sub.id)}
              className="calm-card calm-card-interactive"
              style={{
                padding: '12px 14px',
                textAlign: 'left',
                cursor: 'pointer',
                borderColor: active ? 'var(--sage)' : undefined,
                background: active ? 'var(--sage-soft)' : undefined,
                display: 'flex',
                flexDirection: 'column',
                gap: 7,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{sub.shortName}</span>
                <span
                  className="mono"
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: active ? 'var(--sage)' : 'var(--text-muted)',
                  }}
                >
                  {sub.examDateLabel.slice(5, 10)} · {days}d.
                </span>
              </div>
              <div className="calm-progress-row" style={{ gap: 8 }}>
                <div className="calm-progress-track" style={{ height: 5 }}>
                  <div className="calm-progress-fill" style={{ width: `${readiness}%` }} />
                </div>
                <span className="mono" style={{ fontSize: 11, color: 'var(--text-secondary)', minWidth: 28, textAlign: 'right' }}>
                  {readiness}%
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Hero Banner Card */}
      <section className="calm-card" style={{ padding: '28px 30px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 24,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ maxWidth: 640 }}>
            <div className="calm-kicker">01. DALYKO APŽVALGA · {subject.code}</div>
            <h1 style={{ fontSize: 28, fontWeight: 600, letterSpacing: '-0.02em', marginTop: 8 }}>
              {subject.name}
            </h1>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 8, lineHeight: 1.6 }}>
              {subject.credits} kreditai · {subject.examFormat}.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 18 }}>
              <button
                className="btn-primary"
                onClick={onStartSprint}
                title="Paleidžia 10 min laikmatį ir atrenka TIK greitas (≤ 1 min) užduotis arba C++ Bug Hunt"
              >
                <Zap size={15} />
                10 min sprintas
                <ArrowRight size={15} />
              </button>
              <button className="btn-secondary" onClick={() => onNavigate('practice')}>
                <Calculator size={15} />
                Praktikos treniruoklis
              </button>
              <button className="btn-secondary" onClick={onOpenExamIntel}>
                <ShieldAlert size={15} style={{ color: 'var(--sage)' }} />
                Egzamino analizė ir spąstai
              </button>
              {subjectMistakesCount > 0 && (
                <button
                  className="btn-secondary"
                  onClick={onOpenMistakes}
                  style={{ borderColor: 'var(--status-danger)', color: 'var(--status-danger)' }}
                >
                  <AlertCircle size={15} />
                  Klaidų bankas ({subjectMistakesCount})
                </button>
              )}
            </div>
          </div>

          {/* Exam Countdown Pill Card */}
          <div
            style={{
              background: 'var(--bg-card-elevated)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 18,
              padding: '18px 22px',
              minWidth: 270,
              maxWidth: 330,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <div className="calm-kicker">IKI EGZAMINO LIKO</div>
              {!editingDate ? (
                <button
                  type="button"
                  onClick={() => {
                    setDraftDateTime(subject.examDateIso.slice(0, 16));
                    setDraftRoom(subject.examRoom || '');
                    setEditingDate(true);
                  }}
                  className="btn-ghost"
                  style={{ padding: '3px 8px', fontSize: 11.5, color: 'var(--sage)' }}
                  title="Nustatyti savo egzamino datą, laiką ir vietą"
                >
                  <Pencil size={12} />
                  Keisti laiką
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setEditingDate(false)}
                  className="btn-ghost"
                  style={{ padding: '3px 6px' }}
                  aria-label="Uždaryti redagavimą"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {editingDate ? (
              <form onSubmit={handleSaveExamTime} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <label style={{ fontSize: 11.5, color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: 4 }}>
                  Egzamino data ir laikas
                  <input
                    type="datetime-local"
                    value={draftDateTime}
                    onChange={(e) => setDraftDateTime(e.target.value)}
                    required
                    style={{
                      padding: '7px 10px',
                      borderRadius: 10,
                      border: '1px solid var(--border-strong)',
                      background: 'var(--bg-input)',
                      color: 'var(--text-primary)',
                      fontSize: 12.5,
                      fontFamily: 'var(--font-mono)',
                    }}
                  />
                </label>
                <label style={{ fontSize: 11.5, color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: 4 }}>
                  Vieta / patalpa (nebūtina)
                  <input
                    type="text"
                    value={draftRoom}
                    onChange={(e) => setDraftRoom(e.target.value)}
                    placeholder="Pvz.: 201 kab."
                    style={{
                      padding: '7px 10px',
                      borderRadius: 10,
                      border: '1px solid var(--border-subtle)',
                      background: 'var(--bg-input)',
                      color: 'var(--text-primary)',
                      fontSize: 12.5,
                    }}
                  />
                </label>
                <div style={{ display: 'flex', gap: 6, marginTop: 2 }}>
                  <button type="submit" className="btn-primary" style={{ flex: 1, padding: '7px 12px', fontSize: 12 }}>
                    <Check size={13} />
                    Išsaugoti
                  </button>
                  {hasCustomExamDate && (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        onResetCustomExamDate(subject.id);
                        setEditingDate(false);
                      }}
                      style={{ padding: '7px 10px', fontSize: 12 }}
                      title="Grąžinti numatytą datą"
                    >
                      <RotateCcw size={13} />
                    </button>
                  )}
                </div>
              </form>
            ) : (
              <>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
                  <div>
                    <span className="mono" style={{ fontSize: 34, fontWeight: 600, color: 'var(--sage)' }}>
                      {countdown.days}
                    </span>
                    <span style={{ fontSize: 13, color: 'var(--text-muted)', marginLeft: 5 }}>d.</span>
                  </div>
                  <div>
                    <span className="mono" style={{ fontSize: 24, fontWeight: 500, color: 'var(--text-primary)' }}>
                      {countdown.hours}
                    </span>
                    <span style={{ fontSize: 13, color: 'var(--text-muted)', marginLeft: 4 }}>val.</span>
                  </div>
                </div>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 5,
                    marginTop: 12,
                    paddingTop: 12,
                    borderTop: '1px solid var(--border-subtle)',
                    fontSize: 12.5,
                    color: 'var(--text-secondary)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <Calendar size={13} style={{ color: 'var(--sage)' }} />
                    <span>{subject.examDateLabel}</span>
                    {hasCustomExamDate && (
                      <span className="status-pill mastered" style={{ fontSize: 10, padding: '2px 7px' }}>
                        Tavo laikas
                      </span>
                    )}
                  </div>
                  {subject.examRoom && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                      <MapPin size={13} style={{ color: 'var(--sage)' }} />
                      <span>{subject.examRoom}</span>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Row 2: Readiness & Smart Recommendation */}
      <div className="grid-2">
        {/* 02. Pasiruošimo Indeksas */}
        <section className="calm-card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <div>
              <div className="calm-kicker">02. PASIRUOŠIMO INDEKSAS</div>
              <h2 style={{ fontSize: 17, fontWeight: 600, marginTop: 4 }}>Bendras pasiruošimas: {overallReadiness}%</h2>
            </div>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: 'var(--sage-soft)',
                color: 'var(--sage)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <TrendingUp size={19} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 7 }}>
                <span style={{ fontWeight: 500 }}>Teorija ({theoryMetrics.mastered}/{theoryMetrics.total} temų įvaldyta)</span>
                <span style={{ color: 'var(--text-muted)' }}>Kartojama: {theoryMetrics.review}</span>
              </div>
              <div className="calm-progress-row">
                <div className="calm-progress-track">
                  <div className="calm-progress-fill" style={{ width: `${theoryMetrics.percent}%` }} />
                </div>
                <span className="calm-progress-label">{theoryMetrics.percent}%</span>
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 7 }}>
                <span style={{ fontWeight: 500 }}>
                  Praktika ({practicalMetrics.subtitle})
                </span>
                <span style={{ color: 'var(--text-muted)' }}>Teisingų: {practicalMetrics.totalSolved}</span>
              </div>
              <div className="calm-progress-row">
                <div className="calm-progress-track">
                  <div className="calm-progress-fill" style={{ width: `${practicalMetrics.percent}%` }} />
                </div>
                <span className="calm-progress-label">{practicalMetrics.percent}%</span>
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 7 }}>
                <span style={{ fontWeight: 500 }}>
                  Šiandienos tikslas ({state.todayMinutes}/{state.dailyGoalMinutes} min)
                </span>
                <span style={{ color: 'var(--text-muted)' }}>Serija: {state.streakDays} d.</span>
              </div>
              <div className="calm-progress-row">
                <div className="calm-progress-track">
                  <div
                    className="calm-progress-fill"
                    style={{ width: `${Math.min(100, Math.round((state.todayMinutes / state.dailyGoalMinutes) * 100))}%` }}
                  />
                </div>
                <span className="calm-progress-label">
                  {Math.min(100, Math.round((state.todayMinutes / state.dailyGoalMinutes) * 100))}%
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 03. Ką mokytis šiandien? + Quick Stats */}
        <section className="calm-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 18 }}>
          <div>
            <div className="calm-kicker">03. KĄ MOKYTIS ŠIANDIEN?</div>
            <div className="calm-banner" style={{ marginTop: 14 }}>
              <div className="calm-banner-icon">
                <Sparkles size={16} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', color: 'var(--sage)' }}>
                  {recommendation.kicker}
                </div>
                <div style={{ fontSize: 15.5, fontWeight: 600, color: 'var(--text-primary)', marginTop: 3 }}>
                  {recommendation.title}
                </div>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 5, lineHeight: 1.55 }}>
                  {recommendation.description}
                </p>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <Flame size={16} style={{ color: 'var(--sage)' }} />
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>{state.streakDays} d.</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Serija</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <Award size={16} style={{ color: 'var(--sage)' }} />
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>{state.xp} XP</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Patirtis</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <Layers size={16} style={{ color: 'var(--sage)' }} />
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>{dueFlashcardsCount}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Kort. šiandien</div>
                </div>
              </div>
            </div>

            <button className="btn-primary" onClick={recommendation.onClick}>
              {recommendation.actionLabel}
              <ArrowRight size={15} />
            </button>
          </div>
        </section>
      </div>

      {/* Row 3: Quick Study Paths (4 Modules) */}
      <section>
        <div className="calm-kicker" style={{ marginBottom: 12, paddingLeft: 4 }}>
          04. MOKYMOSI MODULIAI
        </div>
        <div className="grid-4">
          <button
            className="calm-card calm-card-interactive"
            onClick={() => onNavigate('topics')}
            style={{ padding: 20, textAlign: 'left', cursor: 'pointer' }}
          >
            <BookOpen size={20} strokeWidth={1.7} style={{ color: 'var(--sage)', marginBottom: 12 }} />
            <div style={{ fontSize: 15, fontWeight: 600 }}>{subject.topics.length} Teorijos temos</div>
            <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 6, lineHeight: 1.5 }}>
              Konspektai pagal paskaitų skaidres, palyginimų lentelės, aktyvus atgaminimas ir mini testai.
            </p>
          </button>

          <button
            className="calm-card calm-card-interactive"
            onClick={() => onNavigate('practice')}
            style={{ padding: 20, textAlign: 'left', cursor: 'pointer' }}
          >
            <Calculator size={20} strokeWidth={1.7} style={{ color: 'var(--sage)', marginBottom: 12 }} />
            <div style={{ fontSize: 15, fontWeight: 600 }}>Praktikos treniruoklis</div>
            <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 6, lineHeight: 1.5 }}>
              {subject.practiceSubtitle}
            </p>
          </button>

          <button
            className="calm-card calm-card-interactive"
            onClick={() => onNavigate('flashcards')}
            style={{ padding: 20, textAlign: 'left', cursor: 'pointer' }}
          >
            <Layers size={20} strokeWidth={1.7} style={{ color: 'var(--sage)', marginBottom: 12 }} />
            <div style={{ fontSize: 15, fontWeight: 600 }}>Išmanios kortelės</div>
            <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 6, lineHeight: 1.5 }}>
              {dueFlashcardsCount} kort. laukia kartojimo pagal Leitnerio intervalinio kartojimo sistemą.
            </p>
          </button>

          <button
            className="calm-card calm-card-interactive"
            onClick={() => onNavigate('exam')}
            style={{ padding: 20, textAlign: 'left', cursor: 'pointer' }}
          >
            <CheckCircle2 size={20} strokeWidth={1.7} style={{ color: 'var(--sage)', marginBottom: 12 }} />
            <div style={{ fontSize: 15, fontWeight: 600 }}>Moodle + Pokalbis</div>
            <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 6, lineHeight: 1.5 }}>
              Laiku ribotas egzamino testas ir žodinio atsakymo treniruoklis.
            </p>
          </button>
        </div>
      </section>

      {/* Row 4: Mastery Badges */}
      <section className="calm-card" style={{ padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <div className="calm-kicker">05. PASIEKIMAI IR ĮVALDYMO ŽENKLIUKAI</div>
            <h2 style={{ fontSize: 16.5, fontWeight: 600, marginTop: 4 }}>
              Surinkta {badges.filter((b) => b.earned).length} iš {badges.length}
            </h2>
          </div>
          {state.examHistory.length > 0 && (
            <span className="status-pill mastered">
              Paskutinis Moodle: {state.examHistory[0].score10}/10 ({state.examHistory[0].percent}%)
            </span>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12 }}>
          {badges.map((b) => (
            <div
              key={b.id}
              style={{
                padding: '14px 16px',
                borderRadius: 15,
                border: `1px solid ${b.earned ? 'var(--border-strong)' : 'var(--border-subtle)'}`,
                background: b.earned ? 'var(--sage-soft)' : 'var(--bg-card-elevated)',
                opacity: b.earned ? 1 : 0.65,
                display: 'flex',
                alignItems: 'flex-start',
                gap: 12,
              }}
            >
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: '50%',
                  background: b.earned ? 'var(--sage)' : 'var(--mist)',
                  color: b.earned ? 'var(--text-on-sage)' : 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: 2,
                }}
              >
                <Award size={15} />
              </div>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 600 }}>{b.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 3, lineHeight: 1.45 }}>
                  {b.desc}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
