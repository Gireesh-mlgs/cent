import Image from "next/image";
import Link from "next/link";
import SendMoneyCard from "../components/SendMoneyCard";

const steps = [
  { number: "01", title: "Create your account", body: "Set up your Cent profile and choose a handle people can use to find you." },
  { number: "02", title: "Review the details", body: "See the amount, fee estimate and conversion preview before taking the next step." },
  { number: "03", title: "Move with clarity", body: "Explore the sandbox wallet and demo transfers while real-money payments remain disabled." },
];
const features = [
  { title: "Clarity first", body: "Understand the amount, fee estimate and recipient total before you continue." },
  { title: "A simple identity", body: "Your Cent handle makes it easier to find another registered demo user." },
  { title: "Built with care", body: "Account access is protected by Supabase authentication and database policies." },
];

function ArrowMark() {
  return <svg aria-hidden="true" viewBox="0 0 16 16" className="ml-3 inline h-3.5 w-3.5" fill="none"><path d="M3 13 13 3M5 3h8v8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

export default function Home() {
  return (
    <main className="overflow-hidden bg-white">
      <section className="relative mx-auto grid max-w-6xl items-center gap-14 px-6 pb-20 pt-16 md:grid-cols-[1.02fr_.98fr] md:gap-10 md:pb-28 md:pt-24">
        <div aria-hidden="true" className="pointer-events-none absolute -left-44 top-12 h-[420px] w-[420px] rounded-full bg-[#d4ff36]/20 blur-[100px]" />
        <div className="relative z-10 max-w-xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-sm border border-[#e5f2b5] bg-[#f7ffdf] px-3 py-2 text-[10px] font-extrabold tracking-[.18em] text-[#303b0c]"><span className="h-2 w-2 rounded-full bg-[#b8df2c]" />INTERNATIONAL TRANSFERS, REIMAGINED</div>
          <h1 className="text-[clamp(3.4rem,7vw,5.8rem)] font-semibold leading-[.98] tracking-[-.075em] text-[#171717]">Money moves.<br /><span className="relative inline-block">Borders don’t.<span className="absolute -bottom-1 left-0 -z-0 h-3 w-full bg-[#d4ff36]/80" /></span></h1>
          <p className="mt-8 max-w-lg text-base leading-8 text-[#686868] md:text-lg">A clearer way to explore money transfers. Understand the numbers, know what to expect, and keep every step simple.</p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/login" className="rounded-md bg-[#171717] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#333]">Create your Cent account <ArrowMark /></Link>
            <Link href="#calculator" className="rounded-md border border-[#dedede] px-6 py-4 text-sm font-semibold text-[#171717] transition hover:border-[#171717]">Explore calculator</Link>
          </div>
          <div className="mt-10 flex items-center gap-3 text-xs font-medium text-[#777]"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#f1f1f1]"><svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4" fill="none"><path d="m4.5 10.5 3.5 3.5 7.5-8" stroke="#171717" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg></span>Transparent previews. No hidden payment step.</div>
        </div>
        <div id="calculator" className="relative z-10 mx-auto w-full max-w-[490px] scroll-mt-28">
          <div aria-hidden="true" className="absolute -inset-6 rounded-[2rem] bg-[#d4ff36]/20 blur-3xl" />
          <div className="relative"><SendMoneyCard /></div>
          <p className="mt-4 text-center text-[11px] leading-5 text-[#888]">Illustrative rates only · No payment is initiated</p>
        </div>
      </section>
      <section id="features" className="border-y border-[#e9e9e9] bg-[#fafafa]">
        <div className="mx-auto max-w-6xl px-6 py-16 md:py-20">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-5"><div><p className="text-[10px] font-extrabold tracking-[.2em] text-[#777]">THE CENT PRINCIPLES</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.05em] text-[#171717] md:text-4xl">Built around the details<br className="hidden sm:block" /> that matter.</h2></div><p className="max-w-sm text-sm leading-7 text-[#777]">Good money experiences should feel straightforward, considered and easy to understand.</p></div>
          <div className="grid gap-px overflow-hidden border border-[#e7e7e7] bg-[#e7e7e7] md:grid-cols-3">
            {features.map((feature, index) => <article key={feature.title} className="bg-white p-7 md:p-8"><p className="text-xs font-bold tracking-[.16em] text-[#a0a0a0]">0{index + 1}</p><h3 className="mt-9 text-xl font-semibold tracking-tight text-[#171717]">{feature.title}</h3><p className="mt-3 text-sm leading-7 text-[#777]">{feature.body}</p></article>)}
          </div>
        </div>
      </section>
      <section id="help" className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <div className="grid gap-12 md:grid-cols-[.8fr_1.2fr]"><div><p className="text-[10px] font-extrabold tracking-[.2em] text-[#777]">HOW IT WORKS</p><h2 className="mt-3 text-4xl font-semibold leading-tight tracking-[-.06em] text-[#171717]">A few clear steps.<br />That’s the idea.</h2><Link href="/login" className="mt-8 inline-flex items-center border-b border-[#171717] pb-2 text-sm font-bold text-[#171717]">Get started <ArrowMark /></Link></div>
          <div className="divide-y divide-[#e8e8e8] border-y border-[#e8e8e8]">{steps.map(step => <div key={step.number} className="grid gap-4 py-6 sm:grid-cols-[55px_1fr]"><span className="pt-1 text-xs font-bold tracking-widest text-[#a0a0a0]">{step.number}</span><div><h3 className="text-lg font-semibold text-[#171717]">{step.title}</h3><p className="mt-2 text-sm leading-7 text-[#777]">{step.body}</p></div></div>)}</div>
        </div>
      </section>
      <footer className="bg-[#171717] text-white"><div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-12 sm:flex-row sm:items-end sm:justify-between"><div><div className="flex items-center gap-3"><Image src="/cent-mark.svg" alt="Cent" width={38} height={38}/><p className="text-4xl font-extrabold tracking-[-.08em]">cent<span className="text-[#d4ff36]">.</span></p></div><p className="mt-3 max-w-md text-xs leading-6 text-white/50">A simpler way to understand money movement. Cent is currently a sandbox product; real-money payments are not enabled.</p></div><div className="flex gap-6 text-xs font-semibold text-white/70"><Link href="/login" className="hover:text-[#d4ff36]">Sign in</Link><Link href="/dashboard" className="hover:text-[#d4ff36]">Dashboard</Link></div></div></footer>
    </main>
  );
}
