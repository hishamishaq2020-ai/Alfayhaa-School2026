import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Clock,
  Landmark,
  Plus,
  Sparkles,
  Trash2,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { TeamInfo } from '../types/quiz';

interface HomeScreenProps {
  schoolPhoto: string;
  initialTeam: TeamInfo;
  isLoginModalOpen: boolean;
  onOpenLoginModal: () => void;
  onCloseLoginModal: () => void;
  onStartChallenge: (team: TeamInfo) => void;
}

export function HomeScreen({
  schoolPhoto,
  initialTeam,
  isLoginModalOpen,
  onOpenLoginModal,
  onCloseLoginModal,
  onStartChallenge,
}: HomeScreenProps) {
  const [teamName, setTeamName] = useState(initialTeam.name);
  const [members, setMembers] = useState<string[]>(
    initialTeam.members.length > 0 ? initialTeam.members : ['', '', '']
  );
  const [error, setError] = useState('');
  const [photoFailed, setPhotoFailed] = useState(false);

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
    <div className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8">
      {/* البطاقة الرئيسية المطابقة لهيكلية الصورة المرفقة: صورة كبيرة في الأعلى + شروط المسابقة مدمجة في الإطار الأزرق الداكن */}
      <section className="rounded-[28px] overflow-hidden bg-[#0A1D3A] shadow-xl border border-slate-800/40">
        {/* القسم العلوي: الصورة الرئيسية الكبيرة والواضحة لمدرسة الفيحاء (بدون أي أزرار تعديل) */}
        <div className="relative w-full h-[360px] sm:h-[460px] lg:h-[520px] bg-[#0A1D3A]">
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

          {/* تدرج أزرق داكن ناعم في الجزء السفلي لدمج العنوان مع الإطار الأزرق */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A1D3A] via-[#0A1D3A]/45 to-transparent" />

          {/* العنوان الرئيسي والعنوان الفرعي الذهبي فوق أسفل الصورة */}
          <div className="absolute inset-x-0 bottom-0 px-5 sm:px-10 pb-6 sm:pb-8 text-center sm:text-right space-y-2">
            <p className="font-display font-bold text-sm sm:text-base md:text-lg text-[#F5B700]">
              تحدي العشرين · مدرسة الفيحاء لتدريس القرآن الكريم وعلومه بسمائل
            </p>
            <h1 className="font-display font-extrabold text-2xl sm:text-4xl lg:text-[42px] text-white leading-tight text-balance">
              تحدَّ قدراتك المعرفية وارتقِ إلى منصة التتويج
            </h1>
          </div>
        </div>

        {/* شروط المسابقة مدمجة داخل الإطار الأزرق الداكن أسفل العنوان الرئيسي مباشرة */}
        <div className="bg-[#0A1D3A] px-5 sm:px-10 pb-8 pt-2 divide-y divide-white/15">
          {/* الشرط الأول: عدد الأسئلة */}
          <div className="py-5 space-y-2">
            <div className="flex items-center gap-2.5 text-[#F5B700]">
              <BookOpen className="w-5 h-5 shrink-0" />
              <h2 className="font-display font-extrabold text-lg sm:text-xl">
                20 سؤالاً متجدداً
              </h2>
            </div>
            <p className="text-slate-200 text-sm sm:text-base leading-relaxed">
              أسئلة متنوعة ومناسبة لمستوى الطلبة في 20 مجالاً متكاملاً: 18 مجالاً أساسياً (5 درجات)، بالإضافة إلى السؤال الفضي (10 درجات) والسؤال الذهبي (15 درجة) يجهّزها المساعد الذكي «ملهم».
            </p>
          </div>

          {/* الشرط الثاني: المؤقت الزمني */}
          <div className="py-5 space-y-2">
            <div className="flex items-center gap-2.5 text-[#F5B700]">
              <Clock className="w-5 h-5 shrink-0" />
              <h2 className="font-display font-extrabold text-lg sm:text-xl">
                50 ثانية لكل سؤال
              </h2>
            </div>
            <p className="text-slate-200 text-sm sm:text-base leading-relaxed">
              مؤقت تنازلي 50 ثانية لكل سؤال مع تصحيح فوري يوضح الإجابة الصحيحة لحظياً، ونقاط سرعة إضافية تصل إلى 5 درجات، مع 4 وسائل مساعدة تتجدد تلقائياً في كل مسابقة أو اختبار جديد.
            </p>
          </div>

          {/* الشرط الثالث: شرط الفوز */}
          <div className="py-5 space-y-2">
            <div className="flex items-center gap-2.5 text-[#F5B700]">
              <Trophy className="w-5 h-5 shrink-0" />
              <h2 className="font-display font-extrabold text-lg sm:text-xl">
                شرط الفوز والانضباط
              </h2>
            </div>
            <p className="text-slate-200 text-sm sm:text-base leading-relaxed">
              تحقيق أعلى رصيد من النقاط عبر الإجابات الصحيحة وسرعة البديهة، والالتزام بإكمال جميع أسئلة الاختبار دون مغادرة حتى منصة التتويج والنتيجة النهائية.
            </p>
          </div>

          {/* زر تسجيل الدخول والانطلاق في أسفل البطاقة الزرقاء */}
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-300">
              <Sparkles className="w-4 h-4 text-[#F5B700] shrink-0" />
              <span>سجّل اسم الفريق وأعضاءه الآن للانتقال إلى قائمة المجالات العشرين</span>
            </div>
            <button
              type="button"
              onClick={onOpenLoginModal}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#F5B700] hover:bg-[#E0A700] text-[#0A1D3A] font-display font-extrabold text-base sm:text-lg shadow-md transition-all inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <span>تسجيل دخول الفريق</span>
              <ArrowLeft className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      {/* نافذة تسجيل دخول الفريق */}
      {isLoginModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="team-login-title"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 sm:p-8 space-y-5">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <p className="text-xs font-bold text-[#0B4F8A]">
                  مدرسة الفيحاء لتدريس القرآن الكريم وعلومه بسمائل
                </p>
                <h2
                  id="team-login-title"
                  className="font-display font-extrabold text-xl sm:text-2xl text-[#0A1D3A] mt-0.5"
                >
                  تسجيل دخول الفريق المتسابق
                </h2>
              </div>
              <button
                type="button"
                onClick={onCloseLoginModal}
                aria-label="إغلاق"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="team-name"
                  className="block text-sm font-bold text-slate-800 mb-2"
                >
                  اسم الفريق <span className="text-rose-600">*</span>
                </label>
                <input
                  id="team-name"
                  type="text"
                  autoFocus
                  value={teamName}
                  onChange={(e) => {
                    setTeamName(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="مثال: فرسان الفيحاء / نجوم البيان"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0A1D3A]/25 focus:border-[#0A1D3A] transition-all text-base"
                />
                {error && (
                  <p role="alert" className="mt-2 text-sm font-medium text-rose-600">
                    {error}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#0B4F8A]" />
                    <span>أسماء أعضاء الفريق</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleAddMember}
                    disabled={members.length >= 8}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-[#0B4F8A] bg-sky-50 hover:bg-sky-100 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>إضافة عضو</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-48 overflow-y-auto pl-1">
                  {members.map((member, index) => (
                    <div key={index} className="relative flex items-center gap-1.5">
                      <input
                        type="text"
                        value={member}
                        onChange={(e) => handleMemberChange(index, e.target.value)}
                        placeholder={`اسم العضو ${index + 1}`}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0A1D3A]/20 focus:border-[#0A1D3A] transition-all text-sm"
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
                className="w-full py-3.5 px-6 rounded-xl bg-[#0A1D3A] hover:bg-[#14305E] text-white font-display font-bold text-lg shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>دخول التحدي</span>
                <ArrowLeft className="w-5 h-5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
