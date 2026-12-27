import Link from "next/link";
import SendMoneyCard from "../components/SendMoneyCard";

const highlights = [
  "Clear fee breakdown",
  "Currency conversion preview",
  "Simple transfer experience",
];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50">
      <section className="mx-auto grid max-w-6xl items-center gap-14 px-6 py-16 md:grid-cols-2 md:py-24">
        <div className="max-w-xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold tracking-wide text-blue-700">
            INTERNATIONAL TRANSFERS, SIMPLIFIED
          </div>
          <h1 className="mb-6 text-5xl font-semibold leading-[1.08] tracking-tight text-slate-950 sm:text-6xl">
            Money moves.
            <span className="block text-blue-600">Borders don’t.</span>
          </h1>
          <p className="mb-8 max-w-lg text-lg leading-8 text-slate-600">
            A clearer way to explore international transfers. See an estimated
            conversion and fee breakdown before the transfer experience goes live.
          </p>
          <div className="mb-9 flex flex-wrap gap-2">
            {highlights.map((item) => (
              <span key={item} className="rounded-full border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600">
                {item}
              </span>
            ))}
          </div>
          <Link
            href="/send-money"
            className="inline-flex items-center rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            Create your Cent account
            <span aria-hidden="true" className="ml-2">→</span>
          </Link>
          <p className="mt-5 text-xs leading-5 text-slate-500">
            Sandbox only. Demo balances are not cash and no real-money payments are processed.
          </p>
        </div>

        <div id="calculator" className="relative">
          <div className="absolute -inset-5 rounded-[2rem] bg-blue-100/60 blur-2xl" aria-hidden="true" />
          <div className="relative">
            <SendMoneyCard />
          </div>
        </div>
      </section>

      <section id="help" className="border-t border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-12 md:grid-cols-3">
          <div>
            <p className="text-sm font-semibold text-slate-900">01 · Enter</p>
            <p className="mt-2 text-sm leading-6 text-slate-500">Create your account and choose a public Cent handle.</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">02 · Review</p>
            <p className="mt-2 text-sm leading-6 text-slate-500">See your persistent sandbox wallet and account details.</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">03 · Stay tuned</p>
            <p className="mt-2 text-sm leading-6 text-slate-500">Send demo transfers only from existing sandbox balances. Real-money payments are not enabled.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
