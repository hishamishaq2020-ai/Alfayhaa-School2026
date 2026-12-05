import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  PhoneCall,
  Play,
  RefreshCw,
  Scissors,
  Sparkles,
  Users,
  Volume2,
  XCircle,
} from 'lucide-react';
import { getTopicById } from '../data/topics';
import {
  ActiveQuizSession,
  AnsweredRecord,
  LifelineId,
  LifelinesState,
  QuizQuestion,
  TeamInfo,
} from '../types/quiz';
import { soundEngine } from '../utils/sound';
import { TopicIcon } from './TopicIcon';

interface QuestionScreenProps {
  team: TeamInfo;
  session: ActiveQuizSession;
  showBlockedExitModal: boolean;
  onRequestBlockedExitModal: () => void;
  onCloseBlockedExitModal: () => void;
  onReplaceQuestion: (index: number, currentQuestion: QuizQuestion) => Promise<void>;
  onFinishTest: (records: AnsweredRecord[]) => void;
}

const OPTION_LETTERS = ['أ', 'ب', 'ج', 'د'] as const;
const QUESTION_SECONDS = 50;
const LIFELINE_SECONDS = 30;

type RealWorldLifelineType = 'friend' | 'audience';

interface RealWorldModalState {
  type: RealWorldLifelineType;
  started: boolean;
  secondsLeft: number;
  finished: boolean;
}

export function QuestionScreen({
  team,
  session,
  showBlockedExitModal,
  onRequestBlockedExitModal,
  onCloseBlockedExitModal,
  onReplaceQuestion,
  onFinishTest,
}: QuestionScreenProps) {
  const totalQuestions = session.expectedTotal;

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answersByIndex, setAnswersByIndex] = useState<Record<number, AnsweredRecord>>({});
  const [timeByIndex, setTimeByIndex] = useState<number[]>(() =>
    Array.from({ length: totalQuestions }, () => QUESTION_SECONDS)
  );
  const [hiddenByIndex, setHiddenByIndex] = useState<Record<number, number[]>>({});
  const [lifelinesUsed, setLifelinesUsed] = useState<LifelinesState>({
    fiftyFifty: false,
    audience: false,
    friend: false,
    changeQuestion: false,
  });

  const [realWorldModal, setRealWorldModal] = useState<RealWorldModalState | null>(null);
  const [isReplacing, setIsReplacing] = useState<boolean>(false);
  const [replaceError, setReplaceError] = useState<string | null>(null);

  const question = session.questions[currentIndex];
  const topic = getTopicById(question.topicId);
  const currentAnswer = answersByIndex[currentIndex];
  const isResolved = Boolean(currentAnswer);
  const timeLeft = timeByIndex[currentIndex] ?? QUESTION_SECONDS;
  const hiddenIndices = hiddenByIndex[currentIndex] ?? [];

  const timeoutFiredRef = useRef<Record<number, boolean>>({});
  const lifelineEndFiredRef = useRef<boolean>(false);

  // Prevent leaving the quiz via browser back button or closing tab
  useEffect(() => {
    window.history.pushState({ quizLocked: true }, '');

    const handlePopState = () => {
      window.history.pushState({ quizLocked: true }, '');
      onRequestBlockedExitModal();
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [onRequestBlockedExitModal]);

  // 50-second question countdown (paused whenever real-world 30s modal or exit notice is open)
  const isQuestionTimerPaused =
    isResolved || isReplacing || showBlockedExitModal || realWorldModal !== null;

  useEffect(() => {
    if (isQuestionTimerPaused) return;

    const interval = window.setInterval(() => {
      setTimeByIndex((prev) => {
        const next = [...prev];
        const current = next[currentIndex] ?? 0;
        if (current <= 1) {
          next[currentIndex] = 0;
          return next;
        }
        if (current <= 6) {
          soundEngine.playTick();
        }
        next[currentIndex] = current - 1;
        return next;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [currentIndex, isQuestionTimerPaused]);

  // Handle question timeout at 0 seconds
  useEffect(() => {
    if (timeLeft === 0 && !isResolved && !timeoutFiredRef.current[currentIndex]) {
      timeoutFiredRef.current[currentIndex] = true;
      soundEngine.playWrong();
      const record: AnsweredRecord = {
        questionIndex: currentIndex,
        topicId: question.topicId,
        topicTitle: topic.title,
        tier: topic.tier,
        questionId: question.id,
        questionText: question.question,
        selectedIndex: null,
        correctIndex: question.correctIndex,
        isCorrect: false,
        basePointsEarned: 0,
        speedPointsEarned: 0,
        timeRemaining: 0,
        timedOut: true,
      };
      setAnswersByIndex((prev) => ({ ...prev, [currentIndex]: record }));
    }
  }, [timeLeft, isResolved, currentIndex, question, topic]);

  // 30-second countdown inside Real-World Friend / Audience modal
  useEffect(() => {
    if (!realWorldModal || !realWorldModal.started || realWorldModal.finished) return;

    const interval = window.setInterval(() => {
      setRealWorldModal((prev) => {
        if (!prev || !prev.started || prev.finished) return prev;
        if (prev.secondsLeft <= 1) {
          return { ...prev, secondsLeft: 0, finished: true };
        }
        if (prev.secondsLeft <= 6) {
          soundEngine.playTick();
        }
        return { ...prev, secondsLeft: prev.secondsLeft - 1 };
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [realWorldModal?.started, realWorldModal?.finished]);

  // Alert & auto-close when 30-second real-world timer finishes
  useEffect(() => {
    if (realWorldModal?.finished && !lifelineEndFiredRef.current) {
      lifelineEndFiredRef.current = true;
      soundEngine.playTimerEndAlert();
      const closeTimer = window.setTimeout(() => {
        setRealWorldModal(null);
      }, 1100);
      return () => window.clearTimeout(closeTimer);
    }
  }, [realWorldModal?.finished]);

  const calculateSpeedBonus = (remainingSeconds: number): number => {
    if (remainingSeconds <= 0) return 0;
    return Math.min(5, Math.max(1, Math.ceil((remainingSeconds / QUESTION_SECONDS) * 5)));
  };

  const handleSelectOption = (optionIdx: number) => {
    if (isResolved || isReplacing || hiddenIndices.includes(optionIdx) || realWorldModal) return;

    const isCorrect = optionIdx === question.correctIndex;
    const baseEarned = isCorrect ? topic.basePoints : 0;
    const speedEarned = isCorrect ? calculateSpeedBonus(timeLeft) : 0;

    if (isCorrect) {
      soundEngine.playCorrect();
    } else {
      soundEngine.playWrong();
    }

    const record: AnsweredRecord = {
      questionIndex: currentIndex,
      topicId: question.topicId,
      topicTitle: topic.title,
      tier: topic.tier,
      questionId: question.id,
      questionText: question.question,
      selectedIndex: optionIdx,
      correctIndex: question.correctIndex,
      isCorrect,
      basePointsEarned: baseEarned,
      speedPointsEarned: speedEarned,
      timeRemaining: timeLeft,
      timedOut: false,
    };

    setAnswersByIndex((prev) => ({ ...prev, [currentIndex]: record }));
  };

  const markLifelineUsed = (id: LifelineId) => {
    setLifelinesUsed((prev) => ({ ...prev, [id]: true }));
  };

  const handleFiftyFifty = () => {
    if (lifelinesUsed.fiftyFifty || isResolved || isReplacing || realWorldModal) return;
    soundEngine.playLifeline();
    markLifelineUsed('fiftyFifty');

    const wrongIndices = [0, 1, 2, 3].filter((i) => i !== question.correctIndex);
    const shuffled = [...wrongIndices].sort(() => Math.random() - 0.5);
    setHiddenByIndex((prev) => ({
      ...prev,
      [currentIndex]: shuffled.slice(0, 2),
    }));
  };

  const handleOpenFriendModal = () => {
    if (lifelinesUsed.friend || isResolved || isReplacing || realWorldModal) return;
    soundEngine.playLifeline();
    markLifelineUsed('friend');
    lifelineEndFiredRef.current = false;
    setRealWorldModal({
      type: 'friend',
      started: false,
      secondsLeft: LIFELINE_SECONDS,
      finished: false,
    });
  };

  const handleOpenAudienceModal = () => {
    if (lifelinesUsed.audience || isResolved || isReplacing || realWorldModal) return;
    soundEngine.playLifeline();
    markLifelineUsed('audience');
    lifelineEndFiredRef.current = false;
    setRealWorldModal({
      type: 'audience',
      started: false,
      secondsLeft: LIFELINE_SECONDS,
      finished: false,
    });
  };

  const handleStartRealWorldTimer = () => {
    soundEngine.playClick();
    setRealWorldModal((prev) => (prev ? { ...prev, started: true } : prev));
  };

  const handleChangeQuestion = async () => {
    if (lifelinesUsed.changeQuestion || isResolved || isReplacing || realWorldModal) return;
    setIsReplacing(true);
    setReplaceError(null);
    try {
      await onReplaceQuestion(currentIndex, question);
      soundEngine.playLifeline();
      markLifelineUsed('changeQuestion');
      setHiddenByIndex((prev) => {
        const next = { ...prev };
        delete next[currentIndex];
        return next;
      });
      timeoutFiredRef.current[currentIndex] = false;
      setTimeByIndex((prev) => {
        const next = [...prev];
        next[currentIndex] = QUESTION_SECONDS;
        return next;
      });
    } catch (err: unknown) {
      setReplaceError(
        err instanceof Error ? err.message : 'تعذر استبدال السؤال حالياً، حاول مجدداً.'
      );
    } finally {
      setIsReplacing(false);
    }
  };

  const handleGoPrev = () => {
    if (currentIndex > 0) {
      soundEngine.playClick();
      setReplaceError(null);
      setCurrentIndex((i) => i - 1);
    }
  };

  const handleGoNext = () => {
    if (currentIndex < totalQuestions - 1) {
      soundEngine.playClick();
      setReplaceError(null);
      setCurrentIndex((i) => i + 1);
    }
  };

  const handleFinishAll = () => {
    const orderedRecords = session.questions
      .map((_, idx) => answersByIndex[idx])
      .filter(Boolean);
    if (orderedRecords.length === totalQuestions) {
      soundEngine.playClick();
      onFinishTest(orderedRecords);
    }
  };

  const allAnswered = Object.keys(answersByIndex).length === totalQuestions;

  const timerColorClass = useMemo(() => {
    if (timeLeft <= 7) return 'text-rose-600 stroke-rose-600';
    if (timeLeft <= 15) return 'text-amber-600 stroke-amber-500';
    return 'text-[#0B4F8A] stroke-[#0B4F8A]';
  }, [timeLeft]);

  const progressDashOffset = useMemo(() => {
    const circumference = 2 * Math.PI * 34;
    return circumference * (1 - timeLeft / QUESTION_SECONDS);
  }, [timeLeft]);

  const lifelineDashOffset = useMemo(() => {
    const circumference = 2 * Math.PI * 46;
    const sec = realWorldModal?.secondsLeft ?? LIFELINE_SECONDS;
    return circumference * (1 - sec / LIFELINE_SECONDS);
  }, [realWorldModal?.secondsLeft]);

  const tierSurface =
    topic.tier === 'gold'
      ? 'border-amber-300 bg-gradient-to-b from-amber-50/70 to-white'
      : topic.tier === 'silver'
        ? 'border-slate-300 bg-gradient-to-b from-slate-100/80 to-white'
        : 'border-slate-200 bg-white';

  const displayedSpeedBonus = currentAnswer
    ? currentAnswer.speedPointsEarned
    : calculateSpeedBonus(timeLeft);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-5">
      {/* شريط وسائل المساعدة الأربع في الأعلى */}
      <section
        aria-label="وسائل المساعدة الأربع"
        className="bg-white rounded-2xl border border-slate-200 shadow-sm p-3.5 sm:p-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <span className="text-xs font-bold text-slate-600">
            وسائل المساعدة الأربع (متاحة لمرة واحدة في هذا الاختبار وتتجدد مع كل تخصص جديد)
          </span>
          {realWorldModal && (
            <span className="text-xs font-bold text-[#0B4F8A]">
              مؤقت السؤال متوقف مؤقتاً لحين انتهاء وسيلة المساعدة
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {/* 1. حذف إجابتين */}
          <button
            type="button"
            disabled={lifelinesUsed.fiftyFifty || isResolved || isReplacing || Boolean(realWorldModal)}
            onClick={handleFiftyFifty}
            className={`px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all whitespace-nowrap ${
              lifelinesUsed.fiftyFifty
                ? 'bg-slate-100 border-slate-200 text-slate-400 line-through cursor-not-allowed opacity-65'
                : isResolved || isReplacing || realWorldModal
                  ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-sky-50/70 border-sky-200 text-[#0B4F8A] hover:bg-sky-100 cursor-pointer'
            }`}
          >
            <Scissors className="w-4 h-4 shrink-0" />
            <span>حذف إجابتين (50:50)</span>
          </button>

          {/* 2. تغيير السؤال */}
          <button
            type="button"
            disabled={lifelinesUsed.changeQuestion || isResolved || isReplacing || Boolean(realWorldModal)}
            onClick={handleChangeQuestion}
            className={`px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all whitespace-nowrap ${
              lifelinesUsed.changeQuestion
                ? 'bg-slate-100 border-slate-200 text-slate-400 line-through cursor-not-allowed opacity-65'
                : isResolved || isReplacing || realWorldModal
                  ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-amber-50/80 border-amber-200 text-amber-800 hover:bg-amber-100 cursor-pointer'
            }`}
          >
            {isReplacing ? (
              <Loader2 className="w-4 h-4 shrink-0 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4 shrink-0" />
            )}
            <span>{isReplacing ? 'جاري التغيير...' : 'تغيير السؤال'}</span>
          </button>

          {/* 3. الاتصال بصديق (واقع حقيقي 30 ثانية) */}
          <button
            type="button"
            disabled={lifelinesUsed.friend || isResolved || isReplacing || Boolean(realWorldModal)}
            onClick={handleOpenFriendModal}
            className={`px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all whitespace-nowrap ${
              lifelinesUsed.friend
                ? 'bg-slate-100 border-slate-200 text-slate-400 line-through cursor-not-allowed opacity-65'
                : isResolved || isReplacing || realWorldModal
                  ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-emerald-50/70 border-emerald-200 text-emerald-800 hover:bg-emerald-100 cursor-pointer'
            }`}
          >
            <PhoneCall className="w-4 h-4 shrink-0" />
            <span>الاتصال بصديق</span>
          </button>

          {/* 4. الاستعانة بالجمهور (واقع حقيقي 30 ثانية) */}
          <button
            type="button"
            disabled={lifelinesUsed.audience || isResolved || isReplacing || Boolean(realWorldModal)}
            onClick={handleOpenAudienceModal}
            className={`px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all whitespace-nowrap ${
              lifelinesUsed.audience
                ? 'bg-slate-100 border-slate-200 text-slate-400 line-through cursor-not-allowed opacity-65'
                : isResolved || isReplacing || realWorldModal
                  ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-indigo-50/70 border-indigo-200 text-indigo-800 hover:bg-indigo-100 cursor-pointer'
            }`}
          >
            <Users className="w-4 h-4 shrink-0" />
            <span>الاستعانة بالجمهور</span>
          </button>
        </div>

        {replaceError && (
          <p className="mt-2.5 text-xs font-bold text-rose-600">{replaceError}</p>
        )}
      </section>

      {/* بطاقة السؤال والمؤقت */}
      <section className={`rounded-2xl border shadow-sm p-5 sm:p-8 space-y-6 ${tierSurface}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200/80">
          <div className="flex items-center gap-3.5">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: `${topic.accentColor}16`,
                color: topic.accentColor,
              }}
            >
              <TopicIcon name={topic.iconName} className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                <span>
                  السؤال {currentIndex + 1} من {totalQuestions}
                </span>
                <span aria-hidden="true">·</span>
                <span>الفريق: {team.name}</span>
                <span aria-hidden="true">·</span>
                <span>المستوى: {topic.difficultyLabel}</span>
              </div>
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-slate-900 mt-0.5">
                {topic.title}
                <span className="text-sm font-bold text-[#0B4F8A] mr-2 tabular-nums">
                  ({topic.basePoints} درجات أساسية)
                </span>
              </h2>
            </div>
          </div>

          {/* العداد التنازلي البصري 50 ثانية */}
          <div className="flex items-center gap-3 self-end sm:self-center">
            <div className="text-left">
              <p className="text-xs text-slate-500 font-medium">
                {realWorldModal ? 'مؤقت السؤال متوقف' : 'الوقت المتبقي'}
              </p>
              <p className="text-xs font-bold text-slate-700 tabular-nums">
                نقاط السرعة: +{displayedSpeedBonus}
              </p>
            </div>
            <div className="relative w-20 h-20 flex items-center justify-center shrink-0">
              <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                <circle
                  cx="40"
                  cy="40"
                  r="34"
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="6"
                />
                <circle
                  cx="40"
                  cy="40"
                  r="34"
                  fill="none"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 34}
                  strokeDashoffset={progressDashOffset}
                  className={`transition-all duration-300 ${timerColorClass}`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span
                  className={`font-mono font-bold text-2xl tabular-nums leading-none ${timerColorClass}`}
                >
                  {timeLeft}
                </span>
                <span className="text-[10px] text-slate-500 font-medium mt-0.5">ثانية</span>
              </div>
            </div>
          </div>
        </div>

        {/* شريط التقدم الأفقي للوقت */}
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              timeLeft <= 7 ? 'bg-rose-600' : timeLeft <= 15 ? 'bg-amber-500' : 'bg-[#0B4F8A]'
            }`}
            style={{ width: `${(timeLeft / QUESTION_SECONDS) * 100}%` }}
          />
        </div>

        {/* نص السؤال */}
        <div className="py-1">
          <h3 className="font-display font-extrabold text-xl sm:text-2xl md:text-[26px] text-slate-900 leading-relaxed">
            {question.question}
          </h3>
        </div>

        {/* الخيارات الأربعة */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {question.options.map((option, idx) => {
            const isHidden = hiddenIndices.includes(idx);
            const isCorrectOption = idx === question.correctIndex;
            const isSelected = currentAnswer?.selectedIndex === idx;

            let cardStyle =
              'bg-white border-slate-200 hover:border-[#0B4F8A] hover:bg-sky-50/40 text-slate-900 cursor-pointer';

            if (isHidden) {
              cardStyle =
                'bg-slate-50 border-slate-100 text-slate-300 opacity-35 cursor-not-allowed select-none';
            } else if (isResolved) {
              if (isCorrectOption) {
                cardStyle =
                  'bg-emerald-50 border-emerald-500 text-emerald-950 ring-2 ring-emerald-500/20 cursor-default';
              } else if (isSelected && !isCorrectOption) {
                cardStyle =
                  'bg-rose-50 border-rose-500 text-rose-950 ring-2 ring-rose-500/20 cursor-default';
              } else {
                cardStyle = 'bg-slate-50/70 border-slate-200 text-slate-500 cursor-default';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={isResolved || isHidden || isReplacing || Boolean(realWorldModal)}
                onClick={() => handleSelectOption(idx)}
                className={`text-right rounded-xl border-2 p-4 sm:p-5 transition-all duration-150 flex items-center justify-between gap-3 min-h-[72px] ${cardStyle}`}
              >
                <div className="flex items-center gap-3.5">
                  <span
                    className={`w-9 h-9 rounded-lg font-display font-extrabold text-base flex items-center justify-center shrink-0 ${
                      isResolved && isCorrectOption
                        ? 'bg-emerald-600 text-white'
                        : isResolved && isSelected && !isCorrectOption
                          ? 'bg-rose-600 text-white'
                          : isHidden
                            ? 'bg-slate-200 text-slate-400'
                            : 'bg-slate-100 text-[#0B4F8A]'
                    }`}
                  >
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span className="font-bold text-base sm:text-lg leading-snug">
                    {isHidden ? 'تم حذف هذا الخيار' : option}
                  </span>
                </div>

                {isResolved && isCorrectOption && (
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                )}
                {isResolved && isSelected && !isCorrectOption && (
                  <XCircle className="w-6 h-6 text-rose-600 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* التقييم الفوري عند الإجابة أو انتهاء الوقت */}
        {isResolved && currentAnswer && (
          <div
            className={`rounded-xl border p-4 sm:p-5 space-y-1.5 ${
              currentAnswer.isCorrect
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-rose-50 border-rose-200 text-rose-950'
            }`}
          >
            <div className="flex flex-wrap items-center gap-2 font-display font-extrabold text-base sm:text-lg">
              {currentAnswer.isCorrect ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>
                    إجابة صحيحة! حصل الفريق على{' '}
                    {currentAnswer.basePointsEarned + currentAnswer.speedPointsEarned} درجة
                  </span>
                  <span className="text-sm font-bold text-emerald-800 tabular-nums">
                    ({currentAnswer.basePointsEarned} أساسية + {currentAnswer.speedPointsEarned} سرعة)
                  </span>
                </>
              ) : currentAnswer.timedOut ? (
                <>
                  <Clock className="w-5 h-5 text-rose-600 shrink-0" />
                  <span>
                    انتهى الوقت (50 ثانية) — الإجابة الصحيحة:{' '}
                    {question.options[question.correctIndex]}
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  <span>
                    إجابة خاطئة — الإجابة الصحيحة هي: {question.options[question.correctIndex]}
                  </span>
                </>
              )}
            </div>
            {question.explanation && (
              <p className="text-sm opacity-90 flex items-center gap-1.5">
                <Volume2 className="w-4 h-4 shrink-0 opacity-70" />
                <span>{question.explanation}</span>
              </p>
            )}
          </div>
        )}

        {/* شريط التنقل بين الأسئلة (بدون أي زر للخروج أو العودة لقائمة التخصصات) */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          {session.mode === 'subject' ? (
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={handleGoPrev}
              className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-800 font-display font-bold text-sm transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <ArrowRight className="w-4 h-4" />
              <span>السؤال السابق</span>
            </button>
          ) : (
            <span className="text-xs font-medium text-slate-500">
              يُستكمل الاختبار حتى السؤال الأخير لعرض النتيجة
            </span>
          )}

          <div className="flex items-center gap-2.5 mr-auto">
            {currentIndex < totalQuestions - 1 ? (
              (() => {
                const nextReady = Boolean(session.questions[currentIndex + 1]);
                const canAdvance = (isResolved || Boolean(answersByIndex[currentIndex])) && nextReady;
                return (
                  <button
                    type="button"
                    disabled={!canAdvance}
                    onClick={handleGoNext}
                    className="px-5 py-3 rounded-xl bg-[#0B4F8A] hover:bg-[#093F6E] disabled:opacity-45 disabled:cursor-not-allowed text-white font-display font-bold text-sm sm:text-base shadow-sm transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    {!nextReady && isResolved ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>جاري تجهيز التالي...</span>
                      </>
                    ) : (
                      <>
                        <span>السؤال التالي</span>
                        <ArrowLeft className="w-4 h-4" />
                      </>
                    )}
                  </button>
                );
              })()
            ) : (
              <button
                type="button"
                disabled={!allAnswered}
                onClick={handleFinishAll}
                className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 disabled:cursor-not-allowed text-white font-display font-bold text-sm sm:text-base shadow-sm transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {session.mode === 'subject'
                    ? 'إنهاء الاختبار وعرض النتيجة'
                    : 'عرض النتائج النهائية'}
                </span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* نافذة التنبيه الإلزامي عند محاولة الخروج أو الرجوع (بدون زر انسحاب) */}
      {showBlockedExitModal && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="locked-exit-title"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-amber-200 shadow-2xl max-w-md w-full p-6 space-y-5">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h3 id="locked-exit-title" className="font-display font-extrabold text-lg text-slate-900">
                  الاختبار قيد التنفيذ
                </h3>
                <p className="text-sm font-medium text-slate-700 leading-relaxed">
                  لا يمكن الخروج أو العودة إلى قائمة التخصصات قبل إكمال جميع أسئلة هذا الاختبار وظهور النتيجة النهائية.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onCloseBlockedExitModal}
              className="w-full py-2.5 px-4 rounded-xl bg-[#0B4F8A] hover:bg-[#093F6E] text-white font-display font-bold text-sm cursor-pointer"
            >
              متابعة الاختبار
            </button>
          </div>
        </div>
      )}

      {/* نافذة وسائل المساعدة الحقيقية (الاتصال بصديق / الاستعانة بالجمهور — 30 ثانية) */}
      {realWorldModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="realworld-lifeline-title"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 sm:p-8 text-center space-y-6">
            <div className="flex flex-col items-center gap-3">
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                  realWorldModal.type === 'friend'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-indigo-50 text-indigo-700'
                }`}
              >
                {realWorldModal.type === 'friend' ? (
                  <PhoneCall className="w-7 h-7" />
                ) : (
                  <Users className="w-7 h-7" />
                )}
              </div>

              <h3
                id="realworld-lifeline-title"
                className="font-display font-extrabold text-xl text-slate-900"
              >
                {realWorldModal.type === 'friend'
                  ? 'الاتصال بصديق (30 ثانية)'
                  : 'الاستعانة بالجمهور في القاعة (30 ثانية)'}
              </h3>
            </div>

            {!realWorldModal.started ? (
              <>
                <p className="text-sm sm:text-base font-medium text-slate-700 leading-relaxed">
                  {realWorldModal.type === 'friend'
                    ? 'قم بالاتصال بصديقك عبر هاتفك الآن، وعند بدء المكالمة اضغط على زر ابدأ.'
                    : 'وجّه السؤال إلى الجمهور الحاضر في القاعة الآن، وعند بدء أخذ الآراء اضغط على زر ابدأ.'}
                </p>

                <button
                  type="button"
                  onClick={handleStartRealWorldTimer}
                  className="w-full py-3.5 px-6 rounded-xl bg-[#0B4F8A] hover:bg-[#093F6E] text-white font-display font-extrabold text-lg shadow-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>ابدأ</span>
                </button>
              </>
            ) : (
              <div className="space-y-4">
                <div className="relative w-32 h-32 mx-auto flex items-center justify-center">
                  <svg className="w-32 h-32 -rotate-90" viewBox="0 0 110 110">
                    <circle
                      cx="55"
                      cy="55"
                      r="46"
                      fill="none"
                      stroke="#E2E8F0"
                      strokeWidth="8"
                    />
                    <circle
                      cx="55"
                      cy="55"
                      r="46"
                      fill="none"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 46}
                      strokeDashoffset={lifelineDashOffset}
                      className={`transition-all duration-300 ${
                        realWorldModal.secondsLeft <= 5
                          ? 'stroke-rose-600'
                          : realWorldModal.type === 'friend'
                            ? 'stroke-emerald-600'
                            : 'stroke-indigo-600'
                      }`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span
                      className={`font-mono font-bold text-4xl tabular-nums leading-none ${
                        realWorldModal.secondsLeft <= 5 ? 'text-rose-600' : 'text-slate-900'
                      }`}
                    >
                      {realWorldModal.secondsLeft}
                    </span>
                    <span className="text-xs text-slate-500 font-bold mt-1">ثانية</span>
                  </div>
                </div>

                <p className="text-sm font-bold text-slate-700">
                  {realWorldModal.finished
                    ? realWorldModal.type === 'friend'
                      ? 'انتهى وقت الاتصال! جاري العودة للسؤال...'
                      : 'انتهى وقت الاستعانة بالجمهور! جاري العودة للسؤال...'
                    : realWorldModal.type === 'friend'
                      ? 'المكالمة قيد الاحتساب... استمع لإجابة صديقك'
                      : 'جاري أخذ رأي الجمهور في القاعة...'}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
