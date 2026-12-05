import {
  AlertCircle,
  ArrowLeft,
  Award,
  CheckCircle2,
  Loader2,
  Play,
  RefreshCw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { REGULAR_TOPICS, SPECIAL_TOPICS } from '../data/topics';
import {
  CompletedTestRecord,
  TeamInfo,
  TopicDefinition,
} from '../types/quiz';
import { TopicIcon } from './TopicIcon';

interface TopicSelectionScreenProps {
  team: TeamInfo;
  completedTests: CompletedTestRecord[];
  isLoadingQuestions: boolean;
  loadingLabel: string;
  loadError: string | null;
  onRetryLoad: () => void;
  onDismissError: () => void;
  onStartTopicTest: (topic: TopicDefinition) => void;
  onStartChallenge20: () => void;
}

export function TopicSelectionScreen({
  team,
  completedTests,
  isLoadingQuestions,
  loadingLabel,
  loadError,
  onRetryLoad,
  onDismissError,
  onStartTopicTest,
  onStartChallenge20,
}: TopicSelectionScreenProps) {
  const cumulativePoints = completedTests.reduce((sum, t) => sum + t.totalScore, 0);

  // Track attempts & best score per specialization/mode
  const statsMap = new Map<
    string,
    { attempts: number; bestScore: number; latestScore: number }
  >();
  for (const rec of completedTests) {
    const key = rec.mode === 'challenge20' ? 'challenge20' : rec.topicId ?? rec.id;
    const prev = statsMap.get(key);
    if (!prev) {
      statsMap.set(key, {
        attempts: 1,
        bestScore: rec.totalScore,
        latestScore: rec.totalScore,
      });
    } else {
      statsMap.set(key, {
        attempts: prev.attempts + 1,
        bestScore: Math.max(prev.bestScore, rec.totalScore),
        latestScore: rec.totalScore,
      });
    }
  }

  const completedSummaryList = Array.from(
    completedTests
      .reduce((acc, rec) => {
        const key = rec.mode === 'challenge20' ? 'challenge20' : rec.topicId ?? rec.title;
        acc.set(key, rec);
        return acc;
      }, new Map<string, CompletedTestRecord>())
      .values()
  );

  const renderRegularCard = (topic: TopicDefinition) => {
    const stats = statsMap.get(topic.id);
    const hasCompleted = Boolean(stats);

    return (
      <button
        key={topic.id}
        type="button"
        disabled={isLoadingQuestions}
        onClick={() => onStartTopicTest(topic)}
        className="group text-right rounded-xl border border-slate-200 bg-white hover:border-[#0B4F8A]/60 hover:shadow-md hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-wait p-4 transition-all duration-150 flex flex-col justify-between min-h-[132px] shadow-sm cursor-pointer"
      >
        <div className="flex items-start justify-between gap-2 w-full">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105"
            style={{
              backgroundColor: `${topic.accentColor}14`,
              color: topic.accentColor,
            }}
          >
            <TopicIcon name={topic.iconName} className="w-5 h-5" />
          </div>

          {hasCompleted ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>تم الإنجاز</span>
            </span>
          ) : (
            <span className="text-xs font-bold text-slate-400 tabular-nums">
              {String(topic.order).padStart(2, '0')}
            </span>
          )}
        </div>

        <div className="mt-3">
          <h3 className="font-display font-bold text-slate-900 text-base leading-snug">
            {topic.title}
          </h3>
          {topic.subtitle && (
            <p className="text-xs text-slate-500 mt-0.5">{topic.subtitle}</p>
          )}
        </div>

        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs w-full">
          {hasCompleted && stats ? (
            <span className="font-bold text-slate-700 tabular-nums">
              أعلى درجة: {stats.bestScore}
            </span>
          ) : (
            <span className="text-slate-500 font-medium tabular-nums">
              5 أسئلة · {topic.basePoints} درجات
            </span>
          )}

          <span className="text-[#0B4F8A] font-bold inline-flex items-center gap-1">
            <span>{hasCompleted ? 'تحدٍ جديد' : 'ابدأ'}</span>
            {hasCompleted ? (
              <RefreshCw className="w-3 h-3" />
            ) : (
              <ArrowLeft className="w-3 h-3" />
            )}
          </span>
        </div>
      </button>
    );
  };

  const renderSpecialCard = (topic: TopicDefinition) => {
    const stats = statsMap.get(topic.id);
    const hasCompleted = Boolean(stats);
    const isGold = topic.tier === 'gold';

    return (
      <button
        key={topic.id}
        type="button"
        disabled={isLoadingQuestions}
        onClick={() => onStartTopicTest(topic)}
        className={`group text-right rounded-2xl border p-5 sm:p-6 transition-all duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-wait cursor-pointer ${
          isGold
            ? 'bg-gradient-to-br from-amber-50 via-yellow-50/70 to-amber-100/80 border-amber-300 hover:border-amber-500'
            : 'bg-gradient-to-br from-slate-100 via-white to-slate-200/80 border-slate-300 hover:border-slate-500'
        }`}
      >
        <div className="flex items-center gap-4">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${
              isGold
                ? 'bg-gradient-to-br from-amber-500 to-yellow-600 text-white'
                : 'bg-gradient-to-br from-slate-500 to-slate-700 text-white'
            }`}
          >
            <TopicIcon name={topic.iconName} className="w-7 h-7" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold mb-0.5">
              <span className={isGold ? 'text-amber-800' : 'text-slate-600'}>
                بطاقة التحدي المميزة · مستوى {topic.difficultyLabel}
              </span>
              {hasCompleted && (
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <span aria-hidden="true">·</span>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>تم الإنجاز</span>
                </span>
              )}
            </div>
            <h3 className="font-display font-extrabold text-xl text-slate-900">
              {topic.title}
            </h3>
            <p className="text-sm text-slate-600 mt-0.5 tabular-nums">
              {topic.basePoints} درجات أساسية + حتى 5 درجات للسرعة
              {hasCompleted && stats ? ` · أعلى نتيجة: ${stats.bestScore}` : ''}
            </p>
          </div>
        </div>

        <div className="shrink-0">
          <span
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white shadow-sm ${
              isGold
                ? 'bg-amber-600 group-hover:bg-amber-700'
                : 'bg-slate-700 group-hover:bg-slate-800'
            } transition-colors whitespace-nowrap`}
          >
            <span>{hasCompleted ? 'سؤال جديد' : 'خوض التحدي'}</span>
            {hasCompleted ? <RefreshCw className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
          </span>
        </div>
      </button>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* شريط الإحصائيات والنقاط التراكمية في الأعلى تحت الترويسة مباشرة */}
      <section
        aria-label="لوحة الإحصائيات والنقاط التراكمية"
        className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-bold text-[#0B4F8A]">
              شاشة اختيار التخصصات · الفريق: {team.name}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              تحدي العشرين — التخصصات المستقلة
            </h1>
            <p className="text-sm text-slate-600">
              كل تخصص مستقل بذاته بأسئلة متجددة ووسائل مساعدة مُفعّلة بالكامل في كل مرة تدخله، أو اختر «تحدي العشرين» الشامل.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-sky-50 text-[#0B4F8A] flex items-center justify-center shrink-0">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">إجمالي النقاط النهائية المكتسبة</p>
                <p className="font-display font-extrabold text-[#0B4F8A] text-2xl tabular-nums">
                  {cumulativePoints} درجة
                </p>
              </div>
            </div>

            <div className="h-10 w-px bg-slate-200 hidden sm:block" />

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                <Trophy className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">الاختبارات والتخصصات المكتملة</p>
                <p className="font-display font-extrabold text-slate-900 text-2xl tabular-nums">
                  {completedTests.length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* قائمة بالتخصصات التي أنجزها الفريق ودرجاته فيها */}
        <div className="pt-3 border-t border-slate-100">
          {completedSummaryList.length === 0 ? (
            <p className="text-xs sm:text-sm text-slate-500">
              لم يُنجز الفريق أي تخصص بعد — اختر تخصصاً من البطاقات أدناه أو ابدأ «تحدي العشرين» لاحتساب النقاط.
            </p>
          ) : (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm">
              <span className="font-bold text-slate-700">التخصصات والاختبارات المنجزة:</span>
              {completedSummaryList.map((item, idx) => (
                <span key={item.id} className="inline-flex items-center gap-1.5 text-slate-700">
                  {idx > 0 && (
                    <span aria-hidden="true" className="text-slate-300 ml-2">
                      ·
                    </span>
                  )}
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="font-bold text-slate-900">{item.title}:</span>
                  <span className="font-bold text-[#0B4F8A] tabular-nums">
                    {item.totalScore} درجة
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* رسالة خطأ في حال تعذر التوليد */}
      {loadError && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-rose-950"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 mt-0.5 shrink-0" />
            <div>
              <p className="font-display font-bold text-base">تعذر تجهيز الأسئلة</p>
              <p className="text-sm text-rose-800 mt-0.5">{loadError}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onDismissError}
              className="px-3.5 py-2 rounded-lg border border-rose-300 bg-white text-xs font-bold text-rose-800 hover:bg-rose-100 cursor-pointer"
            >
              إغلاق
            </button>
            <button
              type="button"
              onClick={onRetryLoad}
              className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
            >
              إعادة المحاولة
            </button>
          </div>
        </div>
      )}

      {/* شبكة التخصصات الثمانية عشر */}
      <section aria-label="المجالات الثقافية الثمانية عشر" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-extrabold text-slate-800">
            المجالات المستقلة (18 مجالاً · 5 أسئلة متجددة في كل اختبار)
          </h2>
          <span className="text-xs font-medium text-slate-500">
            المستوى: مناسب للطلبة · 5 درجات للسؤال
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
          {REGULAR_TOPICS.map(renderRegularCard)}
        </div>
      </section>

      {/* البطاقتان المميزتان: الفضي والذهبي */}
      <section aria-label="البطاقات المميزة الفضي والذهبي" className="space-y-3 pt-1">
        <h2 className="text-base sm:text-lg font-extrabold text-slate-800 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-600" />
          <span>سؤالا التميز (الفضي والذهبي)</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SPECIAL_TOPICS.map(renderSpecialCard)}
        </div>
      </section>

      {/* الزر الرئيسي الكبير لخوض المسابقة الشاملة: تحدي العشرين */}
      <div className="pt-2 pb-4 flex flex-col items-center justify-center gap-2">
        <button
          type="button"
          disabled={isLoadingQuestions}
          onClick={onStartChallenge20}
          className="w-full sm:w-auto min-w-[320px] py-4 px-10 rounded-2xl bg-[#0A1D3A] hover:bg-[#14305E] disabled:opacity-60 disabled:cursor-wait text-white font-display font-extrabold text-lg sm:text-xl shadow-md transition-all flex items-center justify-center gap-3 cursor-pointer"
        >
          <Play className="w-5 h-5 fill-current text-[#F5B700]" />
          <span>تحدي العشرين</span>
          <span className="text-sm font-medium text-slate-200 tabular-nums">
            (20 سؤالاً متتالياً)
          </span>
        </button>
        <p className="text-xs text-slate-500">
          يضم 18 سؤالاً من جميع المجالات + السؤال الفضي + السؤال الذهبي بإعداد المساعد الذكي «ملهم»
        </p>
      </div>

      {/* شاشة تحميل احترافية أثناء توليد الأسئلة بواسطة المساعد الذكي ملهم */}
      {isLoadingQuestions && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-sm w-full p-7 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-sky-50 text-[#0A1D3A] flex items-center justify-center mx-auto">
              <Loader2 className="w-7 h-7 animate-spin" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display font-extrabold text-lg text-slate-900">
                يقوم المساعد الذكي «ملهم» بتجهيز الأسئلة
              </h3>
              <p className="text-sm text-slate-600">{loadingLabel}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
