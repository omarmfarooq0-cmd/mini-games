import { useEffect, useMemo, useState } from 'react';
import {
  Flame,
  Heart,
  Play,
  Search,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  FEATURED_GAME,
  GAMES,
  getGameById,
  type GameCategoryId,
} from './data/games';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar, type NavSection } from './components/Navbar';
import { GameArtwork } from './components/GameArtwork';
import { GameCard } from './components/GameCard';
import { GameDetailPage } from './components/GameDetailPage';
import { AuthModal } from './components/AuthModal';
import { Footer } from './components/Footer';

function GameZoneShell() {
  const { favorites, toggleFavorite } = useAuth();
  const [selectedGameId, setSelectedGameId] = useState<string | null>(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#game/')) {
      const id = hash.replace('#game/', '');
      return getGameById(id) ? id : null;
    }
    return null;
  });
  const [autoPlayGame, setAutoPlayGame] = useState(false);
  const [activeNav, setActiveNav] = useState<NavSection>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<GameCategoryId>('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#game/')) {
        const id = hash.replace('#game/', '');
        if (getGameById(id)) {
          setSelectedGameId(id);
          return;
        }
      }
      setSelectedGameId(null);
      setAutoPlayGame(false);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const selectedGame = selectedGameId ? getGameById(selectedGameId) : undefined;

  const openGame = (gameId: string, autoPlay = false) => {
    setSelectedGameId(gameId);
    setAutoPlayGame(autoPlay);
    window.location.hash = `game/${gameId}`;
  };

  const closeGame = () => {
    setSelectedGameId(null);
    setAutoPlayGame(false);
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToSection = (section: NavSection) => {
    setActiveNav(section);
    if (selectedGameId) {
      setSelectedGameId(null);
      setAutoPlayGame(false);
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setTimeout(() => {
      if (section === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const el = document.getElementById(`section-${section}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 40);
  };

  const handleFooterCategory = (
    catId: 'action' | 'adventure' | 'puzzle' | 'racing' | 'sports' | 'multiplayer'
  ) => {
    setOnlyFavorites(false);
    setActiveCategory(catId);
    navigateToSection('games');
  };

  const handleOpenFavorites = () => {
    setOnlyFavorites(true);
    setActiveCategory('all');
    navigateToSection('games');
  };

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GAMES.filter((g) => {
      if (onlyFavorites && !favorites.includes(g.id)) return false;
      if (activeCategory !== 'all' && g.categoryId !== activeCategory) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.englishSubtitle.toLowerCase().includes(q) ||
        g.categoryLabel.toLowerCase().includes(q) ||
        g.shortDescription.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, activeCategory, onlyFavorites, favorites]);

  const mostPlayedGames = useMemo(
    () => [...GAMES].sort((a, b) => b.playCount - a.playCount).slice(0, 4),
    []
  );

  const newGames = useMemo(() => GAMES.filter((g) => g.isNew).slice(0, 4), []);

  return (
    <div className="min-h-screen flex flex-col bg-[#070912] text-slate-100">
      <Navbar
        activeSection={activeNav}
        onNavigate={navigateToSection}
        onOpenFavorites={handleOpenFavorites}
      />

      <main className="flex-1">
        {selectedGame ? (
          <GameDetailPage
            game={selectedGame}
            autoPlay={autoPlayGame}
            onBack={closeGame}
            onOpenGame={openGame}
          />
        ) : (
          <div className="animate-gz-enter">
            {/* 1. Featured Hero Showcase */}
            <section id="section-home" className="relative overflow-hidden border-b border-white/[0.06]">
              <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10 sm:pt-8 sm:pb-12">
                <div className="relative rounded-3xl overflow-hidden border border-white/10 min-h-[430px] sm:min-h-[500px] flex items-end shadow-[0_30px_90px_-30px_rgba(37,99,235,0.45)]">
                  <GameArtwork
                    src={FEATURED_GAME.imageUrl}
                    alt={FEATURED_GAME.title}
                    className="absolute inset-0 w-full h-full"
                    imgClassName="object-cover object-center"
                  />
                  {/* Measured contrast scrim for crisp Arabic headline readability */}
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#070912] via-[#070912]/60 to-[#070912]/20"
                    aria-hidden="true"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-l from-[#070912]/90 via-[#070912]/45 to-transparent"
                    aria-hidden="true"
                  />

                  <div className="relative z-10 w-full p-6 sm:p-10 lg:p-14 max-w-2xl">
                    <div className="flex items-center gap-2.5 text-xs sm:text-sm text-sky-300 font-medium mb-3">
                      <span>اللعبة المميزة</span>
                      <span className="text-slate-500" aria-hidden="true">·</span>
                      <span className="text-slate-300">{FEATURED_GAME.categoryLabel}</span>
                      <span className="text-slate-500" aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-slate-200 font-mono tabular-nums">
                        <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                        {FEATURED_GAME.rating.toFixed(1)}
                      </span>
                    </div>

                    <h1 className="font-display font-extrabold text-white leading-[1.15] tracking-tight text-[clamp(2.25rem,5vw,3.75rem)] mb-4">
                      {FEATURED_GAME.title}
                    </h1>

                    <p className="text-sm sm:text-base text-slate-200/90 leading-relaxed max-w-xl mb-7">
                      {FEATURED_GAME.shortDescription} استمتع بجولات سريعة، مؤثرات صوتية تفاعلية، وحفظ تلقائي لأعلى نتيجة.
                    </p>

                    <div className="flex items-center gap-4 flex-wrap">
                      <button
                        type="button"
                        onClick={() => openGame(FEATURED_GAME.id, true)}
                        className="gz-btn-primary inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl text-sm sm:text-base font-bold text-white cursor-pointer"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        العب الآن
                      </button>

                      <button
                        type="button"
                        onClick={() => openGame(FEATURED_GAME.id, false)}
                        className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold text-slate-100 bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 backdrop-blur-md transition-colors cursor-pointer"
                      >
                        استكشف التفاصيل
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. Search & Category Filter Toolbar */}
            <section
              id="section-categories"
              className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 scroll-mt-20"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-white/[0.07]">
                {/* Search bar */}
                <div className="relative w-full lg:max-w-sm">
                  <Search className="w-4 h-4 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ابحث عن لعبة أو تصنيف..."
                    aria-label="ابحث عن لعبة"
                    className="w-full h-11 pr-11 pl-10 rounded-xl bg-[#0d1120] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400/70 transition-colors"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="مسح البحث"
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Interactive category buttons */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
                  {CATEGORIES.map((cat) => {
                    const active = !onlyFavorites && activeCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setOnlyFavorites(false);
                          setActiveCategory(cat.id);
                        }}
                        className={`h-10 px-4 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer border active:scale-[0.97] ${
                          active
                            ? 'bg-gradient-to-l from-sky-500/25 to-violet-600/30 text-white border-sky-400/50'
                            : 'bg-[#0d1120] text-slate-300 border-white/[0.08] hover:text-white hover:border-white/20'
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setOnlyFavorites((prev) => !prev)}
                    className={`h-10 px-4 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-all cursor-pointer border active:scale-[0.97] ${
                      onlyFavorites
                        ? 'bg-violet-600/30 text-violet-100 border-violet-400/60'
                        : 'bg-[#0d1120] text-slate-300 border-white/[0.08] hover:text-white hover:border-white/20'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-current' : ''}`} />
                    المفضلة
                  </button>
                </div>
              </div>
            </section>

            {/* 3. Main Games Grid */}
            <section
              id="section-games"
              className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 scroll-mt-20"
            >
              <div className="flex items-end justify-between gap-4 mb-6">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    {onlyFavorites
                      ? 'ألعابك المفضلة'
                      : activeCategory === 'all'
                        ? 'مكتبة الألعاب'
                        : `ألعاب ${CATEGORIES.find((c) => c.id === activeCategory)?.label || ''}`}
                  </h2>
                  <p className="text-sm text-slate-400 mt-1">
                    اختر أي لعبة لتشغيلها مباشرة عبر المتصفح أو استعراض تفاصيلها وتقييماتها.
                  </p>
                </div>
                <span className="text-xs text-slate-400 font-mono tabular-nums whitespace-nowrap">
                  {filteredGames.length} لعبة
                </span>
              </div>

              {filteredGames.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 bg-[#0d1120]/60 p-12 text-center">
                  <p className="font-display text-lg font-bold text-white mb-2">
                    لم نعثر على ألعاب مطابقة
                  </p>
                  <p className="text-sm text-slate-400 mb-5">
                    {onlyFavorites
                      ? 'لم تقم بإضافة أي لعبة إلى المفضلة بعد. اضغط على أيقونة القلب لحفظ ألعابك.'
                      : 'جرّب البحث بكلمة أخرى أو تصفح جميع التصنيفات.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setActiveCategory('all');
                      setOnlyFavorites(false);
                    }}
                    className="gz-btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold text-white cursor-pointer"
                  >
                    عرض جميع الألعاب
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {filteredGames.map((game) => (
                    <GameCard
                      key={game.id}
                      game={game}
                      isFavorite={favorites.includes(game.id)}
                      onToggleFavorite={(id) => void toggleFavorite(id)}
                      onOpenGame={openGame}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* 4. Most Played Section */}
            <section
              id="section-popular"
              className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 scroll-mt-20"
            >
              <div className="flex items-end justify-between gap-4 mb-6">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-white inline-flex items-center gap-2.5">
                    <Flame className="w-6 h-6 text-sky-400" />
                    الأكثر لعبًا
                  </h2>
                  <p className="text-sm text-slate-400 mt-1">
                    الألعاب الأعلى إقبالًا وتقييمًا بين لاعبي GameZone.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {mostPlayedGames.map((game, index) => (
                  <button
                    key={game.id}
                    type="button"
                    onClick={() => openGame(game.id, false)}
                    className="gz-card group rounded-2xl p-3.5 sm:p-4 flex items-center gap-4 text-right cursor-pointer w-full"
                  >
                    <span className="font-mono tabular-nums text-2xl font-bold text-slate-600 group-hover:text-sky-400 transition-colors w-8 text-center shrink-0">
                      0{index + 1}
                    </span>

                    <div className="w-24 sm:w-28 aspect-[4/3] rounded-xl overflow-hidden shrink-0 border border-white/[0.06]">
                      <GameArtwork
                        src={game.imageUrl}
                        alt={game.title}
                        customCover={game.customCover}
                        className="w-full h-full"
                        imgClassName="transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                        <span className="text-violet-300 font-medium">{game.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums text-slate-200">
                          <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                          {game.rating.toFixed(1)}
                        </span>
                      </div>
                      <h3 className="font-display text-base sm:text-lg font-bold text-white truncate group-hover:text-sky-300 transition-colors">
                        {game.title}
                      </h3>
                      <p className="text-xs text-slate-400 font-mono tabular-nums mt-0.5">
                        {game.playCountLabel} جولة لعب
                      </p>
                    </div>

                    <span className="w-10 h-10 rounded-xl bg-white/[0.05] group-hover:bg-sky-500/20 text-slate-300 group-hover:text-sky-300 flex items-center justify-center transition-colors shrink-0">
                      <Play className="w-4 h-4 fill-current" />
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* 5. New Games Section */}
            <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-16">
              <div className="flex items-end justify-between gap-4 mb-6">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-white inline-flex items-center gap-2.5">
                    <Sparkles className="w-6 h-6 text-violet-400" />
                    الألعاب الجديدة
                  </h2>
                  <p className="text-sm text-slate-400 mt-1">
                    أحدث الإصدارات المضافة إلى مكتبة المنصة.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {newGames.map((game) => (
                  <GameCard
                    key={game.id}
                    game={game}
                    isFavorite={favorites.includes(game.id)}
                    onToggleFavorite={(id) => void toggleFavorite(id)}
                    onOpenGame={openGame}
                    compact
                  />
                ))}
              </div>
            </section>
          </div>
        )}
      </main>

      <Footer onNavigate={navigateToSection} onSelectCategory={handleFooterCategory} />
      <AuthModal />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <GameZoneShell />
      </AuthProvider>
    </ErrorBoundary>
  );
}
