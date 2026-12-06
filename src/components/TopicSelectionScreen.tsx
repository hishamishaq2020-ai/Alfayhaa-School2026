import { Award, Play, Sparkles, Trophy } from 'lucide-react';
import { REGULAR_TOPICS, SPECIAL_TOPICS } from '../data/topics';
import { CompletedTestRecord, TeamInfo, TopicDefinition } from '../types/quiz';
import { TopicIcon } from './TopicIcon';

interface TopicSelectionScreenProps {
  team: TeamInfo;
  completedTests: CompletedTestRecord[];
  onStartChallenge20: () => void;
}

export function TopicSelectionScreen({
  team,
  completedTests,
  onStartChallenge20,
}: TopicSelectionScreenProps) {
  const cumulativePoints = completedTests.reduce((sum, t) => sum + t.totalScore, 0);
  const attemptsCount = completedTests.length;

  const renderShowcaseCard = (topic: TopicDefinition) => (
    <div
      key={topic.id}
      aria-label={`${topic.order}. ${topic.title}`}
      className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col justify-between min-h-[118px] shadow-2xs select-none"
    >
      <div className="flex items-start justify-between gap-2 w-full">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{
            backgroundColor: `${topic.accentColor}14`,
            color: topic.accentColor,
          }}
        >
          <TopicIcon name={topic.iconName} className="w-5 h-5" />
        </div>

        <span className="text-xs font-bold text-slate-400 tabular-nums">
          {String(topic.order).padStart(2, '0')}
        </span>
      </div>

      <div className="mt-3">
        <h3 className="font-display font-bold text-slate-900 text-base leading-snug">
          {topic.title}
        </h3>
      </div>

      <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <span className="tabular-nums">السؤال {topic.order}</span>
        <span className="font-bold text-slate-600 tabular-nums">
          {topic.basePoints} درجات
        </span>
      </div>
    </div>
  );

  const renderSpecialShowcaseCard = (topic: TopicDefinition) => {
    const isGold = topic.tier === 'gold';

    return (
      <div
        key={topic.id}
        aria-label={topic.title}
        className={`rounded-2xl border p-5 flex items-center justify-between gap-4 shadow-2xs select-none ${
          isGold
            ? 'bg-gradient-to-br from-amber-50 via-yellow-50/70 to-amber-100/80 border-amber-300'
            : 'bg-gradient-to-br from-slate-100 via-white to-slate-200/80 border-slate-300'
        }`}
      >
        <div className="flex items-center gap-4">
          <div
            className={`w-13 h-13 rounded-2xl flex items-center justify-center shrink-0 shadow-xs ${
              isGold
                ? 'bg-gradient-to-br from-amber-500 to-yellow-600 text-white'
                : 'bg-gradient-to-br from-slate-500 to-slate-700 text-white'
            }`}
          >
            <TopicIcon name={topic.iconName} className="w-6 h-6" />
          </div>

          <div>
            <p className={`text-xs font-bold mb-0.5 ${isGold ? 'text-amber-800' : 'text-slate-600'}`}>
              السؤال رقم {topic.order} ضمن تحدي العشرين · المستوى:{' '}
              {isGold ? 'شديد الصعوبة' : 'متوسط'}
            </p>
            <h3 className="font-display font-extrabold text-xl text-slate-900">
              {topic.title}
            </h3>
            <p className="text-sm text-slate-600 mt-0.5 tabular-nums">
              {topic.basePoints} درجات أساسية + حتى 5 درجات للسرعة
            </p>
          </div>
        </div>

        <span
          className={`hidden sm:inline-block text-xs font-bold px-3 py-1.5 rounded-lg ${
            isGold ? 'bg-amber-200/60 text-amber-900' : 'bg-slate-200/80 text-slate-700'
          }`}
        >
          يُفتح في ختام التحدي
        </span>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* لوحة الفريق والإحصائيات المختصرة (عدد مرات خوض الاختبار + إجمالي الدرجات فقط) وزر البدء الوحيد */}
      <section
        aria-label="ملخص الفريق وبداية تحدي العشرين"
        className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-7 space-y-6"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <p className="text-xs sm:text-sm font-bold text-[#0B4F8A]">
              الفريق المتسابق: {team.name}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A1D3A]">
              تحدي العشرين الثقافي الشامل
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
              رحلة تنافسية فورية من 20 سؤالاً متتالياً تشمل جميع المجالات الـ 18 أدناه، وتُختتم بالسؤال الفضي (19) والسؤال الذهبي (20) بإشراف «ملهم».
            </p>
          </div>

          {/* عدد مرات خوض الاختبار + إجمالي الدرجات فقط */}
          <div className="flex flex-wrap items-center gap-6 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                <Trophy className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">عدد مرات خوض التحدي</p>
                <p className="font-display font-extrabold text-slate-900 text-2xl tabular-nums">
                  {attemptsCount}
                </p>
              </div>
            </div>

            <div className="h-10 w-px bg-slate-200 hidden sm:block" />

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-sky-50 text-[#0B4F8A] flex items-center justify-center shrink-0">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">إجمالي الدرجات</p>
                <p className="font-display font-extrabold text-[#0B4F8A] text-2xl tabular-nums">
                  {cumulativePoints} درجة
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* زر الدخول الوحيد للاختبار: تحدي العشرين */}
        <div className="pt-5 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs sm:text-sm text-slate-600">
            اضغط على زر <strong className="text-slate-900">«تحدي العشرين»</strong> للبدء الفوري — الأسئلة جاهزة دون أي انتظار وتتجدد تلقائياً في كل جولة.
          </div>

          <button
            type="button"
            onClick={onStartChallenge20}
            className="w-full sm:w-auto min-w-[270px] py-3.5 px-8 rounded-2xl bg-[#0A1D3A] hover:bg-[#14305E] text-white font-display font-extrabold text-lg shadow-md transition-all inline-flex items-center justify-center gap-3 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Play className="w-5 h-5 fill-current text-[#F5B700]" />
            <span>تحدي العشرين</span>
            <span className="text-xs sm:text-sm font-medium text-slate-200 tabular-nums">
              (ابدأ الآن · 20 سؤالاً)
            </span>
          </button>
        </div>
      </section>

      {/* استعراض المجالات الثمانية عشر المشمولة داخل تحدي العشرين (عرض فقط بدون اختبار مستقل) */}
      <section aria-label="المجالات المشمولة في تحدي العشرين" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-extrabold text-slate-800">
            مكونات تحدي العشرين (18 مجالاً معرفياً)
          </h2>
          <span className="text-xs font-medium text-slate-500">
            بطاقات استعراضية لمجالات التحدي · 5 درجات أساسية لكل سؤال
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
          {REGULAR_TOPICS.map(renderShowcaseCard)}
        </div>
      </section>

      {/* بطاقتا الختام الاستعراضيتان: السؤال الفضي والسؤال الذهبي (يُفتحان فقط عبر تحدي العشرين) */}
      <section aria-label="سؤالا الختام الفضي والذهبي" className="space-y-3 pb-4">
        <h2 className="text-base sm:text-lg font-extrabold text-slate-800 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-600" />
          <span>سؤالا الحسم في ختام «تحدي العشرين»</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SPECIAL_TOPICS.map(renderSpecialShowcaseCard)}
        </div>
      </section>
    </div>
  );
}
