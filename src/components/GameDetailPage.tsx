import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Heart,
  Play,
  Star,
  Trash2,
  Trophy,
  Loader2,
  MailCheck,
  Edit3,
  MessageSquare,
} from 'lucide-react';
import { GAMES, type GameItem } from '../data/games';
import { useAuth } from '../contexts/AuthContext';
import {
  deleteGameReview,
  fetchGameReviews,
  upsertGameReview,
  VALIDATION_LIMITS,
  type GameReviewRecord,
} from '../lib/firebase';
import { GameArtwork } from './GameArtwork';
import { PlayableGameEngine } from './PlayableGameEngine';
import { GameCard } from './GameCard';

interface GameDetailPageProps {
  game: GameItem;
  autoPlay?: boolean;
  onBack: () => void;
  onOpenGame: (gameId: string, autoPlay?: boolean) => void;
}

export function GameDetailPage({ game, autoPlay = false, onBack, onOpenGame }: GameDetailPageProps) {
  const {
    user,
    profile,
    favorites,
    scores,
    toggleFavorite,
    recordScore,
    openAuthModal,
    resendVerificationEmail,
  } = useAuth();

  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [activeGalleryIdx, setActiveGalleryIdx] = useState(0);
  const [reviews, setReviews] = useState<GameReviewRecord[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewNotice, setReviewNotice] = useState('');
  const [savingReview, setSavingReview] = useState(false);

  const isFavorite = favorites.includes(game.id);
  const bestScore = scores[game.id]?.bestScore || 0;
  const userReview = user ? reviews.find((r) => r.authorId === user.uid) : undefined;
  const needsVerification = Boolean(user && !user.emailVerified);

  useEffect(() => {
    setIsPlaying(autoPlay);
    setActiveGalleryIdx(0);
    setReviewError('');
    setReviewNotice('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [game.id, autoPlay]);

  useEffect(() => {
    let cancelled = false;
    setLoadingReviews(true);
    fetchGameReviews(game.id)
      .then((items) => {
        if (!cancelled) setReviews(items);
      })
      .catch(() => {
        if (!cancelled) setReviews([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingReviews(false);
      });
    return () => {
      cancelled = true;
    };
  }, [game.id]);

  useEffect(() => {
    if (userReview) {
      setRating(userReview.rating);
      setComment(userReview.comment);
    } else {
      setRating(5);
      setComment('');
    }
  }, [userReview?.id, game.id]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError('');
    setReviewNotice('');
    if (!user) {
      openAuthModal('login');
      return;
    }
    if (!user.emailVerified) {
      setReviewError('يرجى تفعيل بريدك الإلكتروني أولًا لإرسال التعليقات والتقييمات.');
      return;
    }
    const trimmed = comment.trim();
    if (trimmed.length < VALIDATION_LIMITS.COMMENT_MIN) {
      setReviewError('يجب أن يحتوي التعليق على 3 أحرف على الأقل.');
      return;
    }

    setSavingReview(true);
    try {
      const displayName = profile?.displayName || user.displayName || user.email?.split('@')[0] || 'لاعب';
      await upsertGameReview(game.id, user, displayName, rating, trimmed, Boolean(userReview));
      const refreshed = await fetchGameReviews(game.id);
      setReviews(refreshed);
      setReviewNotice(userReview ? 'تم تحديث تقييمك بنجاح.' : 'شكرًا لمشاركتك! تم نشر تعليقك.');
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'تعذر حفظ التعليق حاليًا.');
    } finally {
      setSavingReview(false);
    }
  };

  const handleDeleteReview = async () => {
    if (!user || !userReview) return;
    setSavingReview(true);
    setReviewError('');
    setReviewNotice('');
    try {
      await deleteGameReview(game.id, user.uid);
      setReviews((prev) => prev.filter((r) => r.authorId !== user.uid));
      setRating(5);
      setComment('');
      setReviewNotice('تم حذف تعليقك.');
    } catch {
      setReviewError('تعذر حذف التعليق. حاول مرة أخرى.');
    } finally {
      setSavingReview(false);
    }
  };

  const averageRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : game.rating;

  const relatedGames = GAMES.filter((g) => g.id !== game.id && g.categoryId === game.categoryId)
    .concat(GAMES.filter((g) => g.id !== game.id && g.categoryId !== game.categoryId))
    .slice(0, 3);

  const activeSlide = game.galleryImages[activeGalleryIdx] || game.galleryImages[0];

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 animate-gz-enter">
      {/* Breadcrumb back action */}
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white transition-colors mb-6 cursor-pointer"
      >
        <ArrowRight className="w-4 h-4" />
        العودة إلى قائمة الألعاب
      </button>

      {/* Main Showcase / Play Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-5">
          {isPlaying ? (
            <PlayableGameEngine
              game={game}
              bestScore={bestScore}
              onGameComplete={(sc) => void recordScore(game.id, sc)}
            />
          ) : (
            <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#0d1120] aspect-[16/9] group">
              <GameArtwork
                src={activeSlide?.url ?? game.imageUrl}
                alt={activeSlide?.caption || game.title}
                customCover={activeSlide?.variant || game.customCover}
                accentFrom={game.accentFrom}
                accentTo={game.accentTo}
                title={game.title}
                className="w-full h-full"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070912]/90 via-[#070912]/25 to-transparent flex flex-col justify-end p-6 sm:p-8">
                <p className="text-xs text-slate-300 mb-3">{activeSlide?.caption}</p>
                <div className="flex items-center gap-3 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setIsPlaying(true)}
                    className="gz-btn-primary inline-flex items-center gap-2 px-7 py-3 rounded-xl text-sm font-bold text-white cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    العب الآن
                  </button>
                  <button
                    type="button"
                    onClick={() => void toggleFavorite(game.id)}
                    className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold border backdrop-blur-md transition-colors cursor-pointer ${
                      isFavorite
                        ? 'bg-violet-600/35 border-violet-400/60 text-white'
                        : 'bg-[#070912]/60 border-white/15 text-slate-100 hover:border-white/35'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current text-violet-300' : ''}`} />
                    {isFavorite ? 'في المفضلة' : 'أضف للمفضلة'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Gallery thumbnails */}
          {game.galleryImages.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {game.galleryImages.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setActiveGalleryIdx(idx);
                  }}
                  className={`relative w-28 sm:w-36 aspect-[16/10] rounded-xl overflow-hidden border transition-all shrink-0 cursor-pointer ${
                    !isPlaying && activeGalleryIdx === idx
                      ? 'border-sky-400 ring-2 ring-sky-400/30'
                      : 'border-white/10 opacity-70 hover:opacity-100'
                  }`}
                >
                  <GameArtwork
                    src={img.url}
                    alt={img.caption}
                    customCover={img.variant || game.customCover}
                    className="w-full h-full"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Description & Details */}
          <section className="rounded-2xl bg-[#0d1120] border border-white/[0.08] p-6 sm:p-7">
            <h2 className="font-display text-xl font-bold text-white mb-3">عن اللعبة</h2>
            <p className="text-slate-300 leading-relaxed text-[15px] mb-6">{game.fullDescription}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-white/[0.07]">
              <div>
                <h3 className="font-display text-sm font-bold text-sky-300 mb-3">طريقة التحكم</h3>
                <ul className="space-y-2 text-sm text-slate-300">
                  {game.controls.map((c, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-sky-400 mt-1 text-xs" aria-hidden="true">•</span>
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-violet-300 mb-3">أبرز المزايا</h3>
                <ul className="space-y-2 text-sm text-slate-300">
                  {game.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-violet-400 mt-1 text-xs" aria-hidden="true">•</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </div>

        {/* Right Info Sidebar */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl bg-[#0d1120] border border-white/[0.08] p-6">
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
              <span className="text-sky-300 font-medium">{game.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{game.releaseYear}</span>
            </div>
            <h1 className="font-display text-3xl font-extrabold text-white mb-1">{game.title}</h1>
            <p className="text-xs text-slate-500 mb-5">{game.durationHint}</p>

            <div className="grid grid-cols-2 gap-3 py-4 border-y border-white/[0.07] mb-5">
              <div>
                <span className="block text-xs text-slate-400 mb-1">التقييم</span>
                <span className="inline-flex items-center gap-1.5 text-lg font-bold text-white font-mono tabular-nums">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  {averageRating.toFixed(1)}
                </span>
              </div>
              <div>
                <span className="block text-xs text-slate-400 mb-1">عدد اللعبات</span>
                <span className="text-lg font-bold text-white font-mono tabular-nums">
                  {game.playCountLabel}
                </span>
              </div>
            </div>

            <dl className="space-y-3 text-sm mb-6">
              <div className="flex items-center justify-between">
                <dt className="text-slate-400">المطور</dt>
                <dd className="text-slate-100 font-medium">{game.developer}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-400">أفضل نتيجتك</dt>
                <dd className="text-sky-300 font-mono tabular-nums font-semibold inline-flex items-center gap-1">
                  <Trophy className="w-3.5 h-3.5 text-amber-400" />
                  {bestScore}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-400">التعليقات</dt>
                <dd className="text-slate-100 font-mono tabular-nums">{reviews.length}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="w-full h-11 rounded-xl gz-btn-primary text-sm font-bold text-white inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              {isPlaying ? 'عرض الغلاف والصور' : 'تشغيل اللعبة الآن'}
            </button>
          </div>
        </aside>
      </div>

      {/* Reviews & Comments Section */}
      <section className="mt-12 rounded-2xl bg-[#0d1120] border border-white/[0.08] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/[0.07]">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">تقييمات اللاعبين والتعليقات</h2>
            <p className="text-sm text-slate-400 mt-1">
              شارك تجربتك مع لعبة {game.title} وتعرف على آراء المجتمع.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-display text-3xl font-extrabold text-white font-mono tabular-nums">
              {averageRating.toFixed(1)}
            </span>
            <div>
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`w-4 h-4 ${
                      n <= Math.round(averageRating)
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-slate-600'
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs text-slate-400 font-mono tabular-nums">
                {reviews.length === 0 ? 'تقييم المنصة الأساسي' : `${reviews.length} تقييم`}
              </span>
            </div>
          </div>
        </div>

        {/* Review Form */}
        <div className="mt-6 mb-8">
          {!user ? (
            <div className="rounded-xl bg-[#070912] border border-white/[0.08] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-sky-500/15 text-sky-300 flex items-center justify-center shrink-0">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">سجّل دخولك لتقييم اللعبة</p>
                  <p className="text-xs text-slate-400">يمكنك إضافة تعليق واحد وتعديله في أي وقت.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="gz-btn-primary px-5 py-2.5 rounded-xl text-xs font-bold text-white cursor-pointer whitespace-nowrap"
              >
                تسجيل الدخول
              </button>
            </div>
          ) : (
            <form onSubmit={handleReviewSubmit} className="rounded-xl bg-[#070912] border border-white/[0.08] p-5 space-y-4">
              {needsVerification && (
                <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-400/25 text-xs text-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2">
                    <MailCheck className="w-4 h-4 shrink-0 text-amber-300" />
                    لتفعيل التعليقات، يرجى تأكيد بريدك الإلكتروني من الرسالة المرسلة إليك.
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      await resendVerificationEmail();
                      setReviewNotice('تم إرسال رابط التفعيل إلى بريدك الإلكتروني.');
                    }}
                    className="text-amber-300 hover:text-amber-100 font-semibold underline cursor-pointer whitespace-nowrap"
                  >
                    إعادة إرسال الرابط
                  </button>
                </div>
              )}

              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-slate-200">
                    {userReview ? 'تعديل تقييمك:' : 'تقييمك:'}
                  </span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`تقييم ${star} من 5`}
                        className="p-1 cursor-pointer transition-transform hover:scale-110"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= rating
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-600 hover:text-slate-400'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <span className="text-xs text-slate-500 font-mono tabular-nums">
                  {comment.length}/{VALIDATION_LIMITS.COMMENT_MAX}
                </span>
              </div>

              <textarea
                rows={3}
                minLength={VALIDATION_LIMITS.COMMENT_MIN}
                maxLength={VALIDATION_LIMITS.COMMENT_MAX}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="اكتب رأيك حول الرسوميات، التحكم، ومتعة اللعب..."
                className="w-full rounded-xl bg-[#0d1120] border border-white/10 p-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400/70 transition-colors resize-none"
              />

              {reviewError && <p className="text-xs text-rose-300">{reviewError}</p>}
              {reviewNotice && <p className="text-xs text-emerald-300">{reviewNotice}</p>}

              <div className="flex items-center justify-between gap-3 flex-wrap">
                <button
                  type="submit"
                  disabled={savingReview || needsVerification}
                  className="gz-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white cursor-pointer disabled:opacity-50"
                >
                  {savingReview ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : userReview ? (
                    <Edit3 className="w-4 h-4" />
                  ) : null}
                  {userReview ? 'تحديث التعليق' : 'نشر التقييم'}
                </button>

                {userReview && (
                  <button
                    type="button"
                    disabled={savingReview}
                    onClick={handleDeleteReview}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    حذف تعليقي
                  </button>
                )}
              </div>
            </form>
          )}
        </div>

        {/* Review List */}
        {loadingReviews ? (
          <div className="py-10 flex items-center justify-center text-slate-400 gap-2 text-sm">
            <Loader2 className="w-4 h-4 animate-spin" />
            جاري تحميل التعليقات...
          </div>
        ) : reviews.length === 0 ? (
          <div className="py-10 text-center border border-dashed border-white/10 rounded-xl">
            <p className="text-sm font-medium text-slate-300 mb-1">لا توجد تعليقات بعد</p>
            <p className="text-xs text-slate-500">كن أول من يقيّم هذه اللعبة ويشارك انطباعه.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((rev) => (
              <article
                key={rev.id}
                className="rounded-xl bg-[#070912]/70 border border-white/[0.06] p-5"
              >
                <div className="flex items-start justify-between gap-4 mb-2.5">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-500/80 to-violet-600/80 text-white text-sm font-bold flex items-center justify-center shrink-0">
                      {rev.authorName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{rev.authorName}</p>
                      <p className="text-xs text-slate-500">
                        {new Date(rev.updatedAtMs).toLocaleDateString('ar-SA', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`w-3.5 h-3.5 ${
                          n <= rev.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {rev.comment}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Related Games */}
      <section className="mt-14">
        <h2 className="font-display text-2xl font-bold text-white mb-6">ألعاب قد تعجبك</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {relatedGames.map((item) => (
            <GameCard
              key={item.id}
              game={item}
              isFavorite={favorites.includes(item.id)}
              onToggleFavorite={(id) => void toggleFavorite(id)}
              onOpenGame={onOpenGame}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
