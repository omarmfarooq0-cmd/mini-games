import { Heart, Play, Star } from 'lucide-react';
import type { GameItem } from '../data/games';
import { GameArtwork } from './GameArtwork';

interface GameCardProps {
  game: GameItem;
  isFavorite: boolean;
  onToggleFavorite: (gameId: string) => void;
  onOpenGame: (gameId: string, autoPlay?: boolean) => void;
  compact?: boolean;
}

export function GameCard({
  game,
  isFavorite,
  onToggleFavorite,
  onOpenGame,
  compact = false,
}: GameCardProps) {
  return (
    <article className="gz-card group rounded-2xl overflow-hidden flex flex-col h-full">
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <button
          type="button"
          onClick={() => onOpenGame(game.id, false)}
          className="block w-full h-full text-right cursor-pointer focus-visible:outline-none"
          aria-label={`عرض تفاصيل لعبة ${game.title}`}
        >
          <GameArtwork
            src={game.imageUrl}
            alt={game.title}
            customCover={game.customCover}
            accentFrom={game.accentFrom}
            accentTo={game.accentTo}
            title={game.title}
            className="w-full h-full"
            imgClassName="transition-transform duration-300 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d1120] via-[#0d1120]/15 to-transparent" />
        </button>

        {/* Favorite toggle button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(game.id);
          }}
          aria-label={isFavorite ? `إزالة ${game.title} من المفضلة` : `إضافة ${game.title} إلى المفضلة`}
          className={`absolute top-3 left-3 w-9 h-9 rounded-lg flex items-center justify-center border transition-all cursor-pointer backdrop-blur-md active:scale-90 ${
            isFavorite
              ? 'bg-violet-600/85 border-violet-400/60 text-white'
              : 'bg-[#070912]/65 border-white/15 text-slate-200 hover:text-white hover:border-white/35'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className={`flex flex-col flex-1 ${compact ? 'p-4' : 'p-5'}`}>
        {/* Unboxed metadata row with typographic separators */}
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
          <span className="text-sky-300 font-medium">{game.categoryLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 text-slate-200 font-mono tabular-nums">
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            {game.rating.toFixed(1)}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{game.playCountLabel}</span>
        </div>

        <button
          type="button"
          onClick={() => onOpenGame(game.id, false)}
          className="text-right cursor-pointer focus-visible:outline-none"
        >
          <h3 className="font-display text-lg font-bold text-white group-hover:text-sky-300 transition-colors leading-snug mb-1.5">
            {game.title}
          </h3>
        </button>

        {!compact && (
          <p className="text-sm text-slate-400 leading-relaxed line-clamp-2 mb-5">
            {game.shortDescription}
          </p>
        )}

        <div className="mt-auto pt-3 border-t border-white/[0.06] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onOpenGame(game.id, false)}
            className="text-xs font-medium text-slate-400 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            التفاصيل
          </button>

          <button
            type="button"
            onClick={() => onOpenGame(game.id, true)}
            className="gz-btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            تشغيل
          </button>
        </div>
      </div>
    </article>
  );
}
