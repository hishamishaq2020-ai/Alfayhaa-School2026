import { useEffect } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Trophy,
  Users,
  XCircle,
} from 'lucide-react';
import { AnsweredRecord, TeamInfo } from '../types/quiz';
import { soundEngine } from '../utils/sound';

interface ResultsScreenProps {
  team: TeamInfo;
  schoolLogo: string;
  testTitle: string;
  records: AnsweredRecord[];
  onBackToTopics: () => void;
}

const CONFETTI_COLORS = ['#0B4F8A', '#D97706', '#059669', '#0284C7', '#F59E0B'];

export function ResultsScreen({
  team,
  schoolLogo,
  testTitle,
  records,
  onBackToTopics,
}: ResultsScreenProps) {
  useEffect(() => {
    soundEngine.playVictory();
  }, []);

  const totalBasePoints = records.reduce((sum, r) => sum + r.basePointsEarned, 0);
  const totalSpeedPoints = records.reduce((sum, r) => sum + r.speedPointsEarned, 0);
  const totalScore = totalBasePoints + totalSpeedPoints;
  const correctCount = records.filter((r) => r.isCorrect).length;
  const wrongCount = records.length - correctCount;

  const accuracyPct =
    records.length > 0 ? Math.round((correctCount / records.length) * 100) : 0;

  const performanceTitle =
    accuracyPct >= 85
      ? 'إنجاز استثنائي وتفوق باهر!'
      : accuracyPct >= 65
        ? 'أداء متميز ومنافسة رائعة!'
        : accuracyPct >= 45
          ? 'نتيجة طيبة ومجهود مشكور!'
          : 'مشاركة مميزة وبداية موفقة!';

  return (
    <div className="relative overflow-hidden max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-16 h-64 overflow-hidden z-10"
      >
        {Array.from({ length: 18 }).map((_, i) => (
          <motion.span
            key={i}
            initial={{ y: -20, opacity: 0.95, rotate: 0 }}
            animate={{ y: 260, opacity: 0, rotate: i % 2 === 0 ? 180 : -180 }}
            transition={{
              duration: 2.2 + (i % 4) * 0.4,
              delay: (i % 6) * 0.14,
              ease: 'easeOut',
            }}
            className="absolute top-0 w-2.5 h-2.5 rounded-xs"
            style={{
              left: `${5 + ((i * 5.2) % 90)}%`,
              backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
            }}
          />
        ))}
      </div>

      {/* بطاقة النتيجة الاحتفالية الرئيسية */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative z-20 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-10 text-center space-y-6"
      >
        <div className="flex flex-col items-center gap-3">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-white flex items-center justify-center shadow-md">
            <Trophy className="w-10 h-10" />
          </div>
          <p className="text-xs sm:text-sm font-bold text-[#0B4F8A]">
            إتمام اختبار: {testTitle} · مدرسة الفيحاء لتدريس القرآن الكريم وعلومه بسمائل
          </p>
          <h1 className="font-display font-extrabold text-2xl sm:text-4xl text-slate-900">
            {performanceTitle}
          </h1>
        </div>

        {/* بيانات الفريق */}
        <div className="bg-slate-50 rounded-2xl border border-slate-200/80 p-5 max-w-2xl mx-auto space-y-2">
          <div className="flex items-center justify-center gap-3">
            <img
              src={schoolLogo}
              alt="شعار المدرسة"
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-xl object-cover border border-slate-200 select-none pointer-events-none"
            />
            <div className="text-right">
              <p className="text-xs text-slate-500">الفريق المتسابق</p>
              <h2 className="font-display font-extrabold text-xl text-slate-900">
                {team.name}
              </h2>
            </div>
          </div>

          {team.members.length > 0 && (
            <div className="pt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm text-slate-700">
              <span className="inline-flex items-center gap-1 font-bold text-slate-600">
                <Users className="w-4 h-4 text-[#0B4F8A]" />
                <span>أعضاء الفريق:</span>
              </span>
              <span>{team.members.join(' · ')}</span>
            </div>
          )}
        </div>

        {/* المجموع النهائي وتفصيل الدرجات */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
          <div className="rounded-2xl border border-[#0B4F8A]/25 bg-sky-50/70 p-5">
            <p className="text-xs font-bold text-[#0B4F8A]">النقاط المكتسبة في هذه الجولة</p>
            <p className="font-display font-extrabold text-4xl text-slate-900 mt-1 tabular-nums">
              {totalScore}
            </p>
            <p className="text-xs text-slate-500 mt-1">أُضيفت تلقائياً إلى المجموع الكلي</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-bold text-slate-600 flex items-center justify-center gap-1">
              <Award className="w-3.5 h-3.5 text-amber-600" />
              <span>الدرجات الأساسية</span>
            </p>
            <p className="font-display font-extrabold text-3xl text-slate-900 mt-1 tabular-nums">
              {totalBasePoints}
            </p>
            <p className="text-xs text-slate-500 mt-1">درجات الأسئلة الصحيحة</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-bold text-slate-600 flex items-center justify-center gap-1">
              <Clock className="w-3.5 h-3.5 text-emerald-600" />
              <span>نقاط السرعة</span>
            </p>
            <p className="font-display font-extrabold text-3xl text-emerald-700 mt-1 tabular-nums">
              +{totalSpeedPoints}
            </p>
            <p className="text-xs text-slate-500 mt-1">مكافأة سرعة الإجابة</p>
          </div>
        </div>

        {/* ملخص الإجابات الصحيحة والخاطئة */}
        <div className="flex flex-wrap items-center justify-center gap-6 pt-2 text-base font-bold">
          <div className="inline-flex items-center gap-2 text-emerald-700">
            <CheckCircle2 className="w-5 h-5" />
            <span className="tabular-nums">الإجابات الصحيحة: {correctCount}</span>
          </div>
          <div className="h-5 w-px bg-slate-200 hidden sm:block" />
          <div className="inline-flex items-center gap-2 text-rose-700">
            <XCircle className="w-5 h-5" />
            <span className="tabular-nums">الإجابات الخاطئة / المنتهية: {wrongCount}</span>
          </div>
        </div>

        {/* زر العودة إلى قائمة التخصصات */}
        <div className="pt-3">
          <button
            type="button"
            onClick={onBackToTopics}
            className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl bg-[#0B4F8A] hover:bg-[#093F6E] text-white font-display font-extrabold text-lg shadow-md transition-all cursor-pointer"
          >
            <ArrowRight className="w-5 h-5" />
            <span>العودة إلى قائمة التخصصات</span>
          </button>
        </div>
      </motion.section>

      {/* سجل إجابات الجولة */}
      {records.length > 0 && (
        <section className="relative z-20 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-4">
          <h3 className="font-display font-extrabold text-lg text-slate-900">
            سجل أسئلة هذه الجولة ({records.length} {records.length === 1 ? 'سؤال' : 'أسئلة'})
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {records.map((rec, idx) => (
              <div
                key={`${rec.questionId}_${idx}`}
                className={`rounded-xl border p-3.5 flex items-start justify-between gap-3 ${
                  rec.isCorrect
                    ? 'bg-emerald-50/40 border-emerald-200'
                    : 'bg-rose-50/40 border-rose-200'
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                    <span className="tabular-nums">{idx + 1}.</span>
                    <span>{rec.topicTitle}</span>
                    {rec.tier !== 'regular' && (
                      <span className={rec.tier === 'gold' ? 'text-amber-700' : 'text-slate-600'}>
                        · {rec.tier === 'gold' ? 'ذهبي' : 'فضي'}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-bold text-slate-800 line-clamp-2">
                    {rec.questionText}
                  </p>
                </div>

                <div className="text-left shrink-0">
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-bold ${
                      rec.isCorrect ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {rec.isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>صحيح</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" />
                        <span>{rec.timedOut ? 'انتهى الوقت' : 'خطأ'}</span>
                      </>
                    )}
                  </span>
                  <p className="text-xs font-bold text-slate-700 mt-1 tabular-nums">
                    +{rec.basePointsEarned + rec.speedPointsEarned} درجة
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
