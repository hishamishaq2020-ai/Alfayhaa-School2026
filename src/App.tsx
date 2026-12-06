import { useCallback, useState } from 'react';
import { Header } from './components/Header';
import { HomeScreen } from './components/HomeScreen';
import { QuestionScreen } from './components/QuestionScreen';
import { ResultsScreen } from './components/ResultsScreen';
import { TopicSelectionScreen } from './components/TopicSelectionScreen';
import {
  createInstantChallenge20,
  pickInstantReplacementQuestion,
} from './data/questionBank';
import {
  ActiveQuizSession,
  AnsweredRecord,
  CompletedTestRecord,
  QuizQuestion,
  ScreenState,
  TeamInfo,
} from './types/quiz';
import { soundEngine } from './utils/sound';

const SCHOOL_LOGO_URL =
  '/assets/aistudio/WhatsApp_Image_2026-12-03_at_9.05.28_AM_83e3a778.jpeg';
const SCHOOL_PHOTO_URL =
  '/assets/aistudio/WhatsApp_Image_2026-12-03_at_9.05.52_AM_51ebf6c6.jpeg';

export default function App() {
  const [screen, setScreen] = useState<ScreenState>('home');
  const [loginFocusTrigger, setLoginFocusTrigger] = useState<number>(0);
  const [team, setTeam] = useState<TeamInfo>({ name: '', members: [] });
  const [completedTests, setCompletedTests] = useState<CompletedTestRecord[]>([]);
  const [activeSession, setActiveSession] = useState<ActiveQuizSession | null>(null);
  const [latestResults, setLatestResults] = useState<{
    title: string;
    records: AnsweredRecord[];
  } | null>(null);

  const [showBlockedExitModal, setShowBlockedExitModal] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);

  const toggleSound = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    soundEngine.setMuted(nextMuted);
  };

  const handleStartFromHome = (teamInfo: TeamInfo) => {
    soundEngine.playClick();
    setTeam(teamInfo);
    setScreen('topics');
  };

  const launchChallenge20 = () => {
    const questions = createInstantChallenge20();
    const sessionId = `session_c20_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

    soundEngine.playClick();
    setActiveSession({
      sessionId,
      mode: 'challenge20',
      title: 'تحدي العشرين الشامل',
      expectedTotal: 20,
      questions,
    });
    setShowBlockedExitModal(false);
    setScreen('question');
  };

  const handleReplaceQuestion = useCallback(
    (index: number, currentQuestion: QuizQuestion) => {
      if (!activeSession) return;
      const excludeIds = activeSession.questions.map((q) => q.id);
      const replacement = pickInstantReplacementQuestion(
        currentQuestion.topicId,
        excludeIds
      );

      setActiveSession((prev) => {
        if (!prev) return prev;
        const updatedQuestions = [...prev.questions];
        updatedQuestions[index] = replacement;
        return { ...prev, questions: updatedQuestions };
      });
    },
    [activeSession]
  );

  const handleFinishTest = (records: AnsweredRecord[]) => {
    if (!activeSession) return;

    const basePoints = records.reduce((s, r) => s + r.basePointsEarned, 0);
    const speedPoints = records.reduce((s, r) => s + r.speedPointsEarned, 0);
    const totalScore = basePoints + speedPoints;
    const correctCount = records.filter((r) => r.isCorrect).length;

    const completedRecord: CompletedTestRecord = {
      id: `test_${Date.now()}`,
      mode: activeSession.mode,
      topicId: activeSession.topicId,
      title: activeSession.title,
      totalScore,
      basePoints,
      speedPoints,
      correctCount,
      totalQuestions: records.length,
      completedAt: Date.now(),
    };

    setCompletedTests((prev) => [...prev, completedRecord]);
    setLatestResults({
      title: activeSession.title,
      records,
    });
    setActiveSession(null);
    setShowBlockedExitModal(false);
    setScreen('results');
  };

  const handleAttemptNavigateFromHeader = () => {
    if (screen === 'question') {
      setShowBlockedExitModal(true);
      return;
    }
    if (screen === 'results') {
      setScreen('topics');
    }
  };

  const handleFocusLogin = () => {
    soundEngine.playClick();
    setLoginFocusTrigger((c) => c + 1);
  };

  const handleLogoutSwitchTeam = () => {
    if (screen === 'question') {
      setShowBlockedExitModal(true);
      return;
    }
    soundEngine.playClick();
    setTeam({ name: '', members: [] });
    setCompletedTests([]);
    setActiveSession(null);
    setLatestResults(null);
    setScreen('home');
    setLoginFocusTrigger((c) => c + 1);
  };

  return (
    <div className="min-h-screen flex flex-col geometric-bg text-slate-900">
      <Header
        schoolLogo={SCHOOL_LOGO_URL}
        screen={screen}
        teamName={team.name}
        muted={muted}
        onToggleSound={toggleSound}
        onFocusLogin={handleFocusLogin}
        onLogoutSwitchTeam={handleLogoutSwitchTeam}
        onAttemptNavigate={handleAttemptNavigateFromHeader}
      />

      <main className="flex-1">
        {screen === 'home' && (
          <HomeScreen
            schoolLogo={SCHOOL_LOGO_URL}
            schoolPhoto={SCHOOL_PHOTO_URL}
            initialTeam={team}
            focusTrigger={loginFocusTrigger}
            onStartChallenge={handleStartFromHome}
          />
        )}

        {screen === 'topics' && (
          <TopicSelectionScreen
            team={team}
            completedTests={completedTests}
            onStartChallenge20={launchChallenge20}
          />
        )}

        {screen === 'question' && activeSession && (
          <QuestionScreen
            key={activeSession.sessionId}
            team={team}
            session={activeSession}
            showBlockedExitModal={showBlockedExitModal}
            onRequestBlockedExitModal={() => setShowBlockedExitModal(true)}
            onCloseBlockedExitModal={() => setShowBlockedExitModal(false)}
            onReplaceQuestion={handleReplaceQuestion}
            onFinishTest={handleFinishTest}
          />
        )}

        {screen === 'results' && latestResults && (
          <ResultsScreen
            team={team}
            schoolLogo={SCHOOL_LOGO_URL}
            testTitle={latestResults.title}
            records={latestResults.records}
            onBackToTopics={() => {
              soundEngine.playClick();
              setScreen('topics');
            }}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white/90 py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            مدرسة الفيحاء لتدريس القرآن الكريم وعلومه بسمائل · إشراف «ملهم»
          </span>
          <span className="font-mono font-semibold text-slate-600" dir="ltr">
            AlfayhaSchool2026
          </span>
        </div>
      </footer>
    </div>
  );
}
