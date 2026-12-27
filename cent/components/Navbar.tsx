"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

const links = [
  { href: "/#portfolio", label: "Wallet" },
  { href: "/#growth", label: "Features" },
  { href: "/#prices", label: "Availability" },
  { href: "/#faq", label: "FAQ" }
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  return (
    <header className="header max-w-container">
      <div className="header-inner">
        <Link href="/" aria-label="Cent home" className="logo" onClick={() => setMenuOpen(false)}>
          <Image src="/cent-mark.svg" alt="" width={32} height={32} priority />
          <h1>cent</h1>
        </Link>
        <nav className="nav-links" aria-label="Main navigation">
          {links.map((link) => <Link key={link.href} href={link.href}>{link.label}</Link>)}
        </nav>
        <div className="header-actions">
          <Link href="/login" className="btn btn-outline">Start for free</Link>
          <button
            type="button"
            className={`cw-menu-toggle ${menuOpen ? "is-open" : ""}`}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="cw-mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span /><span /><span />
          </button>
        </div>
      </div>
      <nav id="cw-mobile-navigation" className={`cw-mobile-nav ${menuOpen ? "is-open" : ""}`} aria-label="Mobile navigation" aria-hidden={!menuOpen}>
        {links.map((link) => <Link key={link.href} href={link.href} tabIndex={menuOpen ? 0 : -1} onClick={() => setMenuOpen(false)}>{link.label}</Link>)}
        <Link href="/login" tabIndex={menuOpen ? 0 : -1} onClick={() => setMenuOpen(false)}>Create account</Link>
      </nav>
    </header>
  );
}
