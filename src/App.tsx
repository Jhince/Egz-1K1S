import { useEffect, useMemo, useState } from 'react';
import { SUBJECTS } from './data/subjects';
import { useStudyStore } from './hooks/useStudyStore';
import type { PracticePace, ScreenId } from './types/study';
import { TopHeader } from './components/TopHeader';
import { DashboardScreen } from './components/DashboardScreen';
import { TopicsScreen } from './components/TopicsScreen';
import { PracticeScreen } from './components/PracticeScreen';
import { GenericPracticeScreen } from './components/GenericPracticeScreen';
import { CppCodingPracticeScreen } from './components/CppCodingPracticeScreen';
import { FlashcardsScreen } from './components/FlashcardsScreen';
import { ExamScreen, type ExamSubTab } from './components/ExamScreen';
import { MistakeBankModal } from './components/MistakeBankModal';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { QuickToolsDrawer } from './components/QuickToolsDrawer';

export function App() {
  const {
    state,
    toggleTheme,
    setActiveSubject,
    setTopicStatus,
    setTopicNote,
    toggleBookmark,
    setCustomExamDate,
    resetCustomExamDate,
    recordFlashcardReview,
    recordPracticalAttempt,
    recordSubjectPracticeAttempt,
    addMistake,
    resolveMistakeAttempt,
    markOralPracticed,
    recordExamAttempt,
    addStudyMinutes,
    exportProgressJson,
    importProgressJson,
  } = useStudyStore();

  const [activeScreen, setActiveScreen] = useState<ScreenId>('dashboard');
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [examSubTab, setExamSubTab] = useState<ExamSubTab>('moodle');
  const [mistakesOpen, setMistakesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [sprintTrigger, setSprintTrigger] = useState<{ durationMin: number; nonce: number } | null>(null);
  const [practicePace, setPracticePace] = useState<'all' | PracticePace>('all');
  const [cppInitialTab, setCppInitialTab] = useState<'coding' | 'bughunt'>('coding');
  const [sprintNonce, setSprintNonce] = useState(0);

  // Global Ctrl+K / Cmd+K Search Shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setToolsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const effectiveSubjects = useMemo(() => {
    return SUBJECTS.map((sub) => {
      const ov = state.customExamDates?.[sub.id];
      if (!ov || !ov.iso) return sub;
      const formattedLabel = ov.iso.replace('T', ' ').slice(0, 16);
      return {
        ...sub,
        examDateIso: ov.iso.length === 16 ? `${ov.iso}:00` : ov.iso,
        examDateLabel: formattedLabel,
        examRoom: ov.room || sub.examRoom,
      };
    });
  }, [state.customExamDates]);

  const activeSubject = useMemo(
    () => effectiveSubjects.find((s) => s.id === state.activeSubjectId) || effectiveSubjects[0],
    [effectiveSubjects, state.activeSubjectId]
  );

  const handleSelectSubject = (id: string) => {
    setActiveSubject(id);
    setSelectedTopicId(null);
    setPracticePace('all');
    setCppInitialTab('coding');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (screen: ScreenId, topicId?: string) => {
    setActiveScreen(screen);
    if (screen === 'practice') {
      setPracticePace('all');
      setCppInitialTab('coding');
    }
    if (topicId !== undefined) {
      setSelectedTopicId(topicId);
    } else if (screen !== 'topics') {
      setSelectedTopicId(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartSprint = () => {
    const nonce = Date.now();
    setSprintTrigger({ durationMin: 10, nonce });
    setPracticePace('quick');
    setCppInitialTab('bughunt');
    setSprintNonce(nonce);
    setActiveScreen('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGlobalJump = (subjectId: string, screen: ScreenId, topicId?: string, examTab?: 'intel') => {
    setActiveSubject(subjectId);
    if (examTab) setExamSubTab(examTab);
    setActiveScreen(screen);
    setSelectedTopicId(topicId ?? null);
    setSearchOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const subjectMistakes = useMemo(
    () => state.mistakes.filter((m) => m.subjectId === activeSubject.id),
    [state.mistakes, activeSubject.id]
  );

  const subjectExamHistory = useMemo(
    () =>
      state.examHistory.filter(
        (h) => h.subjectId === activeSubject.id || (!h.subjectId && activeSubject.id === 'fm-it')
      ),
    [state.examHistory, activeSubject.id]
  );

  const genericPracticeStats = state.subjectPracticeStats[activeSubject.id] || {
    attempts: 0,
    correct: 0,
    bestStreak: 0,
  };

  return (
    <div className="app-shell">
      <TopHeader
        subjects={effectiveSubjects}
        activeSubject={activeSubject}
        onSelectSubject={handleSelectSubject}
        activeScreen={activeScreen}
        onSelectScreen={(scr) => handleNavigate(scr)}
        theme={state.theme}
        onToggleTheme={toggleTheme}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenTools={() => setToolsOpen(true)}
        onTimerCompleteMinutes={addStudyMinutes}
        externalTimerTrigger={sprintTrigger}
      />

      <main className="main-container">
        {activeScreen === 'dashboard' && (
          <DashboardScreen
            subjects={effectiveSubjects}
            subject={activeSubject}
            state={state}
            hasCustomExamDate={Boolean(state.customExamDates?.[activeSubject.id])}
            onSetCustomExamDate={setCustomExamDate}
            onResetCustomExamDate={resetCustomExamDate}
            onSelectSubject={handleSelectSubject}
            onNavigate={handleNavigate}
            onStartSprint={handleStartSprint}
            onOpenMistakes={() => setMistakesOpen(true)}
            onOpenExamIntel={() => {
              setExamSubTab('intel');
              handleNavigate('exam');
            }}
          />
        )}

        {activeScreen === 'topics' && (
          <TopicsScreen
            subjectId={activeSubject.id}
            topics={activeSubject.topics}
            topicStatus={state.topicStatus}
            topicNotes={state.topicNotes}
            bookmarks={state.bookmarks}
            selectedTopicId={selectedTopicId}
            onSelectTopic={(id) => {
              setSelectedTopicId(id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSetStatus={setTopicStatus}
            onSetTopicNote={setTopicNote}
            onToggleBookmark={toggleBookmark}
            onAddMistake={addMistake}
            onGoToPractice={() => handleNavigate('practice')}
          />
        )}

        {activeScreen === 'practice' &&
          (activeSubject.practiceKind === 'it_binary' ? (
            <PracticeScreen
              subjectId={activeSubject.id}
              stats={state.practicalStats}
              initialSprintQuick={practicePace === 'quick'}
              sprintNonce={sprintNonce}
              onOpenPrintTools={() => setToolsOpen(true)}
              onRecordAttempt={recordPracticalAttempt}
            />
          ) : activeSubject.practiceKind === 'cpp_coding' ? (
            <CppCodingPracticeScreen
              subject={activeSubject}
              initialTab={cppInitialTab}
              sprintNonce={sprintNonce}
              onMarkSolved={(sid, ok) => recordSubjectPracticeAttempt(sid, ok)}
            />
          ) : (
            <GenericPracticeScreen
              subject={activeSubject}
              stats={genericPracticeStats}
              initialPace={practicePace}
              paceTriggerNonce={sprintNonce}
              onOpenPrintTools={() => setToolsOpen(true)}
              onRecordAttempt={recordSubjectPracticeAttempt}
            />
          ))}

        {activeScreen === 'flashcards' && (
          <FlashcardsScreen
            key={activeSubject.id}
            cards={activeSubject.flashcards}
            topics={activeSubject.topics}
            progress={state.flashcardProgress}
            bookmarks={state.bookmarks}
            onToggleBookmark={toggleBookmark}
            onReview={recordFlashcardReview}
          />
        )}

        {activeScreen === 'exam' && (
          <ExamScreen
            subject={activeSubject}
            examHistory={subjectExamHistory}
            oralPracticedIds={state.oralPracticedIds}
            initialSubTab={examSubTab}
            onRecordExam={recordExamAttempt}
            onMarkOralPracticed={markOralPracticed}
            onAddMistake={addMistake}
            onGoToPastPractice={() => handleNavigate('practice')}
          />
        )}
      </main>

      {mistakesOpen && (
        <MistakeBankModal
          mistakes={subjectMistakes}
          onResolve={resolveMistakeAttempt}
          onClose={() => setMistakesOpen(false)}
        />
      )}

      {searchOpen && (
        <GlobalSearchModal
          subjects={effectiveSubjects}
          onJump={handleGlobalJump}
          onClose={() => setSearchOpen(false)}
        />
      )}

      {toolsOpen && (
        <QuickToolsDrawer
          activeSubject={activeSubject}
          onExportJson={exportProgressJson}
          onImportJson={importProgressJson}
          onClose={() => setToolsOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
