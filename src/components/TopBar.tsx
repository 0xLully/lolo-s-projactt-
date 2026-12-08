import React from 'react';
import { Moon, RotateCcw, ShieldAlert, Sun } from 'lucide-react';
import { Language, ThemeMode } from '../types/ids';

export type ActiveTab =
  | 'home'
  | 'sectors'
  | 'architecture'
  | 'map'
  | 'telemetry'
  | 'audit'
  | 'benchmark'
  | 'adapter';

interface TopBarProps {
  lang: Language;
  theme: ThemeMode;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
  onSimulateAttack: () => void;
  onResetDemo?: () => void;
  hasActiveIncident?: boolean;
  isSimulating: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  lang,
  theme,
  activeTab,
  onSelectTab,
  onToggleLanguage,
  onToggleTheme,
  onSimulateAttack,
  onResetDemo,
  hasActiveIncident = false,
  isSimulating,
}) => {
  const isAr = lang === 'ar';

  const tabs: Array<{ id: ActiveTab; ar: string; en: string }> = [
    { id: 'home', ar: 'العرض المباشر', en: 'Live Demo' },
    { id: 'sectors', ar: 'القطاعات الحرجة', en: 'Critical Sectors' },
    { id: 'architecture', ar: 'البنية التقنية', en: 'Tech Architecture' },
  ];

  const normalizedTab: ActiveTab =
    activeTab === 'audit' || activeTab === 'benchmark' || activeTab === 'adapter'
      ? 'architecture'
      : activeTab === 'map' || activeTab === 'telemetry'
      ? 'home'
      : activeTab;

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#080B10]/95 backdrop-blur-md border-b border-[#E2E8F0] dark:border-[#1A212D] transition-colors">
      <div className="w-full px-4 sm:px-6 h-13 flex items-center justify-between gap-3">
        {/* Logo */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="inline-flex items-center gap-2.5 text-sm sm:text-base font-semibold text-[#1F2328] dark:text-[#E6EDF3] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none"
        >
          <span className="w-2 h-2 rounded-full bg-[#10B981] shrink-0" aria-hidden="true" />
          <span>{isAr ? 'مُرقاب | Morqab' : 'Morqab | مُرقاب'}</span>
        </button>

        {/* Clean Minimal Center Navigation Tabs */}
        <nav
          aria-label={isAr ? 'أقسام النموذج' : 'Prototype sections'}
          className="hidden md:flex items-center h-full gap-1"
        >
          {tabs.map((tab) => {
            const isActive = normalizedTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`relative h-full px-3.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer flex items-center border-b-2 ${
                  isActive
                    ? 'border-[#0F4C5C] dark:border-[#2DD4BF] text-[#0F4C5C] dark:text-[#E6EDF3] font-semibold'
                    : 'border-transparent text-[#59636E] dark:text-[#7D8590] hover:text-[#1F2328] dark:hover:text-[#E6EDF3]'
                }`}
              >
                {isAr ? tab.ar : tab.en}
              </button>
            );
          })}
        </nav>

        {/* End Controls: Simulate Attack CTA + Reset to Safe Mode + Language + Theme */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onSimulateAttack}
            disabled={isSimulating}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-semibold whitespace-nowrap shrink-0 bg-[#E11D48]/12 hover:bg-[#E11D48]/22 text-[#BE123C] dark:text-[#FDA4AF] border border-[#E11D48]/45 disabled:opacity-60 transition-colors cursor-pointer"
          >
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{isAr ? 'محاكاة هجوم' : 'Simulate Attack'}</span>
          </button>

          {hasActiveIncident && onResetDemo && (
            <button
              type="button"
              onClick={onResetDemo}
              title={isAr ? 'إعادة ضبط الشبكة للوضع الآمن' : 'Reset to Safe Mode'}
              aria-label={isAr ? 'إعادة ضبط الشبكة للوضع الآمن' : 'Reset to Safe Mode'}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm text-xs font-medium text-[#1F2328] dark:text-[#E6EDF3] bg-[#F8FAFC] dark:bg-[#0D121A] hover:bg-[#F1F5F9] dark:hover:bg-[#141C28] border border-[#E2E8F0] dark:border-[#1A212D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{isAr ? 'الوضع الآمن' : 'Reset Safe'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label="Switch language"
            className="px-2.5 py-1.5 text-xs font-mono font-medium text-[#1F2328] dark:text-[#E6EDF3] bg-[#F8FAFC] dark:bg-[#0D121A] hover:bg-[#F1F5F9] dark:hover:bg-[#141C28] border border-[#E2E8F0] dark:border-[#1A212D] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isAr ? 'EN' : 'AR'}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="p-1.5 text-[#59636E] dark:text-[#7D8590] hover:text-[#1F2328] dark:hover:text-[#E6EDF3] bg-[#F8FAFC] dark:bg-[#0D121A] hover:bg-[#F1F5F9] dark:hover:bg-[#141C28] border border-[#E2E8F0] dark:border-[#1A212D] rounded-sm transition-colors shrink-0 cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Moon className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Clean Tab Strip */}
      <nav
        aria-label={isAr ? 'أقسام النموذج للجوال' : 'Mobile prototype navigation'}
        className="flex md:hidden items-center overflow-x-auto border-t border-[#E2E8F0] dark:border-[#1A212D] px-3 gap-1"
      >
        {tabs.map((tab) => {
          const isActive = normalizedTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`px-3 py-2 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                isActive
                  ? 'border-[#0F4C5C] dark:border-[#2DD4BF] text-[#0F4C5C] dark:text-[#E6EDF3] font-semibold'
                  : 'border-transparent text-[#59636E] dark:text-[#7D8590]'
              }`}
            >
              {isAr ? tab.ar : tab.en}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
