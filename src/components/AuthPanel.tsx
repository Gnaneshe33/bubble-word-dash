import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";

type Mode = "login" | "signup" | "forgot";

export function AuthPanel({ title, subtitle, returnPath }: { title: string; subtitle?: string; returnPath: string }) {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setNotice("");
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + returnPath } });
        if (error) throw error;
        if (!data.session) setNotice("Check your email to confirm your account, then log in here.");
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        if (error) throw error;
        setNotice("Password reset link sent. Check your inbox.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally { setBusy(false); }
  }

  async function google() {
    const res = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + returnPath });
    if (res.error) toast.error("Google sign-in failed. Please try again.");
  }

  const input = "w-full rounded-xl border border-input bg-muted px-4 py-3 text-foreground placeholder:text-muted-foreground outline-hidden focus:ring-2 focus:ring-ring";
  return (
    <div className="glass animate-pop-in w-full max-w-md rounded-3xl p-8">
      <h2 className="font-display text-3xl font-bold">{title}</h2>
      {subtitle && <p className="mt-1 text-muted-foreground">{subtitle}</p>}
      {mode !== "forgot" && (
        <button type="button" onClick={google} className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl bg-foreground px-4 py-3 font-bold text-background">
          <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
          Continue with Google
        </button>
      )}
      {mode !== "forgot" && <div className="my-5 text-center text-sm text-muted-foreground">or use email</div>}
      <form onSubmit={submit} className={`space-y-3 ${mode === "forgot" ? "mt-6" : ""}`}>
        <input className={input} type="email" required placeholder="Email" aria-label="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        {mode !== "forgot" && <input className={input} type="password" required minLength={6} placeholder="Password" aria-label="Password" value={password} onChange={(e) => setPassword(e.target.value)} />}
        <button disabled={busy} className="btn-arcade w-full rounded-xl px-4 py-3 font-display text-lg font-bold disabled:opacity-60">
          {mode === "login" ? "Log in" : mode === "signup" ? "Sign up" : "Send reset link"}
        </button>
      </form>
      {notice && <p className="mt-4 rounded-xl bg-muted p-3 text-sm">{notice}</p>}
      <div className="mt-5 flex flex-wrap justify-between gap-2 text-sm">
        {mode === "login" ? (
          <>
            <button type="button" className="underline" onClick={() => setMode("signup")}>Create an account</button>
            <button type="button" className="underline" onClick={() => setMode("forgot")}>Forgot password?</button>
          </>
        ) : (
          <button type="button" className="underline" onClick={() => setMode("login")}>Back to log in</button>
        )}
      </div>
    </div>
  );
}
