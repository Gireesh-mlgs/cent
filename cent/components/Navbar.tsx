import Link from "next/link";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-30 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-6">
        <Link href="/" aria-label="Cent home" className="text-2xl font-bold tracking-tight text-slate-950">cent<span className="text-blue-600">.</span></Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
          <Link href="/send-money" className="transition hover:text-blue-600">Send money</Link>
          <Link href="/#calculator" className="transition hover:text-blue-600">Calculator</Link>
          <Link href="/#help" className="transition hover:text-blue-600">How it works</Link>
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/login" className="hidden text-sm font-semibold text-slate-600 hover:text-blue-600 sm:block">Sign in</Link>
          <Link href="/login" className="rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700">Get started</Link>
        </div>
      </div>
    </header>
  );
}
