"use client";

import { useState } from "react";
import Link from "next/link";
import { getSupabase } from "../../lib/supabase";

export default function ResetPasswordPage() {
  const [password,setPassword]=useState("");
  const [confirm,setConfirm]=useState("");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");

  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      if(password.length<8) throw new Error("Password must be at least 8 characters.");
      if(password!==confirm) throw new Error("Passwords do not match.");
      const {data:{user},error:authError}=await getSupabase().auth.getUser();
      if(authError || !user) throw new Error("This reset link is invalid or expired. Request a new link.");
      const {error:updateError}=await getSupabase().auth.updateUser({password});
      if(updateError) throw updateError;
      setMessage("Password updated. You can now sign in with your new password.");
    } catch(e) {
      setError(e instanceof Error ? e.message : "Unable to update password.");
    } finally { setBusy(false); }
  }

  return <main className="mx-auto flex min-h-[calc(100vh-72px)] max-w-6xl items-center justify-center px-5 py-12">
    <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/60 sm:p-9">
      <p className="text-xs font-bold uppercase tracking-[.2em] text-blue-600">Account recovery</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">Choose a new password</h1>
      <p className="mt-2 text-sm leading-6 text-slate-500">Use at least 8 characters.</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block text-sm font-medium text-slate-700">New password<input required minLength={8} type="password" autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"/></label>
        <label className="block text-sm font-medium text-slate-700">Confirm new password<input required minLength={8} type="password" autoComplete="new-password" value={confirm} onChange={e=>setConfirm(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"/></label>
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {message && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}
        <button disabled={busy} className="w-full rounded-full bg-blue-600 py-3.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">{busy?"Updating…":"Update password"}</button>
      </form>
      {message && <p className="mt-5 text-center text-sm"><Link href="/login" className="font-semibold text-blue-600 hover:underline">Go to sign in</Link></p>}
    </section>
  </main>;
}
