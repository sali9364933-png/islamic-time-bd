import { useState } from 'react';
import { BookOpen, Menu, X } from 'lucide-react';
import { LanguageMode } from '../types/islamic';

export type ActiveTab = 'home' | 'calendar' | 'events' | 'recurring' | 'traditions' | 'quran';

interface HeaderProps {
  activeTab: ActiveTab;
  lang: LanguageMode;
  onNavigate: (tab: ActiveTab) => void;
  onJumpToday: () => void;
}

const NAV_ITEMS: { id: ActiveTab; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'calendar', label: 'Year Calendar' },
  { id: 'events', label: 'Events' },
  { id: 'recurring', label: 'Recurring' },
  { id: 'traditions', label: 'Traditions' },
];

export function Header({ activeTab, lang, onNavigate, onJumpToday }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (tab: ActiveTab) => {
    onNavigate(tab);
    setMobileOpen(false);
  };

  const quranBtnLabel = lang === 'en' ? 'Read Quran' : 'কুরআন পড়ুন';

  return (
    <header className="sticky top-0 z-40 bg-[#F8F8F5]/95 backdrop-blur-sm border-b border-[#E0DDD3]">
      {/* Strict 3-zone top bar contract */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#1A1D1B] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A] rounded-sm cursor-pointer"
        >
          Islamic Time BD
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A] rounded-sm ${
                  isActive
                    ? 'text-[#0F4C3A]'
                    : 'text-[#565B57] hover:text-[#1A1D1B]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-[2px] h-[1.5px] bg-[#0F4C3A]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Right-side primary Read Quran action (+ mobile menu toggle) */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('quran')}
            aria-current={activeTab === 'quran' ? 'page' : undefined}
            className={`inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0F4C3A] ${
              activeTab === 'quran'
                ? 'bg-[#0B3B2D] text-white ring-1 ring-[#0F4C3A]'
                : 'text-white bg-[#0F4C3A] hover:bg-[#0B3B2D]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span>{quranBtnLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#1A1D1B] hover:bg-[#F0EFE9] rounded-md transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E0DDD3] bg-[#F8F8F5]">
          <div className="px-4 py-3 flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`w-full text-left px-3 py-2.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#EBF2EE] text-[#0F4C3A]'
                      : 'text-[#1A1D1B] hover:bg-[#F0EFE9]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNav('quran')}
              className={`w-full text-left px-3 py-2.5 text-sm font-medium rounded-md transition-colors flex items-center gap-2 cursor-pointer ${
                activeTab === 'quran'
                  ? 'bg-[#EBF2EE] text-[#0F4C3A]'
                  : 'text-[#1A1D1B] hover:bg-[#F0EFE9]'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>{lang === 'en' ? '30-Para Quran Sharif' : '৩০ পারা কুরআন শরীফ'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onJumpToday();
                setMobileOpen(false);
              }}
              className="mt-2 w-full py-2.5 text-sm font-medium text-[#0F4C3A] border border-[#0F4C3A] rounded-md cursor-pointer"
            >
              Jump to Today (BST)
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
