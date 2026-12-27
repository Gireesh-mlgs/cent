"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { getSupabase } from "../../lib/supabase";

type Wallet = { currency: string; balance: number | string };
type Transfer = { id: string; sender_id: string; recipient_id: string; amount: number | string; currency: string; note: string; created_at: string };
type Profile = { id: string; handle: string };

export default function DashboardPage() {
  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState("");
  const [handle, setHandle] = useState("");
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [profiles, setProfiles] = useState<Record<string,string>>({});
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("100");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(async () => {
    const supabase = getSupabase();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) { window.location.href = "/login"; return; }
    setEmail(user.email ?? ""); setUserId(user.id);
    const [{ data: p, error: pe }, { data: w, error: we }, { data: t, error: te }] = await Promise.all([
      supabase.from("profiles").select("id,handle").eq("id", user.id).single(),
      supabase.from("wallets").select("currency,balance").eq("user_id", user.id).single(),
      supabase.from("transfers").select("id,sender_id,recipient_id,amount,currency,note,created_at").or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`).order("created_at", { ascending: false }).limit(25)
    ]);
    if (pe || we || te) throw new Error(pe?.message || we?.message || te?.message || "Unable to load account.");
    setHandle((p as Profile).handle); setWallet(w as Wallet); setTransfers((t ?? []) as Transfer[]);
    const ids = Array.from(new Set((t ?? []).flatMap((x: Transfer) => [x.sender_id,x.recipient_id]).filter((id: string) => id !== user.id)));
    if (ids.length) {
      const { data: other } = await supabase.from("profiles").select("id,handle").in("id", ids);
      setProfiles(Object.fromEntries((other ?? []).map((x: Profile) => [x.id,x.handle])));
    }
  }, []);

  useEffect(() => { load().catch(e => setError(e.message)).finally(() => setLoading(false)); }, [load]);

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setSuccess("");
    try {
      const value = Number(amount);
      if (!Number.isFinite(value) || value <= 0 || value > 1000000) throw new Error("Enter a valid amount.");
      const { error } = await getSupabase().rpc("send_demo_transfer", { recipient_handle: recipient.trim().toLowerCase(), transfer_amount: value, transfer_note: note.trim(), request_id: crypto.randomUUID() });
      if (error) throw error;
      setSuccess("Demo transfer completed."); setRecipient(""); setNote(""); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Transfer failed."); }
    finally { setBusy(false); }
  }

  async function signOut() { await getSupabase().auth.signOut(); window.location.href = "/"; }

  if (loading) return <main className="mx-auto max-w-5xl px-6 py-20 text-slate-500">Loading your Cent account…</main>;

  return <main className="mx-auto max-w-5xl px-5 py-10 sm:px-6">
    <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-blue-600">Cent account</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Your dashboard</h1><p className="mt-1 text-sm text-slate-500">{email} · @{handle}</p></div><button onClick={signOut} className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50">Sign out</button></div>
    <div className="mt-8 grid gap-5 md:grid-cols-[1.1fr_.9fr]">
      <section className="rounded-3xl bg-slate-950 p-7 text-white shadow-xl"><p className="text-sm text-slate-300">Demo wallet balance</p><p className="mt-3 text-4xl font-semibold tracking-tight">{wallet ? new Intl.NumberFormat("en-IN",{style:"currency",currency:wallet.currency}).format(Number(wallet.balance)) : "—"}</p><div className="mt-7 flex items-center justify-between border-t border-white/15 pt-4 text-xs text-slate-400"><span>Wallet currency · {wallet?.currency ?? "INR"}</span><span>Sandbox only</span></div></section>
      <section className="rounded-3xl border border-blue-100 bg-blue-50/70 p-7"><p className="text-sm font-semibold text-blue-900">Your Cent handle</p><p className="mt-2 text-3xl font-semibold text-slate-950">@{handle}</p><p className="mt-2 text-sm leading-6 text-slate-600">Share this handle with another registered Cent demo user to receive a sandbox transfer.</p></section>
    </div>
    <div className="mt-7 grid gap-6 md:grid-cols-2">
      <section className="rounded-3xl border border-slate-200 bg-white p-6"><h2 className="text-lg font-semibold text-slate-950">Send a demo transfer</h2><p className="mt-1 text-sm text-slate-500">Moves existing sandbox wallet balance only.</p><form onSubmit={send} className="mt-5 space-y-4">
        <label className="block text-sm font-medium text-slate-700">Recipient handle<input required value={recipient} onChange={e=>setRecipient(e.target.value)} placeholder="friend_handle" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500" /></label>
        <label className="block text-sm font-medium text-slate-700">Amount ({wallet?.currency ?? "INR"})<input required type="number" min="0.01" max="1000000" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500" /></label>
        <label className="block text-sm font-medium text-slate-700">Note (optional)<input maxLength={140} value={note} onChange={e=>setNote(e.target.value)} placeholder="What is it for?" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500" /></label>
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}{success && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{success}</p>}
        <button disabled={busy} className="w-full rounded-full bg-blue-600 py-3.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">{busy ? "Processing…" : "Send demo transfer"}</button>
      </form></section>
      <section className="rounded-3xl border border-slate-200 bg-white p-6"><div className="flex items-center justify-between"><h2 className="text-lg font-semibold text-slate-950">Recent activity</h2><span className="text-xs text-slate-400">Latest 25</span></div>
        {transfers.length === 0 ? <div className="mt-8 rounded-2xl bg-slate-50 p-6 text-center"><p className="font-medium text-slate-700">No transfers yet</p><p className="mt-1 text-sm text-slate-500">Your demo activity will appear here.</p></div> : <ul className="mt-4 divide-y divide-slate-100">{transfers.map(t=>{const outgoing=t.sender_id===userId;return <li key={t.id} className="flex items-center justify-between gap-3 py-4"><div className="min-w-0"><p className="truncate text-sm font-semibold text-slate-800">{outgoing ? "Sent to" : "Received from"} @{profiles[outgoing?t.recipient_id:t.sender_id] ?? "Cent user"}</p><p className="mt-1 truncate text-xs text-slate-400">{new Date(t.created_at).toLocaleString()} {t.note ? "· "+t.note : ""}</p></div><p className={outgoing?"shrink-0 text-sm font-semibold text-slate-700":"shrink-0 text-sm font-semibold text-emerald-600"}>{outgoing?"−":"+"}{new Intl.NumberFormat("en-IN",{style:"currency",currency:t.currency}).format(Number(t.amount))}</p></li>})}</ul>}
      </section>
    </div>
    <p className="mt-8 text-center text-xs leading-5 text-slate-400">Cent is currently a sandbox product. Wallet balances are not cash, cannot be withdrawn, and do not represent real funds. <Link href="/" className="text-blue-600 hover:underline">Learn more</Link></p>
  </main>;
}
