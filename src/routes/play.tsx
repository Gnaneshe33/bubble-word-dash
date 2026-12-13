import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { z } from "zod";
import { AuthPanel } from "@/components/AuthPanel";
import { useSession } from "@/hooks/use-session";
import { accuracy, getLevel, isPrefixOfAny, LOGIN_REQUIRED_FROM, loadProgress, matches, randomText, rate, saveProgress, wpm } from "@/lib/game";
import { playBeep, playMiss, playPop } from "@/lib/sound";

export const Route = createFileRoute("/play")({
  validateSearch: z.object({ level: z.number().default(1).catch(1) }),
  head: () => ({
    meta: [
      { title: "Play — Bubble Typing Challenge" },
      { name: "description", content: "Type the bubbles before they cross the danger line." },
      { property: "og:title", content: "Play Bubble Typing Challenge" },
      { property: "og:description", content: "Type the bubbles before they cross the danger line." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PlayPage,
});

function PlayPage() {
  const { level: raw } = Route.useSearch();
  const level = Math.max(1, Math.floor(raw));
  const { session, ready } = useSession();
  const navigate = useNavigate();
  const [run, setRun] = useState(0);

  if (!ready) return <div className="grid min-h-screen place-items-center font-display text-2xl">Loading…</div>;
  if (level >= LOGIN_REQUIRED_FROM && !session) {
    return (
      <main className="grid min-h-screen place-items-center p-4">
        <AuthPanel title={`Unlock Level ${level}`} subtitle="Great work on the first levels! Log in or sign up to continue." returnPath={`/play?level=${level}`} />
      </main>
    );
  }
  return <Game key={`${level}-${run}`} level={level} onRetry={() => setRun((r) => r + 1)} onNext={() => navigate({ to: "/play", search: { level: level + 1 } })} />;
}

type Bubble = { id: number; text: string; x: number; y: number; size: number; hue: number; wobble: number };
type Burst = { id: number; x: number; y: number; hue: number };
const LINE = 0.78;
const HUES = [300, 260, 210, 340, 55, 150];

function Game({ level, onRetry, onNext }: { level: number; onRetry: () => void; onNext: () => void }) {
  const cfg = useMemo(() => getLevel(level), [level]);
  const startRef = useRef(0);
  const [phase, setPhase] = useState<"countdown" | "playing" | "won" | "failed">("countdown");
  const [count, setCount] = useState(3);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [input, setInput] = useState("");
  const [wrongFlag, setWrongFlag] = useState(0);
  const [missFlash, setMissFlash] = useState(0);
  const [stats, setStats] = useState({ correct: 0, missed: 0, wrong: 0, score: 0, chars: 0 });
  const [missedList, setMissedList] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState(cfg.timeLimit);
  const [elapsed, setElapsed] = useState(0);

  const bRef = useRef<Bubble[]>([]);
  const statsRef = useRef(stats);
  const idRef = useRef(1);
  const phaseRef = useRef(phase);
  const wrongStreak = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  phaseRef.current = phase;

  // countdown
  useEffect(() => {
    if (phase !== "countdown") return;
    if (count === 0) { playBeep(true); setPhase("playing"); return; }
    playBeep();
    const t = setTimeout(() => setCount((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, count]);

  const spawn = useCallback(() => {
    const isCard = cfg.card;
    const size = isCard ? 0 : 90 + Math.random() * 50 + Math.min(cfg.level, 3) * 10;
    const b: Bubble = { id: idRef.current++, text: randomText(cfg.level), x: (isCard ? 4 : 6) + Math.random() * (isCard ? 52 : 80), y: -0.12 - Math.random() * 0.1, size, hue: HUES[Math.floor(Math.random() * HUES.length)] ?? 300, wobble: Math.random() * Math.PI * 2 };
    bRef.current = [...bRef.current, b];
  }, [cfg]);

  const finish = useCallback((won: boolean, secs: number) => {
    setPhase(won ? "won" : "failed");
    if (won) {
      const s = statsRef.current;
      const p = loadProgress();
      const st = rate(accuracy(s.correct, s.missed, s.wrong)).stars;
      p.unlocked = Math.max(p.unlocked, cfg.level + 1);
      p.best = Math.max(p.best, s.score);
      p.stars[String(cfg.level)] = Math.max(p.stars[String(cfg.level)] ?? 0, st);
      saveProgress(p);
    } else {
      const p = loadProgress(); p.best = Math.max(p.best, statsRef.current.score); saveProgress(p);
    }
    setElapsed(secs);
  }, [cfg.level]);

  // game loop
  useEffect(() => {
    if (phase !== "playing") return;
    inputRef.current?.focus();
    let raf = 0; const start = performance.now(); let last = start; let lastSpawn = 0;
    const spawnGap = (cfg.fallSeconds / cfg.maxActive) * 1000;
    const tick = (now: number) => {
      if (phaseRef.current !== "playing") return;
      const dt = (now - last) / 1000; last = now;
      const secs = (now - start) / 1000;
      const left = Math.max(0, cfg.timeLimit - secs);
      setTimeLeft(left);
      const active = bRef.current.length;
      if (active < cfg.minActive || (active < cfg.maxActive && now - lastSpawn > spawnGap)) { spawn(); lastSpawn = now; }
      const speed = (LINE + 0.15) / cfg.fallSeconds;
      const missedNow: Bubble[] = [];
      bRef.current = bRef.current.filter((b) => {
        b.y += speed * dt; b.wobble += dt * 1.5;
        if (b.y >= LINE) { missedNow.push(b); return false; }
        return true;
      });
      if (missedNow.length) {
        statsRef.current = { ...statsRef.current, missed: statsRef.current.missed + missedNow.length };
        setStats(statsRef.current);
        setMissedList((m) => [...m, ...missedNow.map((b) => b.text)]);
        setMissFlash((f) => f + 1); playMiss();
      }
      setBubbles([...bRef.current]);
      if (left <= 0) { finish(false, cfg.timeLimit); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    startRef.current = start;
    return () => cancelAnimationFrame(raf);
  }, [phase, cfg, spawn, finish]);

  function onType(v: string) {
    if (phase !== "playing") return;
    const hit = bRef.current.find((b) => matches(v, b.text));
    if (hit) {
      bRef.current = bRef.current.filter((b) => b.id !== hit.id); // removed once: no double scoring
      const len = hit.text.length;
      const s = statsRef.current;
      statsRef.current = { ...s, correct: s.correct + 1, chars: s.chars + len, score: s.score + len * 10 * cfg.level };
      setStats(statsRef.current); setBubbles([...bRef.current]);
      setBursts((bs) => [...bs, { id: hit.id, x: hit.x, y: hit.y, hue: hit.hue }]);
      setTimeout(() => setBursts((bs) => bs.filter((b) => b.id !== hit.id)), 700);
      playPop(); setInput(""); wrongStreak.current = false;
      if (statsRef.current.correct >= cfg.target) {
        finish(true, (performance.now() - startRef.current) / 1000);
      }
      return;
    }
    setInput(v);
    const ok = isPrefixOfAny(v, bRef.current.map((b) => b.text));
    if (!ok && !wrongStreak.current) {
      wrongStreak.current = true;
      statsRef.current = { ...statsRef.current, wrong: statsRef.current.wrong + 1 }; setStats(statsRef.current);
      setWrongFlag((f) => f + 1);
    } else if (ok) wrongStreak.current = false;
  }

  const wrongNow = input !== "" && !isPrefixOfAny(input, bubbles.map((b) => b.text));
  const remaining = Math.max(0, cfg.target - stats.correct);

  return (
    <main className="flex h-screen flex-col p-3 sm:p-5">
      <div className="glass mb-3 grid grid-cols-3 gap-2 rounded-2xl p-3 text-center font-display sm:grid-cols-6">
        <Stat label="Level" value={`${level} · ${cfg.name}`} />
        <Stat label="Time" value={`${Math.ceil(timeLeft)}s`} warn={timeLeft < 5} />
        <Stat label="Score" value={stats.score} />
        <Stat label="Correct" value={stats.correct} good />
        <Stat label="Missed" value={stats.missed} warn={stats.missed > 0} />
        <Stat label="Remaining" value={remaining} />
      </div>

      <div className="glass relative flex-1 overflow-hidden rounded-3xl">
        {bubbles.map((b) => {
          const color = `oklch(0.7 0.2 ${b.hue})`;
          const left = `calc(${b.x}% + ${Math.sin(b.wobble) * 14}px)`;
          const top = `${b.y * 100}%`;
          return cfg.card ? (
            <div key={b.id} className="absolute max-w-[44%] -translate-y-full rounded-2xl px-4 py-3 font-display text-lg font-semibold leading-snug text-foreground shadow-lg sm:text-xl"
              style={{ left, top, background: `linear-gradient(135deg, ${color}, oklch(0.5 0.2 ${b.hue}))`, border: "2px solid oklch(1 0 0 / 45%)" }}>{b.text}</div>
          ) : (
            <div key={b.id} className="absolute grid -translate-x-1/2 -translate-y-full place-items-center rounded-full p-3 text-center font-display font-bold leading-tight text-foreground"
              style={{ left, top, width: b.size, height: b.size, fontSize: b.text.length > 10 ? 14 : 17, background: `radial-gradient(circle at 30% 28%, oklch(1 0 0 / 75%), ${color} 40%, oklch(0.45 0.2 ${b.hue}) 100%)`, boxShadow: `0 0 24px ${color}` }}>
              <span className="drop-shadow">{b.text}</span>
            </div>
          );
        })}
        {bursts.map((p) => (
          <div key={p.id} className="pointer-events-none absolute" style={{ left: `${p.x}%`, top: `${p.y * 100}%` }}>
            {Array.from({ length: 12 }, (_, i) => {
              const a = (i / 12) * Math.PI * 2;
              return <span key={i} className="absolute size-3 rounded-full" style={{ background: `oklch(0.8 0.2 ${p.hue + i * 15})`, ["--dx" as string]: `${Math.cos(a) * 70}px`, ["--dy" as string]: `${Math.sin(a) * 70}px`, animation: "particle .6s ease-out forwards" }} />;
            })}
          </div>
        ))}
        <div className="danger-line absolute inset-x-0 h-1" style={{ top: `${LINE * 100}%` }} />
        <span className="absolute right-3 text-xs font-bold tracking-widest text-destructive" style={{ top: `calc(${LINE * 100}% + 8px)` }}>DANGER LINE</span>
        {missFlash > 0 && <div key={missFlash} className="pointer-events-none absolute inset-0 bg-destructive" style={{ animation: "flash-red .5s ease-out forwards" }} />}
        {phase === "countdown" && (
          <div className="absolute inset-0 grid place-items-center bg-background/50">
            <div key={count} className="animate-pop-in text-center font-display">
              <div className="text-lg text-muted-foreground">Level {level} · Pop {cfg.target} in {cfg.timeLimit}s</div>
              <div className="text-9xl font-bold text-accent">{count || "GO!"}</div>
            </div>
          </div>
        )}
        {(phase === "won" || phase === "failed") && (
          <Result won={phase === "won"} level={level} stats={stats} missed={missedList} seconds={elapsed} onRetry={onRetry} onNext={onNext} />
        )}
      </div>

      <div key={wrongFlag} className={`mt-3 ${wrongFlag ? "animate-shake" : ""}`}>
        <input ref={inputRef} value={input} onChange={(e) => onType(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && input.trim()) { onType(input); if (bRef.current.every((b) => !matches(input, b.text))) { setWrongFlag((f) => f + 1); } } }}
          disabled={phase !== "playing"} aria-label="Type here" placeholder={phase === "playing" ? "Type the text inside a bubble…" : ""}
          autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
          className={`glass w-full rounded-2xl px-6 py-4 font-display text-2xl tracking-wide text-foreground outline-hidden ${wrongNow ? "ring-4 ring-destructive" : "focus:ring-4 focus:ring-secondary"}`} />
      </div>
    </main>
  );
}

function Stat({ label, value, warn, good }: { label: string; value: string | number; warn?: boolean; good?: boolean }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className={`truncate text-xl font-bold ${warn ? "text-destructive" : good ? "text-success" : ""}`}>{value}</div>
    </div>
  );
}

function Result({ won, level, stats, missed, seconds, onRetry, onNext }: { won: boolean; level: number; stats: { correct: number; missed: number; wrong: number; score: number; chars: number }; missed: string[]; seconds: number; onRetry: () => void; onNext: () => void }) {
  const acc = accuracy(stats.correct, stats.missed, stats.wrong);
  const r = rate(acc);
  return (
    <div className="absolute inset-0 grid place-items-center overflow-auto bg-background/60 p-4">
      <div className="glass animate-pop-in w-full max-w-xl rounded-3xl p-6 text-center sm:p-8">
        <h2 className="font-display text-4xl font-bold">{won ? `Level ${level} Completed!` : "Time's Up!"}</h2>
        {won ? (
          <>
            <div className="mt-3 text-5xl text-accent" aria-label={`${r.stars} out of 5 stars`}>{"★".repeat(r.stars)}<span className="text-muted-foreground">{"☆".repeat(5 - r.stars)}</span></div>
            <div className="mt-2 font-display text-2xl font-bold text-secondary">{r.category}</div>
            <p className="mt-1 text-muted-foreground">{r.comment}</p>
          </>
        ) : <p className="mt-2 text-muted-foreground">You popped {stats.correct} of {getLevel(level).target}. Try again!</p>}
        <div className="mt-5 grid grid-cols-3 gap-2 font-display">
          <Box l="Accuracy" v={`${acc}%`} /><Box l="WPM" v={wpm(stats.chars, seconds)} /><Box l="Score" v={stats.score} />
          <Box l="Correct" v={stats.correct} /><Box l="Missed" v={stats.missed} /><Box l="Time" v={`${seconds.toFixed(1)}s`} />
        </div>
        <div className="mt-4 text-left">
          <div className="font-display font-semibold">Missed words ({missed.length})</div>
          {missed.length ? (
            <ul className="mt-2 flex max-h-32 flex-wrap gap-2 overflow-auto">{missed.map((m, i) => <li key={i} className="rounded-full bg-destructive/25 px-3 py-1 text-sm">{m}</li>)}</ul>
          ) : <p className="text-sm text-muted-foreground">None — flawless! 🎉</p>}
        </div>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link to="/" className="glass flex-1 rounded-full py-3 font-display font-semibold">Home</Link>
          <button onClick={onRetry} className="glass flex-1 rounded-full py-3 font-display font-semibold">Retry</button>
          {won && <button onClick={onNext} className="btn-arcade flex-1 rounded-full py-3 font-display font-bold">Next Level ▶</button>}
        </div>
      </div>
    </div>
  );
}

function Box({ l, v }: { l: string; v: string | number }) {
  return <div className="rounded-2xl bg-muted p-3"><div className="text-xs uppercase text-muted-foreground">{l}</div><div className="text-2xl font-bold">{v}</div></div>;
}
