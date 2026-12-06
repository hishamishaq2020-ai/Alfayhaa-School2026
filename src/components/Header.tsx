import { useState } from 'react';
import { LogOut, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { ScreenState } from '../types/quiz';

interface HeaderProps {
  schoolLogo: string;
  screen: ScreenState;
  teamName: string;
  muted: boolean;
  onToggleSound: () => void;
  onFocusLogin: () => void;
  onLogoutSwitchTeam: () => void;
  onAttemptNavigate: () => void;
}

export function Header({
  schoolLogo,
  screen,
  teamName,
  muted,
  onToggleSound,
  onFocusLogin,
  onLogoutSwitchTeam,
  onAttemptNavigate,
}: HeaderProps) {
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-2xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4 sm:gap-8">
        {/* أقصى اليمين: شعار مدرسة الفيحاء الثابت + اسم المسابقة (بدون أي أزرار تعديل للصور) */}
        <button
          type="button"
          onClick={onAttemptNavigate}
          className="flex items-center gap-2.5 sm:gap-3 min-w-0 text-right cursor-pointer shrink-0"
        >
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl border border-slate-200 bg-slate-50 overflow-hidden flex items-center justify-center shrink-0">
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

          <span className="font-display font-extrabold text-base sm:text-lg text-[#0A1D3A] whitespace-nowrap">
            تحدي العشرين
          </span>
        </button>

        {/* الوسط: اسم المدرسة والولاية والسلطنة كنص نقي مثل التصميم المرجعي */}
        <div className="hidden lg:flex items-center gap-2.5 text-sm font-medium text-slate-600 whitespace-nowrap truncate">
          <span className="font-bold text-slate-800">
            مدرسة الفيحاء لتدريس القرآن الكريم وعلومه بسمائل
          </span>
          <span className="text-slate-300" aria-hidden="true">
            ·
          </span>
          <span>ولاية سمائل</span>
          <span className="text-slate-300" aria-hidden="true">
            ·
          </span>
          <span>سلطنة عُمان</span>
        </div>

        {/* اليسار: زر تسجيل الدخول في شاشة البداية أو اسم الفريق + زر تسجيل الخروج وتبديل الفريق + كتم الصوت */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {screen === 'home' && !teamName ? (
            <button
              type="button"
              onClick={onFocusLogin}
              className="px-4 sm:px-5 py-2 rounded-xl bg-[#0A1D3A] hover:bg-[#14305E] text-white font-display font-bold text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
            >
              تسجيل الدخول
            </button>
          ) : (
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-700">
              {teamName && (
                <span className="text-[#0A1D3A] max-w-[140px] truncate">
                  {teamName}
                </span>
              )}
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
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 transition-colors shrink-0 cursor-pointer"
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
