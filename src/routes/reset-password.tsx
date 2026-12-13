import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Reset password — Bubble Typing Challenge" }, { name: "description", content: "Choose a new password." }, { property: "og:title", content: "Reset password" }, { property: "og:description", content: "Choose a new password." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Reset,
});

function Reset() {
  const [pw, setPw] = useState("");
  const navigate = useNavigate();
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.auth.updateUser({ password: pw });
    if (error) { toast.error(error.message); return; }
    toast.success("Password updated!");
    navigate({ to: "/" });
  }
  return (
    <main className="grid min-h-screen place-items-center p-4">
      <form onSubmit={submit} className="glass w-full max-w-md space-y-4 rounded-3xl p-8">
        <h1 className="font-display text-3xl font-bold">Set a new password</h1>
        <input type="password" required minLength={6} aria-label="New password" placeholder="New password" value={pw} onChange={(e) => setPw(e.target.value)} className="w-full rounded-xl border border-input bg-muted px-4 py-3 outline-hidden focus:ring-2 focus:ring-ring" />
        <button className="btn-arcade w-full rounded-xl py-3 font-display font-bold">Update password</button>
      </form>
    </main>
  );
}
