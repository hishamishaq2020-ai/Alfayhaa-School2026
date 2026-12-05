import { useState } from 'react';
import { Sparkles, Volume2, VolumeX } from 'lucide-react';

interface HeaderProps {
  schoolLogo: string;
  teamName: string;
  muted: boolean;
  onToggleSound: () => void;
  onAttemptNavigate: () => void;
}

export function Header({
  schoolLogo,
  teamName,
  muted,
  onToggleSound,
  onAttemptNavigate,
}: HeaderProps) {
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-slate-200 shadow-2xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3 sm:gap-6">
        {/* أقصى اليمين: شعار مدرسة الفيحاء الثابت (مقفل بدون أي زر تعديل) + اسم المدرسة الرسمي */}
        <button
          type="button"
          onClick={onAttemptNavigate}
          className="flex items-center gap-3 min-w-0 text-right cursor-pointer"
        >
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl border border-slate-200 bg-slate-50 overflow-hidden flex items-center justify-center shrink-0">
            {!logoFailed ? (
              <img
                src={schoolLogo}
                alt="شعار مدرسة الفيحاء لتدريس القرآن الكريم وعلومه بسمائل"
                referrerPolicy="no-referrer"
                onError={() => setLogoFailed(true)}
                className="w-full h-full object-cover select-none pointer-events-none"
              />
            ) : (
              <Sparkles className="w-5 h-5 text-[#0B4F8A]" />
            )}
          </div>

          <span className="font-display font-extrabold text-xs sm:text-sm md:text-base text-slate-900 leading-tight truncate">
            مدرسة الفيحاء لتدريس القرآن الكريم وعلومه بسمائل
          </span>
        </button>

        {/* يسار الشريط العلوي: اسم المسابقة + اسم الفريق (بعد الدخول) + المعرف AlfayhaSchool2026 + زر الصوت */}
        <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
          <div className="hidden md:flex items-center gap-2.5 text-xs sm:text-sm font-medium text-slate-600">
            <span className="font-display font-extrabold text-[#0B4F8A] whitespace-nowrap">
              تحدي العشرين
            </span>
            {teamName && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-bold text-slate-800 whitespace-nowrap max-w-[170px] truncate">
                  الفريق: {teamName}
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="font-mono text-xs font-semibold text-slate-500 whitespace-nowrap" dir="ltr">
              AlfayhaSchool2026
            </span>
          </div>

          <div className="flex md:hidden flex-col items-end text-[11px] leading-tight">
            <span className="font-display font-extrabold text-[#0B4F8A] whitespace-nowrap">
              تحدي العشرين
            </span>
            <span className="text-slate-500 font-mono text-[10px]" dir="ltr">
              {teamName ? `${teamName} · AlfayhaSchool2026` : 'AlfayhaSchool2026'}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={muted ? 'تشغيل المؤثرات الصوتية' : 'كتم المؤثرات الصوتية'}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-rose-600" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#0B4F8A]" />
            )}
            <span className="hidden sm:inline">{muted ? 'صامت' : 'الصوت'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
