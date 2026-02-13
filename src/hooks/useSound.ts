const audioCtx = typeof window !== 'undefined' ? new (window.AudioContext || (window as any).webkitAudioContext)() : null;

let _muted = localStorage.getItem('math-battle-muted') === 'true';

export function isMuted() { return _muted; }
export function setMuted(val: boolean) {
  _muted = val;
  localStorage.setItem('math-battle-muted', String(val));
}

function playTone(freq: number, duration: number, type: OscillatorType = 'square', volume = 0.15) {
  if (!audioCtx || _muted) return;
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(volume, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

export function playCorrect() {
  playTone(523, 0.15, 'sine', 0.2);
  setTimeout(() => playTone(659, 0.15, 'sine', 0.2), 100);
  setTimeout(() => playTone(784, 0.2, 'sine', 0.2), 200);
}

export function playWrong() {
  playTone(200, 0.3, 'sawtooth', 0.1);
  setTimeout(() => playTone(150, 0.3, 'sawtooth', 0.1), 150);
}

export function playTick() {
  playTone(800, 0.05, 'sine', 0.08);
}

export function playStart() {
  playTone(440, 0.15, 'sine', 0.15);
  setTimeout(() => playTone(554, 0.15, 'sine', 0.15), 120);
  setTimeout(() => playTone(659, 0.15, 'sine', 0.15), 240);
  setTimeout(() => playTone(880, 0.3, 'sine', 0.2), 360);
}

export function playGameOver() {
  [523, 494, 440, 392, 349].forEach((f, i) => {
    setTimeout(() => playTone(f, 0.3, 'sine', 0.15), i * 200);
  });
}

export function playCountdown() {
  playTone(600, 0.1, 'square', 0.1);
}
