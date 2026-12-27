"use client";

import { useState } from "react";
import Link from "next/link";
import { getSupabase } from "../../lib/supabase";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://cent-fkq1.onrender.com";

export default function ForgotPasswordPage() {
  const [email,setEmail]=useState("");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");

  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      const {error}=await getSupabase().auth.resetPasswordForEmail(email.trim(), {
        redirectTo: (siteUrl.endsWith("/") ? siteUrl.slice(0, -1) : siteUrl) + "/reset-password"
      });
      if(error) throw error;
      setMessage("If an account exists for this address, a password-reset email has been requested. Check spam and promotions too.");
    } catch(e) {
      setError(e instanceof Error ? e.message : "Unable to request a password reset.");
    } finally { setBusy(false); }
  }

  return <main className="mx-auto flex min-h-[calc(100vh-72px)] max-w-6xl items-center justify-center px-5 py-12">
    <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/60 sm:p-9">
      <p className="text-xs font-bold uppercase tracking-[.2em] text-blue-600">Account recovery</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">Reset your password</h1>
      <p className="mt-2 text-sm leading-6 text-slate-500">Enter your account email and we’ll request a secure reset link.</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block text-sm font-medium text-slate-700">Email<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"/></label>
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {message && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}
        <button disabled={busy} className="w-full rounded-full bg-blue-600 py-3.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">{busy?"Sending…":"Send reset link"}</button>
      </form>
      <p className="mt-5 text-center text-sm"><Link href="/login" className="font-semibold text-blue-600 hover:underline">Back to sign in</Link></p>
    </section>
  </main>;
}
