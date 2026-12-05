import { useState } from 'react';
import { LogOut, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { ScreenState } from '../types/quiz';

interface HeaderProps {
  schoolLogo: string;
  screen: ScreenState;
  teamName: string;
  muted: boolean;
  onToggleSound: () => void;
  onOpenLogin: () => void;
  onLogoutSwitchTeam: () => void;
  onAttemptNavigate: () => void;
}

export function Header({
  schoolLogo,
  screen,
  teamName,
  muted,
  onToggleSound,
  onOpenLogin,
  onLogoutSwitchTeam,
  onAttemptNavigate,
}: HeaderProps) {
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-2xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3 sm:gap-6">
        {/* أقصى اليمين: شعار مدرسة الفيحاء الثابت + اسم المدرسة الرسمي (بدون أي أزرار تعديل) */}
        <button
          type="button"
          onClick={onAttemptNavigate}
          className="flex items-center gap-2.5 sm:gap-3 min-w-0 text-right cursor-pointer"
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
              <Sparkles className="w-5 h-5 text-[#0A1D3A]" />
            )}
          </div>

          <div className="min-w-0">
            <span className="font-display font-extrabold text-xs sm:text-sm md:text-base text-[#0A1D3A] leading-tight block truncate">
              مدرسة الفيحاء لتدريس القرآن الكريم وعلومه بسمائل
            </span>
          </div>
        </button>

        {/* الوسط: عنوان المنصة كما في التصميم المرجعي */}
        <div className="hidden lg:flex items-center gap-2 text-center shrink-0">
          <span className="font-display font-extrabold text-xl text-[#0A1D3A]">
            منصة التحدي الذكية
          </span>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <span className="text-sm font-bold text-[#0B4F8A]">تحدي العشرين</span>
        </div>

        {/* اليسار: زر تسجيل الدخول في الأعلى (أو بيانات الفريق + زر تسجيل الخروج وتبديل الفريق) + زر الصوت */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {screen === 'home' && !teamName ? (
            <button
              type="button"
              onClick={onOpenLogin}
              className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-[#0A1D3A] hover:bg-[#14305E] text-white font-display font-bold text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
            >
              تسجيل الدخول
            </button>
          ) : (
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-700">
              {teamName && (
                <span className="text-[#0A1D3A] max-w-[130px] truncate">
                  {teamName}
                </span>
              )}
              <span className="hidden xl:inline text-slate-300" aria-hidden="true">·</span>
              <span className="hidden xl:inline font-mono text-xs text-slate-500" dir="ltr">
                AlfayhaSchool2026
              </span>
              {teamName && screen !== 'question' && (
                <button
                  type="button"
                  onClick={onLogoutSwitchTeam}
                  title="تسجيل الخروج وتبديل الفريق"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-800 font-display font-bold text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">تسجيل الخروج / تبديل الفريق</span>
                  <span className="sm:hidden">تبديل الفريق</span>
                </button>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={muted ? 'تشغيل المؤثرات الصوتية' : 'كتم المؤثرات الصوتية'}
            className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-rose-600" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#0A1D3A]" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
