import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Trophy,
  Pause,
  Users,
  Bot,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type { GameItem } from '../data/games';
import { gameSfx } from '../lib/sound';

interface PlayableGameEngineProps {
  game: GameItem;
  bestScore: number;
  onGameComplete: (score: number) => void;
}

type EngineState = 'READY' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

// Shared HUD wrapper for all mini-games
function EngineShell({
  game,
  state,
  score,
  bestScore,
  extraLabel,
  muted,
  onToggleMute,
  onStart,
  onPause,
  onReset,
  children,
}: {
  game: GameItem;
  state: EngineState;
  score: number;
  bestScore: number;
  extraLabel?: string;
  muted: boolean;
  onToggleMute: () => void;
  onStart: () => void;
  onPause?: () => void;
  onReset: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl overflow-hidden border border-sky-400/25 bg-[#090d1a] shadow-[0_24px_60px_-20px_rgba(37,99,235,0.3)]">
      {/* Top compact game HUD */}
      <div className="px-4 sm:px-5 py-3 border-b border-white/[0.08] bg-[#0c1122] flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-4 text-sm">
          <div className="font-mono tabular-nums">
            <span className="text-slate-400 text-xs ml-1.5">النتيجة</span>
            <span className="text-white font-semibold">{score}</span>
          </div>
          <div className="h-4 w-px bg-white/10" aria-hidden="true" />
          <div className="font-mono tabular-nums inline-flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-slate-400 text-xs ml-1">الأفضل</span>
            <span className="text-sky-300 font-semibold">{Math.max(bestScore, score)}</span>
          </div>
          {extraLabel && (
            <>
              <div className="h-4 w-px bg-white/10 hidden sm:block" aria-hidden="true" />
              <span className="text-xs text-violet-300 font-medium hidden sm:inline">{extraLabel}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {onPause && (state === 'PLAYING' || state === 'PAUSED') && (
            <button
              type="button"
              onClick={onPause}
              className="w-9 h-9 rounded-lg bg-white/[0.05] hover:bg-white/10 text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
              aria-label={state === 'PAUSED' ? 'استئناف' : 'إيقاف مؤقت'}
            >
              {state === 'PAUSED' ? <Play className="w-4 h-4 fill-current" /> : <Pause className="w-4 h-4" />}
            </button>
          )}
          <button
            type="button"
            onClick={onReset}
            className="w-9 h-9 rounded-lg bg-white/[0.05] hover:bg-white/10 text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="إعادة التشغيل"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            className="w-9 h-9 rounded-lg bg-white/[0.05] hover:bg-white/10 text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
            aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Playfield */}
      <div className="relative select-none">
        {children}

        {state === 'READY' && (
          <div className="absolute inset-0 bg-[#070912]/80 backdrop-blur-[3px] flex flex-col items-center justify-center p-6 text-center z-20">
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white mb-2">
              {game.title}
            </h3>
            <p className="text-sm text-slate-300 max-w-sm mb-6 leading-relaxed">
              {game.shortDescription}
            </p>
            <button
              type="button"
              onClick={onStart}
              className="gz-btn-primary inline-flex items-center gap-2 px-7 py-3 rounded-xl text-sm font-bold text-white cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              ابدأ اللعب الآن
            </button>
          </div>
        )}

        {state === 'PAUSED' && (
          <div className="absolute inset-0 bg-[#070912]/78 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
            <h3 className="font-display text-2xl font-bold text-white mb-5">تم إيقاف اللعبة مؤقتًا</h3>
            <button
              type="button"
              onClick={onPause}
              className="gz-btn-primary inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-white cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              متابعة اللعب
            </button>
          </div>
        )}

        {state === 'GAME_OVER' && (
          <div className="absolute inset-0 bg-[#070912]/86 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20 animate-gz-enter">
            <p className="text-sm text-sky-300 font-medium mb-1">انتهت الجولة</p>
            <h3 className="font-display text-4xl font-extrabold text-white font-mono tabular-nums mb-2">
              {score}
            </h3>
            <p className="text-xs text-slate-400 mb-6 font-mono tabular-nums">
              أفضل نتيجة مسجلة: {Math.max(bestScore, score)}
            </p>
            <button
              type="button"
              onClick={onStart}
              className="gz-btn-primary inline-flex items-center gap-2 px-7 py-3 rounded-xl text-sm font-bold text-white cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              العب مرة أخرى
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ======================================================
   1. Canvas Arcade Runner / Racer / Catcher / Breaker
   ====================================================== */
function CanvasArcadeGame({ game, bestScore, onGameComplete }: PlayableGameEngineProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [state, setState] = useState<EngineState>('READY');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [muted, setMuted] = useState(false);

  const stateRef = useRef<EngineState>('READY');
  const mutedRef = useRef(false);
  const onCompleteRef = useRef(onGameComplete);
  stateRef.current = state;
  mutedRef.current = muted;
  onCompleteRef.current = onGameComplete;

  const mode = game.mode;
  const isBreaker = mode === 'prism-breaker';
  const isCatcher = mode === 'relic-catcher';
  const isRacer = mode === 'highway-drift';

  const inputRef = useRef({ left: false, right: false, boost: false, pointerX: null as number | null });
  const scoreRef = useRef(0);
  const resetFlagRef = useRef(0);

  const startGame = useCallback(() => {
    scoreRef.current = 0;
    setScore(0);
    setLives(isBreaker ? 3 : isCatcher ? 3 : 1);
    resetFlagRef.current += 1;
    setState('PLAYING');
    gameSfx.click(mutedRef.current);
  }, [isBreaker, isCatcher]);

  const togglePause = useCallback(() => {
    setState((prev) => (prev === 'PLAYING' ? 'PAUSED' : prev === 'PAUSED' ? 'PLAYING' : prev));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') inputRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') inputRef.current.right = true;
      if (e.key === 'ArrowUp' || e.key === 'Shift' || e.key === ' ') {
        if (stateRef.current === 'PLAYING') {
          inputRef.current.boost = true;
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') inputRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') inputRef.current.right = false;
      if (e.key === 'ArrowUp' || e.key === 'Shift' || e.key === ' ') inputRef.current.boost = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 800;
    const H = 430;
    canvas.width = W;
    canvas.height = H;

    let rafId = 0;
    let lastTime = performance.now();
    let localReset = resetFlagRef.current;

    // Shared entities
    let playerX = W / 2;
    let playerLane = 1;
    let laneCooldown = 0;
    let localScore = 0;
    let localLives = isBreaker ? 3 : isCatcher ? 3 : 1;
    let spawnTimer = 0;
    let roadOffset = 0;
    let difficulty = 1;

    interface Hazard {
      x: number;
      y: number;
      w: number;
      h: number;
      speed: number;
      kind: 'hazard' | 'orb';
    }
    let items: Hazard[] = [];

    // Breaker entities
    let paddleX = W / 2 - 64;
    const paddleW = 128;
    const paddleH = 14;
    let ballX = W / 2;
    let ballY = H - 70;
    let ballVx = 240;
    let ballVy = -260;
    let bricks: { x: number; y: number; w: number; h: number; alive: boolean; hue: string }[] = [];

    const buildBricks = () => {
      bricks = [];
      const cols = 9;
      const rows = 4;
      const bw = 72;
      const bh = 22;
      const gap = 10;
      const offsetX = (W - (cols * bw + (cols - 1) * gap)) / 2;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          bricks.push({
            x: offsetX + c * (bw + gap),
            y: 44 + r * (bh + gap),
            w: bw,
            h: bh,
            alive: true,
            hue: r % 2 === 0 ? '#38bdf8' : '#8b5cf6',
          });
        }
      }
    };

    const resetWorld = () => {
      playerX = W / 2;
      playerLane = 1;
      localScore = 0;
      localLives = isBreaker ? 3 : isCatcher ? 3 : 1;
      spawnTimer = 0;
      difficulty = 1;
      items = [];
      paddleX = W / 2 - paddleW / 2;
      ballX = W / 2;
      ballY = H - 80;
      ballVx = (Math.random() > 0.5 ? 1 : -1) * 235;
      ballVy = -265;
      buildBricks();
    };

    resetWorld();

    const finishGame = () => {
      setScore(localScore);
      scoreRef.current = localScore;
      setState('GAME_OVER');
      gameSfx.hit(mutedRef.current);
      onCompleteRef.current(localScore);
    };

    const stars = Array.from({ length: 42 }, (_, i) => ({
      x: (i * 97) % W,
      y: (i * 53) % H,
      r: (i % 3) + 0.8,
      s: 40 + (i % 5) * 22,
    }));

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (localReset !== resetFlagRef.current) {
        localReset = resetFlagRef.current;
        resetWorld();
      }

      // Background base
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#070a18');
      bg.addColorStop(1, '#10102a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Ambient stars
      for (const st of stars) {
        if (stateRef.current === 'PLAYING') {
          st.y = (st.y + st.s * dt * (inputRef.current.boost ? 1.8 : 1)) % H;
        }
        ctx.fillStyle = st.r > 2 ? 'rgba(167,139,250,0.45)' : 'rgba(125,211,252,0.45)';
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (isBreaker) {
        // Update breaker
        if (stateRef.current === 'PLAYING') {
          if (inputRef.current.pointerX !== null) {
            paddleX += (inputRef.current.pointerX - paddleW / 2 - paddleX) * 0.25;
          } else {
            if (inputRef.current.left) paddleX -= 460 * dt;
            if (inputRef.current.right) paddleX += 460 * dt;
          }
          paddleX = Math.max(12, Math.min(W - paddleW - 12, paddleX));

          ballX += ballVx * dt;
          ballY += ballVy * dt;

          if (ballX < 10 || ballX > W - 10) {
            ballVx *= -1;
            ballX = Math.max(10, Math.min(W - 10, ballX));
            gameSfx.bounce(mutedRef.current);
          }
          if (ballY < 10) {
            ballVy *= -1;
            ballY = 10;
            gameSfx.bounce(mutedRef.current);
          }

          // Paddle collision
          if (
            ballY + 9 >= H - 36 &&
            ballY - 9 <= H - 36 + paddleH &&
            ballX >= paddleX - 6 &&
            ballX <= paddleX + paddleW + 6 &&
            ballVy > 0
          ) {
            const rel = (ballX - (paddleX + paddleW / 2)) / (paddleW / 2);
            ballVx = rel * 320;
            ballVy = -Math.min(410, Math.abs(ballVy) + 8);
            gameSfx.bounce(mutedRef.current);
          }

          // Brick collision
          let aliveCount = 0;
          for (const b of bricks) {
            if (!b.alive) continue;
            aliveCount++;
            if (ballX + 8 > b.x && ballX - 8 < b.x + b.w && ballY + 8 > b.y && ballY - 8 < b.y + b.h) {
              b.alive = false;
              ballVy *= -1;
              localScore += 25;
              setScore(localScore);
              gameSfx.score(mutedRef.current);
              break;
            }
          }
          if (aliveCount === 0) {
            localScore += 150;
            setScore(localScore);
            buildBricks();
            gameSfx.win(mutedRef.current);
          }

          if (ballY > H + 12) {
            localLives -= 1;
            setLives(localLives);
            if (localLives <= 0) {
              finishGame();
            } else {
              ballX = paddleX + paddleW / 2;
              ballY = H - 70;
              ballVx = 220 * (Math.random() > 0.5 ? 1 : -1);
              ballVy = -260;
              gameSfx.hit(mutedRef.current);
            }
          }
        }

        // Draw bricks
        for (const b of bricks) {
          if (!b.alive) continue;
          ctx.fillStyle = b.hue;
          ctx.beginPath();
          ctx.roundRect(b.x, b.y, b.w, b.h, 6);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.2)';
          ctx.fillRect(b.x + 6, b.y + 3, b.w - 12, 3);
        }

        // Draw paddle
        const pg = ctx.createLinearGradient(paddleX, 0, paddleX + paddleW, 0);
        pg.addColorStop(0, '#38bdf8');
        pg.addColorStop(1, '#8b5cf6');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.roundRect(paddleX, H - 36, paddleW, paddleH, 7);
        ctx.fill();

        // Draw ball
        ctx.fillStyle = '#e0f2fe';
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(ballX, ballY, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      } else {
        // Runner / Racer / Catcher shared lane/road visuals
        const roadLeft = isRacer ? 180 : 0;
        const roadRight = isRacer ? W - 180 : W;
        const roadW = roadRight - roadLeft;

        if (isRacer) {
          ctx.fillStyle = '#0d1326';
          ctx.fillRect(roadLeft, 0, roadW, H);
          ctx.strokeStyle = 'rgba(56,189,248,0.5)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(roadLeft, 0);
          ctx.lineTo(roadLeft, H);
          ctx.moveTo(roadRight, 0);
          ctx.lineTo(roadRight, H);
          ctx.stroke();

          if (stateRef.current === 'PLAYING') {
            roadOffset = (roadOffset + (inputRef.current.boost ? 480 : 300) * dt) % 60;
          }
          ctx.strokeStyle = 'rgba(167,139,250,0.4)';
          ctx.setLineDash([28, 32]);
          ctx.lineDashOffset = -roadOffset;
          ctx.beginPath();
          ctx.moveTo(roadLeft + roadW / 3, 0);
          ctx.lineTo(roadLeft + roadW / 3, H);
          ctx.moveTo(roadLeft + (roadW * 2) / 3, 0);
          ctx.lineTo(roadLeft + (roadW * 2) / 3, H);
          ctx.stroke();
          ctx.setLineDash([]);
        } else {
          // Subtle cyber grid floor
          ctx.strokeStyle = 'rgba(56,189,248,0.08)';
          ctx.lineWidth = 1;
          for (let gx = 0; gx < W; gx += 64) {
            ctx.beginPath();
            ctx.moveTo(gx, 0);
            ctx.lineTo(gx, H);
            ctx.stroke();
          }
        }

        if (stateRef.current === 'PLAYING') {
          difficulty += dt * 0.05;
          const speedBoost = inputRef.current.boost ? 1.45 : 1;

          if (isRacer) {
            laneCooldown -= dt;
            if (laneCooldown <= 0) {
              if (inputRef.current.left && playerLane > 0) {
                playerLane -= 1;
                laneCooldown = 0.14;
              } else if (inputRef.current.right && playerLane < 2) {
                playerLane += 1;
                laneCooldown = 0.14;
              }
            }
            if (inputRef.current.pointerX !== null) {
              const rel = inputRef.current.pointerX - roadLeft;
              if (rel >= 0 && rel <= roadW) {
                playerLane = Math.min(2, Math.max(0, Math.floor((rel / roadW) * 3)));
              }
            }
            const targetX = roadLeft + roadW / 6 + playerLane * (roadW / 3);
            playerX += (targetX - playerX) * Math.min(1, dt * 16);
            localScore += Math.round(dt * 30 * speedBoost);
            setScore(localScore);
          } else {
            if (inputRef.current.pointerX !== null) {
              playerX += (inputRef.current.pointerX - playerX) * Math.min(1, dt * 18);
            } else {
              const moveSpeed = 390 * speedBoost;
              if (inputRef.current.left) playerX -= moveSpeed * dt;
              if (inputRef.current.right) playerX += moveSpeed * dt;
            }
            playerX = Math.max(36, Math.min(W - 36, playerX));
            if (!isCatcher) {
              localScore += Math.round(dt * 18 * speedBoost);
              setScore(localScore);
            }
          }

          // Spawn obstacles / orbs
          spawnTimer -= dt;
          if (spawnTimer <= 0) {
            spawnTimer = Math.max(0.32, (isRacer ? 0.72 : 0.52) / difficulty);
            if (isRacer) {
              const lane = Math.floor(Math.random() * 3);
              const lx = roadLeft + roadW / 6 + lane * (roadW / 3);
              items.push({
                x: lx,
                y: -60,
                w: 44,
                h: 72,
                speed: 250 * difficulty * speedBoost,
                kind: Math.random() < 0.25 ? 'orb' : 'hazard',
              });
            } else {
              const isOrb = isCatcher ? Math.random() < 0.66 : Math.random() < 0.35;
              items.push({
                x: 42 + Math.random() * (W - 84),
                y: -40,
                w: isOrb ? 24 : 38 + Math.random() * 26,
                h: isOrb ? 24 : 26,
                speed: (185 + Math.random() * 110) * difficulty * speedBoost,
                kind: isOrb ? 'orb' : 'hazard',
              });
            }
          }

          const py = H - 62;
          const nextItems: Hazard[] = [];
          for (const it of items) {
            it.y += it.speed * dt;
            const dx = Math.abs(it.x - playerX);
            const dy = Math.abs(it.y - py);
            const hit = dx < it.w * 0.55 + 18 && dy < it.h * 0.55 + 22;
            if (hit) {
              if (it.kind === 'orb') {
                localScore += isCatcher ? 30 : 40;
                setScore(localScore);
                gameSfx.score(mutedRef.current);
                continue;
              } else {
                localLives -= 1;
                setLives(localLives);
                if (localLives <= 0) {
                  finishGame();
                  return;
                }
                gameSfx.hit(mutedRef.current);
                continue;
              }
            }
            if (it.y < H + 80) nextItems.push(it);
          }
          items = nextItems;
        }

        // Draw items
        for (const it of items) {
          if (it.kind === 'orb') {
            ctx.fillStyle = '#38bdf8';
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 16;
            ctx.beginPath();
            ctx.arc(it.x, it.y, 11, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
          } else if (isRacer) {
            ctx.fillStyle = '#1e1b4b';
            ctx.strokeStyle = '#a855f7';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(it.x - it.w / 2, it.y - it.h / 2, it.w, it.h, 10);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#f43f5e';
            ctx.fillRect(it.x - it.w / 2 + 6, it.y + it.h / 2 - 8, 10, 4);
            ctx.fillRect(it.x + it.w / 2 - 16, it.y + it.h / 2 - 8, 10, 4);
          } else {
            ctx.fillStyle = '#7c3aed';
            ctx.strokeStyle = '#c4b5fd';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.roundRect(it.x - it.w / 2, it.y - it.h / 2, it.w, it.h, 7);
            ctx.fill();
            ctx.stroke();
          }
        }

        // Draw player
        const py = H - 62;
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 20;
        if (isRacer) {
          ctx.fillStyle = '#0ea5e9';
          ctx.beginPath();
          ctx.roundRect(playerX - 22, py - 34, 44, 68, 12);
          ctx.fill();
          ctx.fillStyle = '#0b1224';
          ctx.beginPath();
          ctx.roundRect(playerX - 15, py - 14, 30, 26, 6);
          ctx.fill();
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(playerX - 16, py - 32, 10, 4);
          ctx.fillRect(playerX + 6, py - 32, 10, 4);
        } else {
          const shipGrad = ctx.createLinearGradient(playerX, py - 24, playerX, py + 24);
          shipGrad.addColorStop(0, '#e0f2fe');
          shipGrad.addColorStop(0.55, '#38bdf8');
          shipGrad.addColorStop(1, '#7c3aed');
          ctx.fillStyle = shipGrad;
          ctx.beginPath();
          ctx.moveTo(playerX, py - 26);
          ctx.lineTo(playerX - 22, py + 22);
          ctx.lineTo(playerX, py + 12);
          ctx.lineTo(playerX + 22, py + 22);
          ctx.closePath();
          ctx.fill();
        }
        ctx.shadowBlur = 0;
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [isBreaker, isCatcher, isRacer]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 800;
    inputRef.current.pointerX = x;
  };

  return (
    <EngineShell
      game={game}
      state={state}
      score={score}
      bestScore={bestScore}
      extraLabel={lives > 1 || isBreaker || isCatcher ? `المحاولات: ${lives}` : undefined}
      muted={muted}
      onToggleMute={() => setMuted((m) => !m)}
      onStart={startGame}
      onPause={togglePause}
      onReset={startGame}
    >
      <canvas
        ref={canvasRef}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerMove}
        onPointerLeave={() => {
          inputRef.current.pointerX = null;
        }}
        className="w-full aspect-[800/430] block touch-none cursor-crosshair"
      />
      {/* Mobile touch arrows */}
      <div className="sm:hidden flex items-center justify-between gap-3 px-4 py-3 bg-[#0c1122] border-t border-white/[0.06]">
        <button
          type="button"
          onPointerDown={() => {
            inputRef.current.pointerX = null;
            inputRef.current.right = true;
          }}
          onPointerUp={() => {
            inputRef.current.right = false;
          }}
          onPointerLeave={() => {
            inputRef.current.right = false;
          }}
          className="flex-1 h-11 rounded-xl bg-white/[0.07] active:bg-sky-500/30 text-white flex items-center justify-center gap-1 text-sm font-medium"
        >
          <ChevronRight className="w-4 h-4" />
          يمين
        </button>
        <button
          type="button"
          onPointerDown={() => {
            inputRef.current.pointerX = null;
            inputRef.current.left = true;
          }}
          onPointerUp={() => {
            inputRef.current.left = false;
          }}
          onPointerLeave={() => {
            inputRef.current.left = false;
          }}
          className="flex-1 h-11 rounded-xl bg-white/[0.07] active:bg-sky-500/30 text-white flex items-center justify-center gap-1 text-sm font-medium"
        >
          يسار
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>
    </EngineShell>
  );
}

/* ======================================================
   2. Prism Memory Puzzle Game (3x3 Glowing Grid)
   ====================================================== */
function PrismMemoryGame({ game, bestScore, onGameComplete }: PlayableGameEngineProps) {
  const [state, setState] = useState<EngineState>('READY');
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [sequence, setSequence] = useState<number[]>([]);
  const [playerIdx, setPlayerIdx] = useState(0);
  const [litCell, setLitCell] = useState<number | null>(null);
  const [isShowing, setIsShowing] = useState(false);
  const [muted, setMuted] = useState(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const playSequence = useCallback(
    (seq: number[]) => {
      clearTimers();
      setIsShowing(true);
      setPlayerIdx(0);
      seq.forEach((cell, i) => {
        const t1 = window.setTimeout(() => {
          setLitCell(cell);
          gameSfx.bounce(muted);
          const t2 = window.setTimeout(() => setLitCell(null), 360);
          timersRef.current.push(t2);
        }, 420 + i * 560);
        timersRef.current.push(t1);
      });
      const done = window.setTimeout(() => setIsShowing(false), 460 + seq.length * 560);
      timersRef.current.push(done);
    },
    [muted]
  );

  const startGame = () => {
    const first = [Math.floor(Math.random() * 9)];
    setScore(0);
    setLevel(1);
    setSequence(first);
    setState('PLAYING');
    playSequence(first);
  };

  const handleTileClick = (idx: number) => {
    if (state !== 'PLAYING' || isShowing) return;
    setLitCell(idx);
    window.setTimeout(() => setLitCell((prev) => (prev === idx ? null : prev)), 200);

    if (idx === sequence[playerIdx]) {
      gameSfx.score(muted);
      if (playerIdx + 1 === sequence.length) {
        const nextScore = score + sequence.length * 25;
        const nextSeq = [...sequence, Math.floor(Math.random() * 9)];
        setScore(nextScore);
        setLevel(nextSeq.length);
        setSequence(nextSeq);
        const t = window.setTimeout(() => playSequence(nextSeq), 550);
        timersRef.current.push(t);
      } else {
        setPlayerIdx((p) => p + 1);
      }
    } else {
      clearTimers();
      setState('GAME_OVER');
      gameSfx.hit(muted);
      onGameComplete(score);
    }
  };

  return (
    <EngineShell
      game={game}
      state={state}
      score={score}
      bestScore={bestScore}
      extraLabel={isShowing ? 'راقب النمط...' : `المستوى ${level}`}
      muted={muted}
      onToggleMute={() => setMuted((m) => !m)}
      onStart={startGame}
      onReset={startGame}
    >
      <div className="py-10 px-6 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.08),transparent_70%)] min-h-[380px]">
        <p className="text-xs text-slate-400 mb-5">
          {isShowing ? 'احفظ ترتيب البلاطات المضيئة' : 'أعد النقر على البلاطات بنفس الترتيب'}
        </p>
        <div className="grid grid-cols-3 gap-3.5 w-full max-w-[300px]">
          {Array.from({ length: 9 }, (_, i) => {
            const active = litCell === i;
            return (
              <button
                key={i}
                type="button"
                disabled={isShowing || state !== 'PLAYING'}
                onClick={() => handleTileClick(i)}
                className={`aspect-square rounded-xl border transition-all duration-150 cursor-pointer active:scale-95 ${
                  active
                    ? i % 2 === 0
                      ? 'bg-sky-400 border-sky-200 shadow-[0_0_32px_rgba(56,189,248,0.85)] scale-[1.04]'
                      : 'bg-violet-500 border-violet-200 shadow-[0_0_32px_rgba(139,92,246,0.85)] scale-[1.04]'
                    : 'bg-[#121830] border-white/10 hover:border-sky-400/45 hover:bg-[#192242]'
                }`}
                aria-label={`بلاطة ${i + 1}`}
              />
            );
          })}
        </div>
      </div>
    </EngineShell>
  );
}

/* ======================================================
   3. Floodlight Cup Penalty Shootout
   ====================================================== */
function PenaltyVolleyGame({ game, bestScore, onGameComplete }: PlayableGameEngineProps) {
  const [state, setState] = useState<EngineState>('READY');
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [keeperPos, setKeeperPos] = useState<number | null>(null);
  const [shotPos, setShotPos] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string>('');
  const [busy, setBusy] = useState(false);
  const [muted, setMuted] = useState(false);
  const totalRounds = 6;

  const startGame = () => {
    setScore(0);
    setRound(1);
    setKeeperPos(null);
    setShotPos(null);
    setFeedback('');
    setBusy(false);
    setState('PLAYING');
    gameSfx.click(muted);
  };

  const shoot = (zone: number) => {
    if (state !== 'PLAYING' || busy) return;
    setBusy(true);
    const keeper = Math.floor(Math.random() * 6);
    setKeeperPos(keeper);
    setShotPos(zone);

    let nextScore = score;
    if (keeper === zone) {
      setFeedback('تصدى لها الحارس!');
      gameSfx.hit(muted);
    } else {
      const bonus = zone === 0 || zone === 2 ? 120 : 100;
      nextScore = score + bonus;
      setScore(nextScore);
      setFeedback(`هدف رائع! +${bonus}`);
      gameSfx.goal(muted);
    }

    window.setTimeout(() => {
      if (round >= totalRounds) {
        setState('GAME_OVER');
        onGameComplete(nextScore);
      } else {
        setRound((r) => r + 1);
        setKeeperPos(null);
        setShotPos(null);
        setFeedback('');
      }
      setBusy(false);
    }, 850);
  };

  return (
    <EngineShell
      game={game}
      state={state}
      score={score}
      bestScore={bestScore}
      extraLabel={`الركلة ${round} من ${totalRounds}`}
      muted={muted}
      onToggleMute={() => setMuted((m) => !m)}
      onStart={startGame}
      onReset={startGame}
    >
      <div className="py-10 px-4 sm:px-8 flex flex-col items-center justify-center min-h-[380px] bg-gradient-to-b from-[#081022] via-[#0c1430] to-[#081b2e]">
        <p className="text-sm font-medium text-sky-200 mb-5 min-h-[20px]">
          {feedback || 'اختر زاوية التسديد داخل المرمى'}
        </p>

        {/* Goal Frame */}
        <div className="relative w-full max-w-[480px] p-3 rounded-t-2xl border-t-4 border-x-4 border-sky-300/70 bg-[#070d1e]/85 shadow-[0_0_50px_-10px_rgba(56,189,248,0.35)]">
          <div className="grid grid-cols-3 gap-2.5">
            {['أعلى يمين', 'أعلى وسط', 'أعلى يسار', 'أسفل يمين', 'أسفل وسط', 'أسفل يسار'].map((label, idx) => {
              const isShot = shotPos === idx;
              const isKeeper = keeperPos === idx;
              const scored = isShot && !isKeeper;
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={busy || state !== 'PLAYING'}
                  onClick={() => shoot(idx)}
                  className={`h-24 rounded-xl border transition-all cursor-pointer flex flex-col items-center justify-center gap-1 text-xs font-semibold active:scale-95 ${
                    scored
                      ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                      : isKeeper
                        ? 'bg-violet-600/35 border-violet-300 text-violet-100'
                        : 'bg-white/[0.03] border-white/10 hover:border-sky-400/60 hover:bg-sky-500/15 text-slate-300'
                  }`}
                >
                  {isKeeper ? (
                    <span className="text-sm">الحارس</span>
                  ) : isShot ? (
                    <span className="text-sm">هدف</span>
                  ) : (
                    <span>{label}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </EngineShell>
  );
}

/* ======================================================
   4. Alliance Arena Target Reflex Duel (Bot / 2P Local)
   ====================================================== */
function TargetDuelGame({ game, bestScore, onGameComplete }: PlayableGameEngineProps) {
  const [state, setState] = useState<EngineState>('READY');
  const [opponentMode, setOpponentMode] = useState<'bot' | 'local'>('bot');
  const [p1Score, setP1Score] = useState(0);
  const [p2Score, setP2Score] = useState(0);
  const [turn, setTurn] = useState<1 | 2>(1);
  const [targetCell, setTargetCell] = useState<number>(4);
  const [round, setRound] = useState(1);
  const [muted, setMuted] = useState(false);
  const botTimerRef = useRef<number | null>(null);
  const totalRounds = 12;

  const clearBot = () => {
    if (botTimerRef.current) {
      window.clearTimeout(botTimerRef.current);
      botTimerRef.current = null;
    }
  };

  useEffect(() => () => clearBot(), []);

  const pickNextCell = (prev: number) => {
    let next = Math.floor(Math.random() * 12);
    while (next === prev) next = Math.floor(Math.random() * 12);
    return next;
  };

  const scheduleBot = useCallback(
    (currentRound: number) => {
      clearBot();
      if (opponentMode !== 'bot') return;
      botTimerRef.current = window.setTimeout(() => {
        setP2Score((s) => s + 100);
        gameSfx.hit(muted);
        if (currentRound >= totalRounds) {
          setState('GAME_OVER');
        } else {
          setRound(currentRound + 1);
          setTargetCell((prev) => pickNextCell(prev));
          scheduleBot(currentRound + 1);
        }
      }, 950);
    },
    [opponentMode, muted]
  );

  const startGame = () => {
    clearBot();
    setP1Score(0);
    setP2Score(0);
    setTurn(1);
    setRound(1);
    setTargetCell(Math.floor(Math.random() * 12));
    setState('PLAYING');
    gameSfx.click(muted);
    if (opponentMode === 'bot') {
      scheduleBot(1);
    }
  };

  const hitTarget = (idx: number) => {
    if (state !== 'PLAYING' || idx !== targetCell) return;
    clearBot();
    gameSfx.score(muted);

    let nextP1 = p1Score;
    if (opponentMode === 'bot' || turn === 1) {
      nextP1 = p1Score + 100;
      setP1Score(nextP1);
    } else {
      setP2Score((s) => s + 100);
    }

    if (round >= totalRounds) {
      setState('GAME_OVER');
      onGameComplete(nextP1);
    } else {
      const nextRound = round + 1;
      setRound(nextRound);
      if (opponentMode === 'local') {
        setTurn((t) => (t === 1 ? 2 : 1));
      }
      setTargetCell((prev) => pickNextCell(prev));
      if (opponentMode === 'bot') {
        scheduleBot(nextRound);
      }
    }
  };

  return (
    <EngineShell
      game={game}
      state={state}
      score={p1Score}
      bestScore={bestScore}
      extraLabel={
        opponentMode === 'bot'
          ? `أنت ${p1Score} - المنافس ${p2Score}`
          : `دور اللاعب ${turn} · (${p1Score} - ${p2Score})`
      }
      muted={muted}
      onToggleMute={() => setMuted((m) => !m)}
      onStart={startGame}
      onReset={startGame}
    >
      <div className="py-8 px-5 flex flex-col items-center justify-center min-h-[380px] bg-[radial-gradient(circle_at_50%_30%,rgba(139,92,246,0.12),transparent_70%)]">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#070912] border border-white/10 mb-6">
          <button
            type="button"
            onClick={() => setOpponentMode('bot')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              opponentMode === 'bot' ? 'bg-sky-500/20 text-sky-300' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            ضد الكمبيوتر
          </button>
          <button
            type="button"
            onClick={() => setOpponentMode('local')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              opponentMode === 'local' ? 'bg-violet-500/25 text-violet-200' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            لاعبان محليًا
          </button>
        </div>

        <div className="grid grid-cols-4 gap-3 w-full max-w-[420px]">
          {Array.from({ length: 12 }, (_, idx) => {
            const isTarget = idx === targetCell && state === 'PLAYING';
            return (
              <button
                key={idx}
                type="button"
                onClick={() => hitTarget(idx)}
                className={`aspect-square rounded-xl border transition-all duration-100 cursor-pointer active:scale-90 ${
                  isTarget
                    ? turn === 1 || opponentMode === 'bot'
                      ? 'bg-gradient-to-br from-sky-400 to-blue-600 border-sky-200 shadow-[0_0_28px_rgba(56,189,248,0.8)] scale-105'
                      : 'bg-gradient-to-br from-violet-400 to-purple-600 border-violet-200 shadow-[0_0_28px_rgba(139,92,246,0.8)] scale-105'
                    : 'bg-[#10162c] border-white/[0.08] hover:border-white/20'
                }`}
                aria-label={isTarget ? 'هدف نشط — انقر الآن' : `خانة ${idx + 1}`}
              />
            );
          })}
        </div>
        <p className="text-xs text-slate-400 mt-5 font-mono tabular-nums">
          الجولة {round} من {totalRounds}
        </p>
      </div>
    </EngineShell>
  );
}

export function PlayableGameEngine(props: PlayableGameEngineProps) {
  switch (props.game.mode) {
    case 'prism-memory':
      return <PrismMemoryGame {...props} />;
    case 'penalty-volley':
      return <PenaltyVolleyGame {...props} />;
    case 'target-duel':
      return <TargetDuelGame {...props} />;
    default:
      return <CanvasArcadeGame {...props} />;
  }
}
