let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioCtx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume();
  }
  return sharedAudioCtx;
}

export function playTone(
  frequency: number,
  durationSec = 0.08,
  type: OscillatorType = 'sine',
  volume = 0.055,
  muted = false
): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.01);
  } catch {
    // Ignore autoplay errors gracefully
  }
}

export const gameSfx = {
  score: (muted: boolean) => {
    playTone(520, 0.07, 'triangle', 0.05, muted);
    setTimeout(() => playTone(760, 0.09, 'sine', 0.045, muted), 45);
  },
  click: (muted: boolean) => playTone(380, 0.045, 'sine', 0.04, muted),
  bounce: (muted: boolean) => playTone(280, 0.06, 'triangle', 0.05, muted),
  goal: (muted: boolean) => {
    playTone(440, 0.09, 'triangle', 0.055, muted);
    setTimeout(() => playTone(554, 0.09, 'triangle', 0.055, muted), 70);
    setTimeout(() => playTone(659, 0.16, 'sine', 0.06, muted), 140);
  },
  hit: (muted: boolean) => playTone(145, 0.18, 'sawtooth', 0.05, muted),
  win: (muted: boolean) => {
    [523, 659, 784, 1046].forEach((freq, i) => {
      setTimeout(() => playTone(freq, 0.14, 'triangle', 0.055, muted), i * 80);
    });
  },
};
