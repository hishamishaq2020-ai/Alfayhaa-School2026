import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Clock,
  Landmark,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Trophy,
  Users,
} from 'lucide-react';
import { TeamInfo } from '../types/quiz';

interface HomeScreenProps {
  schoolLogo: string;
  schoolPhoto: string;
  initialTeam: TeamInfo;
  focusTrigger: number;
  onStartChallenge: (team: TeamInfo) => void;
}

export function HomeScreen({
  schoolLogo,
  schoolPhoto,
  initialTeam,
  focusTrigger,
  onStartChallenge,
}: HomeScreenProps) {
  const [teamName, setTeamName] = useState(initialTeam.name);
  const [members, setMembers] = useState<string[]>(
    initialTeam.members.length > 0 ? initialTeam.members : ['', '', '']
  );
  const [error, setError] = useState('');
  const [photoFailed, setPhotoFailed] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  const teamInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (focusTrigger > 0 && teamInputRef.current) {
      teamInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      teamInputRef.current.focus();
    }
  }, [focusTrigger]);

  const handleAddMember = () => {
    if (members.length < 8) {
      setMembers([...members, '']);
    }
  };

  const handleRemoveMember = (index: number) => {
    if (members.length <= 1) return;
    setMembers(members.filter((_, i) => i !== index));
  };

  const handleMemberChange = (index: number, value: string) => {
    const updated = [...members];
    updated[index] = value;
    setMembers(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = teamName.trim();
    if (!trimmedName) {
      setError('يرجى إدخال اسم الفريق للمتابعة إلى المسابقة.');
      teamInputRef.current?.focus();
      return;
    }
    setError('');
    const cleanMembers = members.map((m) => m.trim()).filter(Boolean);
    onStartChallenge({
      name: trimmedName,
      members: cleanMembers,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8">
      {/* تخطيط العمودين المطابق للتصميم المرجعي: بطاقة تسجيل الفريق يميناً + بطاقة مدرسة الفيحاء والشروط يساراً */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* الجانب الأيمن: بطاقة تسجيل الفريق المباشرة */}
        <section
          aria-label="تسجيل الفريق المتسابق"
          className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-7 flex flex-col justify-between gap-6"
        >
          <div className="space-y-5">
            {/* شعار واسم مدرسة الفيحاء (مقفل بدون أزرار تعديل) */}
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-xl border border-slate-200 bg-slate-50 overflow-hidden flex items-center justify-center shrink-0">
                {!logoFailed ? (
                  <img
                    src={schoolLogo}
                    alt="شعار مدرسة الفيحاء"
                    referrerPolicy="no-referrer"
                    onError={() => setLogoFailed(true)}
                    className="w-full h-full object-cover select-none pointer-events-none"
                  />
                ) : (
                  <Sparkles className="w-6 h-6 text-[#0A1D3A]" />
                )}
              </div>

              <div className="min-w-0">
                <p className="text-xs font-bold text-[#0B4F8A]">
                  سلطنة عُمان · ولاية سمائل
                </p>
                <h2 className="font-display font-extrabold text-base sm:text-lg text-[#0A1D3A] leading-snug">
                  مدرسة الفيحاء لتدريس القرآن الكريم وعلومه بسمائل
                </h2>
              </div>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              أدخل بيانات الفريق للمشاركة في مسابقة <strong className="text-slate-900">«تحدي العشرين»</strong>، وخُض غمار 20 سؤالاً ثقافياً وعلمياً متنوعة المجالات.
            </p>

            {/* نموذج التسجيل المباشر */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="team-name"
                  className="block text-sm font-bold text-slate-800 mb-1.5"
                >
                  اسم الفريق <span className="text-rose-600">*</span>
                </label>
                <input
                  ref={teamInputRef}
                  id="team-name"
                  type="text"
                  value={teamName}
                  onChange={(e) => {
                    setTeamName(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="مثال: فرسان الفيحاء / نجوم البيان"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0A1D3A]/20 focus:border-[#0A1D3A] transition-all text-sm sm:text-base"
                />
                {error && (
                  <p role="alert" className="mt-1.5 text-xs font-bold text-rose-600">
                    {error}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-[#0B4F8A]" />
                    <span>أسماء أعضاء الفريق</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleAddMember}
                    disabled={members.length >= 8}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-[#0B4F8A] bg-sky-50 hover:bg-sky-100 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>إضافة عضو</span>
                  </button>
                </div>

                <div className="space-y-2 max-h-44 overflow-y-auto pl-0.5">
                  {members.map((member, index) => (
                    <div key={index} className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={member}
                        onChange={(e) => handleMemberChange(index, e.target.value)}
                        placeholder={`اسم العضو ${index + 1}`}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0A1D3A]/20 focus:border-[#0A1D3A] transition-all text-sm"
                      />
                      {members.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMember(index)}
                          aria-label={`حذف العضو ${index + 1}`}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 px-5 rounded-xl bg-[#0A1D3A] hover:bg-[#14305E] text-white font-display font-extrabold text-base shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>دخول التحدي</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </form>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>دخول سريع ومباشر</span>
            </span>
            <span className="font-mono font-semibold text-slate-500" dir="ltr">
              AlfayhaSchool2026
            </span>
          </div>
        </section>

        {/* الجانب الأيسر: البطاقة الزرقاء الداكنة الكبرى بصورة المدرسة الواضحة وشروط المسابقة الثلاثة جنباً إلى جنب */}
        <section
          aria-label="عرض مدرسة الفيحاء وشروط المسابقة"
          className="lg:col-span-8 rounded-2xl overflow-hidden bg-[#0A1D3A] shadow-lg border border-slate-800/30 flex flex-col justify-between"
        >
          {/* الصورة الرئيسية الكبيرة لمدرسة الفيحاء (مقفلة بدون أي أزرار تعديل) */}
          <div className="relative flex-1 min-h-[300px] sm:min-h-[380px] lg:min-h-[410px] bg-[#0A1D3A]">
            {!photoFailed ? (
              <img
                src={schoolPhoto}
                alt="طلاب مدرسة الفيحاء لتدريس القرآن الكريم وعلومه بسمائل"
                referrerPolicy="no-referrer"
                onError={() => setPhotoFailed(true)}
                className="w-full h-full object-cover object-center select-none pointer-events-none"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-[#0F274D] text-slate-200 p-6 text-center">
                <Landmark className="w-14 h-14 mb-3 text-[#F5B700]" />
                <p className="text-lg font-display font-bold">
                  مدرسة الفيحاء لتدريس القرآن الكريم وعلومه بسمائل
                </p>
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-[#0A1D3A] via-[#0A1D3A]/45 to-transparent" />

            <div className="absolute inset-x-0 bottom-0 px-5 sm:px-8 pb-5 sm:pb-7 space-y-1.5">
              <p className="font-display font-bold text-xs sm:text-sm md:text-base text-[#F5B700]">
                مسابقة تحدي العشرين · مدرسة الفيحاء لتدريس القرآن الكريم وعلومه بسمائل
              </p>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-white leading-tight text-balance">
                تحدَّ قدراتك المعرفية وارتقِ إلى منصة التتويج
              </h1>
            </div>
          </div>

          {/* الشروط الثلاثة في 3 أعمدة متجاورة داخل الخلفية الزرقاء الداكنة تماماً كما في الصورة المرجعية */}
          <div className="bg-[#0A1D3A] border-t border-white/10 px-5 sm:px-8 py-5 grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-[#F5B700]">
                <BookOpen className="w-4 h-4 shrink-0" />
                <h2 className="font-display font-extrabold text-sm sm:text-base">
                  20 سؤالاً متجدداً
                </h2>
              </div>
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                أسئلة متنوعة مناسبة للطلبة عبر 18 مجالاً ثقافياً وعلمياً، تليها بطاقتا السؤال الفضي والسؤال الذهبي.
              </p>
            </div>

            <div className="space-y-1.5 sm:border-r sm:border-white/10 sm:pr-5">
              <div className="flex items-center gap-2 text-[#F5B700]">
                <Clock className="w-4 h-4 shrink-0" />
                <h2 className="font-display font-extrabold text-sm sm:text-base">
                  50 ثانية لكل سؤال
                </h2>
              </div>
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                مؤقت تنازلي 50 ثانية مع تصحيح فوري ونقاط سرعة إضافية، مع الوسائل المساعدة المتجددة في كل جولة.
              </p>
            </div>

            <div className="space-y-1.5 sm:border-r sm:border-white/10 sm:pr-5">
              <div className="flex items-center gap-2 text-[#F5B700]">
                <Trophy className="w-4 h-4 shrink-0" />
                <h2 className="font-display font-extrabold text-sm sm:text-base">
                  شرط الفوز والتميز
                </h2>
              </div>
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                جمع أعلى رصيد من النقاط عبر 20 سؤالاً متتالياً بإشراف «ملهم»، وإكمال التحدي حتى منصة التتويج.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
