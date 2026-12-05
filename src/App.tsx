import { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { HomeScreen } from './components/HomeScreen';
import { QuestionScreen } from './components/QuestionScreen';
import { ResultsScreen } from './components/ResultsScreen';
import { TopicSelectionScreen } from './components/TopicSelectionScreen';
import {
  ActiveQuizSession,
  AnsweredRecord,
  CompletedTestRecord,
  QuizQuestion,
  ScreenState,
  TeamInfo,
  TestMode,
  TopicDefinition,
} from './types/quiz';
import {
  acquireInitialChallenge20,
  acquireInitialTopicQuestion,
  generateQuestionsFromAI,
  warmStarterQuestions,
} from './utils/api';
import { soundEngine } from './utils/sound';

const SCHOOL_LOGO_URL =
  '/assets/aistudio/WhatsApp_Image_2026-12-03_at_9.05.28_AM_83e3a778.jpeg';
const SCHOOL_PHOTO_URL =
  '/assets/aistudio/WhatsApp_Image_2026-12-03_at_9.05.52_AM_51ebf6c6.jpeg';

export default function App() {
  const [screen, setScreen] = useState<ScreenState>('home');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);
  const [team, setTeam] = useState<TeamInfo>({ name: '', members: [] });
  const [completedTests, setCompletedTests] = useState<CompletedTestRecord[]>([]);
  const [activeSession, setActiveSession] = useState<ActiveQuizSession | null>(null);
  const [latestResults, setLatestResults] = useState<{
    title: string;
    records: AnsweredRecord[];
  } | null>(null);

  const [isLoadingQuestions, setIsLoadingQuestions] = useState<boolean>(false);
  const [loadingLabel, setLoadingLabel] = useState<string>('');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [showBlockedExitModal, setShowBlockedExitModal] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);

  const pendingLaunchRef = useRef<(() => void) | null>(null);

  // Pre-warm AI question cache silently as soon as the app loads
  useEffect(() => {
    warmStarterQuestions();
  }, []);

  const toggleSound = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    soundEngine.setMuted(nextMuted);
  };

  const handleStartFromHome = (teamInfo: TeamInfo) => {
    soundEngine.playClick();
    setTeam(teamInfo);
    setIsLoginModalOpen(false);
    setScreen('topics');
    warmStarterQuestions();
  };

  const launchTopicTest = async (topic: TopicDefinition) => {
    const mode: TestMode =
      topic.tier === 'silver'
        ? 'silver'
        : topic.tier === 'gold'
          ? 'gold'
          : 'subject';
    const expectedTotal = mode === 'subject' ? 5 : 1;

    pendingLaunchRef.current = () => {
      void launchTopicTest(topic);
    };

    setLoadError(null);
    setLoadingLabel(
      mode === 'subject'
        ? `تجهيز السؤال الأول في مجال «${topic.title}»...`
        : `تجهيز ${topic.title}...`
    );
    setIsLoadingQuestions(true);

    try {
      const firstQuestion = await acquireInitialTopicQuestion(mode, topic.id);
      const sessionId = `session_${topic.id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

      soundEngine.playClick();
      setActiveSession({
        sessionId,
        mode,
        title: topic.title,
        topicId: topic.id,
        expectedTotal,
        questions: [firstQuestion],
      });
      setShowBlockedExitModal(false);
      setScreen('question');
      setIsLoadingQuestions(false);

      // Load remaining 4 questions silently in the background while user reads Question 1
      if (expectedTotal > 1) {
        void (async () => {
          for (let attempt = 0; attempt < 2; attempt++) {
            try {
              const rest = await generateQuestionsFromAI({
                mode,
                topicId: topic.id,
                count: expectedTotal - 1,
                extraExclude: [firstQuestion.question],
              });
              setActiveSession((prev) => {
                if (!prev || prev.sessionId !== sessionId) return prev;
                return {
                  ...prev,
                  questions: [prev.questions[0], ...rest].slice(0, expectedTotal),
                };
              });
              break;
            } catch {
              if (attempt === 0) {
                await new Promise((r) => setTimeout(r, 300));
              }
            }
          }
        })();
      }
    } catch (err: unknown) {
      setIsLoadingQuestions(false);
      setLoadError(
        err instanceof Error
          ? err.message
          : 'تعذر توليد الأسئلة، يرجى المحاولة مرة أخرى.'
      );
    }
  };

  const launchChallenge20 = async () => {
    pendingLaunchRef.current = () => {
      void launchChallenge20();
    };

    setLoadError(null);
    setLoadingLabel('تجهيز السؤال الأول في «تحدي العشرين»...');
    setIsLoadingQuestions(true);

    try {
      const { initialQuestions, remainingTopicIds } = await acquireInitialChallenge20();
      const sessionId = `session_c20_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

      soundEngine.playClick();
      setActiveSession({
        sessionId,
        mode: 'challenge20',
        title: 'تحدي العشرين الشامل',
        expectedTotal: 20,
        questions: initialQuestions,
      });
      setShowBlockedExitModal(false);
      setScreen('question');
      setIsLoadingQuestions(false);

      if (remainingTopicIds.length > 0) {
        void (async () => {
          for (let attempt = 0; attempt < 2; attempt++) {
            try {
              const rest = await generateQuestionsFromAI({
                mode: 'challenge20',
                topicIds: remainingTopicIds,
                count: remainingTopicIds.length,
                extraExclude: initialQuestions.map((q) => q.question),
              });
              setActiveSession((prev) => {
                if (!prev || prev.sessionId !== sessionId) return prev;
                return {
                  ...prev,
                  questions: [...prev.questions, ...rest].slice(0, 20),
                };
              });
              break;
            } catch {
              if (attempt === 0) {
                await new Promise((r) => setTimeout(r, 300));
              }
            }
          }
        })();
      }
    } catch (err: unknown) {
      setIsLoadingQuestions(false);
      setLoadError(
        err instanceof Error
          ? err.message
          : 'تعذر توليد أسئلة تحدي العشرين، يرجى المحاولة مرة أخرى.'
      );
    }
  };

  const handleReplaceQuestion = useCallback(
    async (index: number, currentQuestion: QuizQuestion) => {
      if (!activeSession) return;
      const mode: TestMode =
        currentQuestion.tier === 'silver'
          ? 'silver'
          : currentQuestion.tier === 'gold'
            ? 'gold'
            : 'subject';

      const currentSessionTexts = activeSession.questions.map((q) => q.question);
      const [replacement] = await generateQuestionsFromAI({
        mode,
        topicId: currentQuestion.topicId,
        count: 1,
        extraExclude: currentSessionTexts,
      });

      if (!replacement) {
        throw new Error('لم يتم إرجاع سؤال بديل.');
      }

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
    warmStarterQuestions();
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
    setLoadError(null);
    setScreen('home');
    setIsLoginModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col geometric-bg text-slate-900">
      {/* الترويسة الثابتة في كل الصفحات مع زر تسجيل الدخول في الأعلى وشعار مدرسة الفيحاء */}
      <Header
        schoolLogo={SCHOOL_LOGO_URL}
        screen={screen}
        teamName={team.name}
        muted={muted}
        onToggleSound={toggleSound}
        onOpenLogin={() => setIsLoginModalOpen(true)}
        onLogoutSwitchTeam={handleLogoutSwitchTeam}
        onAttemptNavigate={handleAttemptNavigateFromHeader}
      />

      <main className="flex-1">
        {screen === 'home' && (
          <HomeScreen
            schoolPhoto={SCHOOL_PHOTO_URL}
            initialTeam={team}
            isLoginModalOpen={isLoginModalOpen}
            onOpenLoginModal={() => setIsLoginModalOpen(true)}
            onCloseLoginModal={() => setIsLoginModalOpen(false)}
            onStartChallenge={handleStartFromHome}
          />
        )}

        {screen === 'topics' && (
          <TopicSelectionScreen
            team={team}
            completedTests={completedTests}
            isLoadingQuestions={isLoadingQuestions}
            loadingLabel={loadingLabel}
            loadError={loadError}
            onRetryLoad={() => pendingLaunchRef.current?.()}
            onDismissError={() => setLoadError(null)}
            onStartTopicTest={launchTopicTest}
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
            مدرسة الفيحاء لتدريس القرآن الكريم وعلومه بسمائل · المساعد الذكي «ملهم»
          </span>
          <span className="font-mono font-semibold text-slate-600" dir="ltr">
            AlfayhaSchool2026
          </span>
        </div>
      </footer>
    </div>
  );
}
