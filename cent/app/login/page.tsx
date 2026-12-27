"use client";

import { useState } from "react";
import Link from "next/link";
import { getSupabase } from "../../lib/supabase";

export default function LoginPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [handle, setHandle] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      const supabase = getSupabase();
      if (mode === "signup") {
        if (!/^[a-zA-Z0-9_]{3,24}$/.test(handle)) throw new Error("Handle must be 3–24 letters, numbers or underscores.");
        const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { handle: handle.toLowerCase() }, emailRedirectTo: `${window.location.origin}/login` } });
        if (error) throw error;
        if (!data.session) setMessage("Account created. Check your email to confirm your address, then sign in.");
        else window.location.href = "/dashboard";
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        window.location.href = "/dashboard";
      }
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to continue."); }
    finally { setBusy(false); }
  }

  return <main className="mx-auto flex min-h-[calc(100vh-72px)] max-w-6xl items-center justify-center px-5 py-12">
    <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/60 sm:p-9">
      <p className="text-xs font-bold uppercase tracking-[.2em] text-blue-600">Your money space</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">{mode === "signup" ? "Create your Cent account" : "Welcome back"}</h1>
      <p className="mt-2 text-sm leading-6 text-slate-500">Secure account access for Cent’s demo wallet experience.</p>
      <div className="mt-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-sm font-semibold">
        <button type="button" onClick={() => { setMode("signup"); setError(""); setMessage(""); }} className={mode === "signup" ? "rounded-lg bg-white py-2.5 text-slate-950 shadow-sm" : "py-2.5 text-slate-500"}>Sign up</button>
        <button type="button" onClick={() => { setMode("signin"); setError(""); setMessage(""); }} className={mode === "signin" ? "rounded-lg bg-white py-2.5 text-slate-950 shadow-sm" : "py-2.5 text-slate-500"}>Sign in</button>
      </div>
      <form onSubmit={submit} className="mt-6 space-y-4">
        {mode === "signup" && <label className="block text-sm font-medium text-slate-700">Public handle<div className="mt-2 flex items-center rounded-xl border border-slate-200 px-3"><span className="text-slate-400">@</span><input required minLength={3} maxLength={24} value={handle} onChange={e => setHandle(e.target.value)} placeholder="yourhandle" className="w-full bg-transparent px-2 py-3 outline-none" /></div></label>}
        <label className="block text-sm font-medium text-slate-700">Email<input required type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500" /></label>
        <label className="block text-sm font-medium text-slate-700">Password<input required type="password" minLength={8} autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={e => setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500" /></label>
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {message && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}
        <button disabled={busy} className="w-full rounded-full bg-blue-600 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50">{busy ? "Please wait…" : mode === "signup" ? "Create account" : "Sign in"}</button>
      </form>
      <p className="mt-5 text-center text-xs leading-5 text-slate-400">No real-money payments are available. <Link href="/" className="text-blue-600 hover:underline">Back to Cent</Link></p>
    </section>
  </main>;
}
