import Link from "next/link";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-30 w-full border-b border-[#e7e7e7]/90 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-6xl items-center justify-between px-6">
        <Link href="/" aria-label="Cent home" className="text-[27px] font-extrabold tracking-[-0.07em] text-[#171717]">
          cent<span className="ml-0.5 text-[#b8df2c]">.</span>
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-9 text-[13px] font-semibold tracking-wide text-[#666] md:flex">
          <Link href="/send-money" className="hover:text-black">Send money</Link>
          <Link href="/#calculator" className="hover:text-black">Calculator</Link>
          <Link href="/#help" className="hover:text-black">How it works</Link>
        </nav>
        <div className="flex items-center gap-4">
          <Link href="/login" className="hidden text-sm font-semibold text-[#555] hover:text-black sm:block">Sign in</Link>
          <Link href="/login" className="rounded-md bg-[#171717] px-5 py-3 text-xs font-bold tracking-wide text-white transition hover:bg-[#333]">
            Get started <span className="ml-2 text-[#d4ff36]">↗</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
