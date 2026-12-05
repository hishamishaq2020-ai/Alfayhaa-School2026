import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  HelpCircle,
  Landmark,
  Plus,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { TeamInfo } from '../types/quiz';

interface HomeScreenProps {
  schoolPhoto: string;
  initialTeam: TeamInfo;
  onStartChallenge: (team: TeamInfo) => void;
}

export function HomeScreen({
  schoolPhoto,
  initialTeam,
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-stretch">
        {/* الجانب الأيمن: تسجيل بيانات الفريق */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="pb-5 border-b border-slate-100 space-y-1.5">
              <p className="text-xs font-bold text-[#0B4F8A]">
                بوابة تسجيل الفرق · تحدي العشرين
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug">
                تسجيل بيانات الفريق المتسابق
              </h1>
              <p className="text-sm text-slate-600">
                أدخل اسم الفريق وأسماء الطلاب المشاركين للانتقال إلى شاشة اختيار التخصصات وبدء المنافسة.
              </p>
            </div>

            <form id="team-registration-form" onSubmit={handleSubmit} className="pt-6 space-y-5">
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
                  value={teamName}
                  onChange={(e) => {
                    setTeamName(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="مثال: فرسان الفيحاء / نجوم البيان"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B4F8A]/25 focus:border-[#0B4F8A] transition-all text-base"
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {members.map((member, index) => (
                    <div key={index} className="relative flex items-center gap-1.5">
                      <input
                        type="text"
                        value={member}
                        onChange={(e) => handleMemberChange(index, e.target.value)}
                        placeholder={`اسم العضو ${index + 1}`}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B4F8A]/20 focus:border-[#0B4F8A] transition-all text-sm"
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
            </form>
          </div>

          <div className="pt-6 mt-6 border-t border-slate-100">
            <button
              type="submit"
              form="team-registration-form"
              className="w-full py-3.5 px-6 rounded-xl bg-[#0B4F8A] hover:bg-[#093F6E] active:scale-[0.995] text-white font-display font-bold text-lg shadow-sm transition-all flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <span>دخول التحدي</span>
              <ArrowLeft className="w-5 h-5" />
            </button>
          </div>
        </section>

        {/* الجانب الأيسر: صورة المدرسة الثابتة وقوانين التحدي */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 flex flex-col justify-between gap-6">
          {/* إطار ثابت وأنيق لصورة المدرسة بدون أي أزرار للتعديل أو التغيير */}
          <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100 aspect-[16/10] w-full">
            {!photoFailed ? (
              <img
                src={schoolPhoto}
                alt="صورة طلاب مدرسة الفيحاء لتدريس القرآن الكريم وعلومه بسمائل"
                referrerPolicy="no-referrer"
                onError={() => setPhotoFailed(true)}
                className="w-full h-full object-cover select-none pointer-events-none"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-sky-50 to-slate-100 text-slate-500 p-6 text-center">
                <Landmark className="w-10 h-10 mb-2 text-[#0B4F8A]/60" />
                <p className="text-sm font-medium">مدرسة الفيحاء لتدريس القرآن الكريم وعلومه بسمائل</p>
              </div>
            )}

            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent p-4">
              <p className="text-white font-display font-bold text-sm sm:text-base">
                مدرسة الفيحاء لتدريس القرآن الكريم وعلومه بسمائل
              </p>
              <p className="text-slate-200 text-xs">
                ولاية سمائل · سلطنة عُمان
              </p>
            </div>
          </div>

          {/* بطاقة قوانين المسابقة */}
          <div className="bg-slate-50 rounded-xl border border-slate-200/80 p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900">
                قوانين ونظام مسابقة «تحدي العشرين»
              </h2>
              <span className="text-xs font-semibold text-slate-500 tabular-nums">
                20 سؤالاً · 50 ثانية
              </span>
            </div>

            <ul className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#0B4F8A] mt-1 shrink-0" />
                <span>
                  المسابقة عبارة عن <strong>«تحدي العشرين»</strong> وتضم <strong>20 سؤالاً متنوعاً</strong> ذا مستوى تنافسي قوي.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-amber-600 mt-1 shrink-0" />
                <span>
                  يتضمن التحدي <strong>18 سؤالاً عادياً</strong> (5 درجات)، بالإضافة إلى <strong>سؤال فضي</strong> (10 درجات) و<strong>سؤال ذهبي</strong> (15 درجة) بدرجات أعلى.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-emerald-700 mt-1 shrink-0" />
                <span>
                  مدة الإجابة على كل سؤال <strong>50 ثانية فقط</strong>، وتُمنح <strong>نقاط إضافية تصل إلى 5 درجات</strong> بناءً على سرعة الإجابة.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <HelpCircle className="w-4 h-4 text-sky-700 mt-1 shrink-0" />
                <span>
                  تتوفر للفريق <strong>4 وسائل مساعدة</strong> تُجدد تلقائياً مع كل اختبار أو تخصص جديد.
                </span>
              </li>
              <li className="flex items-start gap-2.5 pt-1 text-rose-900 font-medium">
                <AlertTriangle className="w-4 h-4 text-rose-600 mt-1 shrink-0" />
                <span>
                  <strong>تنبيه هام:</strong> بمجرد الدخول إلى أي تخصص أو تحدٍ، يجب إكماله بالكامل ولا يُسمح بالخروج قبل النهاية.
                </span>
              </li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
