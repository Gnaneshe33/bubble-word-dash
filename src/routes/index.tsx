import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BackgroundBubbles } from "@/components/BackgroundBubbles";
import { useSession } from "@/hooks/use-session";
import { supabase } from "@/integrations/supabase/client";
import { getLevel, loadProgress, type Progress } from "@/lib/game";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Bubble Typing Challenge — Arcade Typing Game" },
      { name: "description", content: "Pop floating word bubbles by typing them before they cross the danger line. 6+ levels of arcade typing fun." },
      { property: "og:title", content: "Bubble Typing Challenge" },
      { property: "og:description", content: "Pop floating word bubbles by typing them before they cross the danger line." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [panel, setPanel] = useState<null | "how" | "levels">(null);
  const [progress, setProgress] = useState<Progress>({ unlocked: 1, best: 0, stars: {} });
  const { session } = useSession();
  useEffect(() => setProgress(loadProgress()), []);
  const email = session?.user.email ?? "";

  return (
    <main className="relative min-h-screen overflow-hidden">
      <BackgroundBubbles />
      <header className="relative z-10 flex items-center justify-between p-5">
        <div className="glass rounded-full px-5 py-2 font-display font-semibold">🏆 Best Score: <span className="text-accent">{progress.best}</span></div>
        {session && (
          <div className="glass flex items-center gap-3 rounded-full py-1.5 pl-1.5 pr-4">
            <span aria-label="Player profile" className="btn-arcade grid size-9 place-items-center rounded-full font-display font-bold">{email.charAt(0).toUpperCase() || "P"}</span>
            <span className="hidden max-w-40 truncate text-sm sm:block">{email}</span>
            <button className="text-sm underline" onClick={() => supabase.auth.signOut()}>Log out</button>
          </div>
        )}
      </header>

      <section className="relative z-10 mx-auto flex max-w-3xl flex-col items-center px-6 pt-16 text-center">
        <p className="font-display text-lg tracking-[0.3em] text-secondary">ARCADE TYPING</p>
        <h1 className="mt-3 font-display text-6xl font-bold leading-none sm:text-8xl">
          <span className="bg-linear-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">BUBBLE</span><br />TYPING CHALLENGE
        </h1>
        <p className="mt-6 max-w-xl text-lg text-muted-foreground">Type the words inside the floating bubbles to pop them before they cross the glowing danger line.</p>
        <div className="mt-10 flex flex-col gap-4 sm:flex-row">
          <Link to="/play" search={{ level: progress.unlocked }} className="btn-arcade rounded-full px-10 py-4 font-display text-2xl font-bold transition-transform hover:scale-105">▶ Start Game</Link>
          <button onClick={() => setPanel("how")} className="glass rounded-full px-8 py-4 font-display text-xl font-semibold transition-transform hover:scale-105">How to Play</button>
          <button onClick={() => setPanel("levels")} className="glass rounded-full px-8 py-4 font-display text-xl font-semibold transition-transform hover:scale-105">Level Progress</button>
        </div>
      </section>

      {panel && (
        <div className="fixed inset-0 z-20 grid place-items-center bg-background/70 p-4" onClick={() => setPanel(null)}>
          <div className="glass animate-pop-in max-h-[85vh] w-full max-w-lg overflow-auto rounded-3xl p-8" onClick={(e) => e.stopPropagation()}>
            {panel === "how" ? (
              <>
                <h2 className="font-display text-3xl font-bold">How to Play</h2>
                <ul className="mt-4 space-y-3 text-muted-foreground">
                  <li>🫧 Bubbles drift down toward the glowing red danger line.</li>
                  <li>⌨️ Type the exact text inside any bubble — it pops the moment it matches.</li>
                  <li>❌ Bubbles that cross the line are missed and listed at the end.</li>
                  <li>🎯 Pop the target number of bubbles before the timer hits zero to clear the level.</li>
                  <li>🔐 After Level 2 you'll log in to keep playing from Level 3.</li>
                  <li>⭐ Earn up to 5 stars per level based on accuracy.</li>
                </ul>
              </>
            ) : (
              <>
                <h2 className="font-display text-3xl font-bold">Level Progress</h2>
                <div className="mt-4 space-y-2">
                  {Array.from({ length: Math.max(6, progress.unlocked) }, (_, i) => i + 1).map((l) => {
                    const cfg = getLevel(l); const open = l <= progress.unlocked; const st = progress.stars[String(l)] ?? 0;
                    return (
                      <div key={l} className={`flex items-center justify-between rounded-2xl bg-muted px-4 py-3 ${open ? "" : "opacity-50"}`}>
                        <div><div className="font-display font-semibold">Level {l} · {cfg.name}</div><div className="text-xs text-muted-foreground">{cfg.target} bubbles in {cfg.timeLimit}s</div></div>
                        {open ? (
                          <Link to="/play" search={{ level: l }} className="flex items-center gap-3"><span className="text-accent">{"★".repeat(st)}{"☆".repeat(5 - st)}</span><span className="btn-arcade rounded-full px-3 py-1 text-sm font-bold">Play</span></Link>
                        ) : <span>🔒</span>}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
            <button onClick={() => setPanel(null)} className="btn-arcade mt-6 w-full rounded-full py-3 font-display font-bold">Got it</button>
          </div>
        </div>
      )}
    </main>
  );
}
