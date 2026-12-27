import Link from "next/link";
import Image from "next/image";

export default function Navbar() {
  return <header className="cw-header"><div className="cw-header-inner cw-container">
    <Link href="/" className="cw-brand" aria-label="Cent home"><Image src="/cent-mark.svg" alt="" width={32} height={32} priority/><span>cent</span></Link>
    <nav className="cw-nav" aria-label="Main navigation"><Link href="/#overview">Overview</Link><Link href="/#features">Features</Link><Link href="/#transfer">Transfer</Link><Link href="/#faq">FAQ</Link></nav>
    <div className="cw-header-actions"><Link className="cw-header-signin" href="/login">Sign in</Link><Link className="cw-btn cw-btn-outline cw-header-cta" href="/login">Start for free</Link></div>
  </div></header>;
}
