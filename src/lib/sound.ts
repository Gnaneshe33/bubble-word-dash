let ctx: AudioContext | null = null;
function ac() { if (!ctx) ctx = new AudioContext(); return ctx; }
function tone(f0: number, f1: number, dur: number, type: OscillatorType, vol: number) {
  try {
    const c = ac(); const o = c.createOscillator(); const g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, c.currentTime); o.frequency.exponentialRampToValueAtTime(f1, c.currentTime + dur);
    g.gain.setValueAtTime(vol, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + dur);
  } catch { /* audio unavailable */ }
}
export const playPop = () => tone(900, 200, 0.12, "sine", 0.35);
export const playMiss = () => tone(180, 70, 0.25, "sawtooth", 0.15);
export const playBeep = (hi = false) => tone(hi ? 880 : 520, hi ? 880 : 520, 0.15, "square", 0.08);
