import { useState } from 'react';
import { Gamepad2, LogOut, Menu, User as UserIcon, X, Heart } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export type NavSection = 'home' | 'games' | 'categories' | 'popular';

interface NavbarProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  onOpenFavorites: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string }[] = [
  { id: 'home', label: 'الرئيسية' },
  { id: 'games', label: 'الألعاب' },
  { id: 'categories', label: 'التصنيفات' },
  { id: 'popular', label: 'الأكثر شعبية' },
];

export function Navbar({ activeSection, onNavigate, onOpenFavorites }: NavbarProps) {
  const { user, profile, openAuthModal, logout, favorites } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const displayName = profile?.displayName || user?.displayName || user?.email?.split('@')[0] || 'لاعب';

  const handleNavClick = (section: NavSection) => {
    setMobileOpen(false);
    setMenuOpen(false);
    onNavigate(section);
  };

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-white/[0.08] bg-[#070912]/85 backdrop-blur-xl">
      <div className="max-w-[1280px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="inline-flex items-center gap-2.5 text-white font-display font-extrabold text-xl tracking-tight whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-lg"
          aria-label="العودة إلى الرئيسية في GameZone"
        >
          <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-500 to-violet-600 flex items-center justify-center shadow-[0_0_20px_-4px_rgba(56,189,248,0.65)]">
            <Gamepad2 className="w-4 h-4 text-white" />
          </span>
          <span className="font-display">
            Game<span className="text-sky-400">Zone</span>
          </span>
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              data-active={activeSection === item.id}
              className={`gz-nav-link whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeSection === item.id ? 'text-white font-semibold' : 'text-slate-300 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Single primary action (Login / Account) */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-2.5 h-10 px-3.5 rounded-xl bg-[#0d1120] border border-white/10 hover:border-sky-400/40 text-sm text-slate-100 font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span className="w-6 h-6 rounded-full bg-gradient-to-br from-sky-500 to-violet-600 flex items-center justify-center text-xs font-bold text-white">
                  {displayName.charAt(0).toUpperCase()}
                </span>
                <span className="hidden sm:inline max-w-[120px] truncate">{displayName}</span>
              </button>

              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setMenuOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute left-0 mt-2 w-56 rounded-xl bg-[#0d1120] border border-white/10 shadow-2xl p-1.5 z-20 animate-gz-enter">
                    <div className="px-3 py-2 border-b border-white/[0.06] mb-1">
                      <p className="text-sm font-semibold text-white truncate">{displayName}</p>
                      <p className="text-xs text-slate-400 truncate" dir="ltr">
                        {user.email}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenFavorites();
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-white/[0.06] transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Heart className="w-4 h-4 text-violet-400" />
                        ألعابي المفضلة
                      </span>
                      <span className="text-xs font-mono tabular-nums text-slate-400">
                        {favorites.length}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        setMenuOpen(false);
                        await logout();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      تسجيل الخروج
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="hidden sm:inline-flex items-center gap-2 h-10 px-5 rounded-xl text-sm font-semibold text-white gz-btn-primary cursor-pointer whitespace-nowrap shrink-0"
            >
              <UserIcon className="w-4 h-4" />
              تسجيل الدخول
            </button>
          )}

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#0d1120] border border-white/10 text-slate-200 hover:text-white cursor-pointer"
            aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden absolute inset-x-0 top-16 bg-[#0b0f1c]/98 backdrop-blur-xl border-b border-white/10 shadow-2xl px-4 py-4 animate-gz-enter">
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full text-right px-4 py-3 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  activeSection === item.id
                    ? 'bg-sky-500/15 text-sky-300'
                    : 'text-slate-200 hover:bg-white/[0.05]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenFavorites();
              }}
              className="w-full text-right px-4 py-3 rounded-xl text-sm font-medium text-slate-200 hover:bg-white/[0.05] flex items-center justify-between cursor-pointer"
            >
              <span>ألعابي المفضلة</span>
              <span className="text-xs font-mono tabular-nums text-slate-400">{favorites.length}</span>
            </button>
            {!user && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openAuthModal('login');
                }}
                className="mt-2 w-full h-11 rounded-xl text-sm font-semibold text-white gz-btn-primary inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <UserIcon className="w-4 h-4" />
                تسجيل الدخول
              </button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
