"use client";

import { useState } from "react";
import Link from "next/link";
import SendMoneyCard from "../components/SendMoneyCard";
import AntigravityBackground from "../components/AntigravityBackground";

const faqs = [
  { q: "Can I send real money with Cent?", a: "Not yet. Cent currently supports a sandbox wallet and demo transfers only. No bank rails, card processing or real-money payments are connected." },
  { q: "How do I create a Cent account?", a: "Create an account with your email, password and a unique Cent handle. You may need to confirm your email before signing in." },
  { q: "What is a demo transfer?", a: "A demo transfer moves an existing sandbox wallet balance between registered Cent users. It does not move cash and cannot be withdrawn." },
  { q: "Are exchange rates live?", a: "No. Any conversion figures shown in the calculator are illustrative estimates, not live market quotes or executable payment rates." },
];

function Arrow({ className = "" }: { className?: string }) {
  return <svg aria-hidden="true" viewBox="0 0 20 20" className={className} fill="none"><path d="M4 16 16 4M6 4h10v10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

function CheckMark() {
  return <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4" fill="none"><path d="m4 10 4 4 8-8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

export default function Home() {
  const [openFaq, setOpenFaq] = useState(0);
  return (
    <>
      <AntigravityBackground />
      <div className="cw-app">
        <main>
          <section className="cw-hero cw-container">
            <div className="cw-hero-copy">
              <p className="cw-eyebrow">A CLEARER WAY TO MOVE MONEY</p>
              <h1 className="cw-hero-title">Money moves<br/>with <span>clarity.</span></h1>
              <p className="cw-hero-subtitle">A considered money experience built around clear details, simple transfers and control at every step.</p>
              <div className="cw-actions"><Link href="/login" className="cw-btn cw-btn-primary">Get started <Arrow/></Link><Link href="#overview" className="cw-btn cw-btn-outline">Explore Cent</Link></div>
              <div className="cw-trust-line"><span className="cw-check"><CheckMark/></span>Transparent previews. Sandbox transfers only.</div>
            </div>
            <div className="cw-hero-art" aria-label="Cent transfer interface preview">
              <div className="cw-float-card cw-balance-card"><span className="cw-card-label">CENT WALLET</span><strong>₹ 0.00</strong><span className="cw-card-foot">Sandbox balance · INR</span></div>
              <div className="cw-float-card cw-lime-card"><span className="cw-card-label">TRANSFER PREVIEW</span><strong>₹ 1,000</strong><div className="cw-mini-line"><span></span><span></span><span></span><span></span><span></span><span></span></div><small>Illustrative amount</small></div>
              <div className="cw-float-card cw-activity-card"><div className="cw-card-top"><span>Recent activity</span><span className="cw-live-dot"/></div><div className="cw-activity-row"><i className="cw-avatar">C</i><div><b>Cent transfer</b><small>Sandbox preview</small></div><strong>—</strong></div><div className="cw-activity-row"><i className="cw-avatar cw-avatar-light">₹</i><div><b>Wallet balance</b><small>INR account</small></div><strong>₹ 0</strong></div></div>
              <div className="cw-float-card cw-rate-card"><span>YOUR MONEY, YOUR VIEW</span><b>Clear by design.</b></div>
            </div>
          </section>

          <section id="overview" className="cw-overview cw-container cw-reveal">
            <aside className="cw-side-label"><div className="cw-side-logo">cent</div><div className="cw-side-nav"><span className="active">Wallet overview</span><span>Transfer preview</span><span>Activity</span></div><p>Everything important, in one calm and considered space.</p></aside>
            <div className="cw-overview-main">
              <div className="cw-stats">
                <div><small>WALLET BALANCE</small><strong>₹ 0.00</strong></div>
                <div><small>AVAILABLE CURRENCY</small><strong>INR</strong></div>
                <div><small>PAYMENT STATUS</small><strong className="cw-status">Sandbox</strong></div>
              </div>
              <div className="cw-chart-panel">
                <div className="cw-chart-head"><h2>Money movement, made clear.</h2><span>YOUR CENT SPACE</span></div>
                <div className="cw-chart-sub">A simple view of how your Cent account works.</div>
                <div className="cw-flow">
                  <div className="cw-flow-node"><span className="cw-flow-icon">01</span><b>Your wallet</b><small>Existing sandbox balance</small></div>
                  <div className="cw-flow-connector"><span/></div>
                  <div className="cw-flow-node cw-flow-highlight"><span className="cw-flow-icon">02</span><b>Review details</b><small>Recipient, amount and note</small></div>
                  <div className="cw-flow-connector"><span/></div>
                  <div className="cw-flow-node"><span className="cw-flow-icon">03</span><b>Demo transfer</b><small>Sandbox only</small></div>
                </div>
                <div className="cw-chart-legend"><span><i/>Clear details</span><span><i/>User-controlled</span><span><i/>Sandbox flow</span></div>
              </div>
            </div>
          </section>

          <section id="features" className="cw-growth cw-container cw-reveal">
            <aside className="cw-side-label"><div className="cw-side-logo">cent</div><div className="cw-side-nav"><span className="active">The experience</span><span>Security</span></div></aside>
            <div className="cw-growth-main"><p className="cw-eyebrow">BUILT AROUND WHAT MATTERS</p><h2 className="cw-section-title">Clarity is the<br/>starting point.</h2>
              <div className="cw-benefit-list">
                <div className="cw-benefit"><strong>01</strong><p><b>Know what you’re doing</b><span>Review recipient details, amount and notes before a sandbox transfer.</span></p><Arrow/></div>
                <div className="cw-benefit"><strong>02</strong><p><b>Your own Cent identity</b><span>A unique handle makes it easy for other registered demo users to find you.</span></p><Arrow/></div>
                <div className="cw-benefit"><strong>03</strong><p><b>Account access protected</b><span>Supabase authentication and database policies protect account-level access.</span></p><Arrow/></div>
                <div className="cw-benefit"><strong>04</strong><p><b>No pretend payment rails</b><span>Cent clearly separates sandbox activity from real-world money movement.</span></p><Arrow/></div>
              </div>
            </div>
          </section>

          <section className="cw-promo cw-container cw-reveal">
            <div className="cw-promo-inner"><p className="cw-eyebrow">A MORE CONSIDERED EXPERIENCE</p><h2>Simple by design.<br/>Clear at every step.</h2><div className="cw-promo-grid"><div><i/><h3>Understand the details</h3><p>See the information that matters before continuing.</p></div><div><i/><h3>Built for confidence</h3><p>Account access and data permissions are handled with care.</p></div><div><i/><h3>Honest by default</h3><p>Sandbox functionality is clearly identified. No fake cash balances.</p></div></div></div>
          </section>

          <section id="transfer" className="cw-market cw-container cw-reveal">
            <aside className="cw-side-label"><div className="cw-side-logo">cent</div><div className="cw-side-nav"><span>Wallet overview</span><span className="active">Transfer preview</span><span>Activity</span></div></aside>
            <div className="cw-market-main"><p className="cw-eyebrow">PLAN BEFORE YOU MOVE</p><h2 className="cw-section-title">Transfer preview</h2><p className="cw-market-intro">Explore the calculator and understand the estimated amount, fee and conversion before you continue.</p><SendMoneyCard/><p className="cw-disclaimer">Illustrative rates only. This calculator does not initiate a payment.</p></div>
          </section>

          <section id="about" className="cw-stories cw-container cw-reveal">
            <aside className="cw-side-label"><div className="cw-side-logo">cent</div><div className="cw-side-nav"><span className="active">Our principles</span><span>About Cent</span></div></aside>
            <div className="cw-stories-main"><p className="cw-eyebrow">THE CENT APPROACH</p><h2 className="cw-section-title">Good money tools<br/>should feel simple.</h2><div className="cw-story-grid">
              <article><div className="cw-story-art cw-story-art-one"><span>01</span><b>Clarity<br/>first.</b></div><p>Every step should be easy to understand.</p></article>
              <article><div className="cw-story-art cw-story-art-two"><span>02</span><b>Designed<br/>with care.</b></div><p>Thoughtful details, without unnecessary noise.</p></article>
              <article><div className="cw-story-art cw-story-art-three"><span>03</span><b>Honest<br/>always.</b></div><p>Clear boundaries between demo and real money.</p></article>
              <article><div className="cw-story-art cw-story-art-four"><span>04</span><b>Made for<br/>people.</b></div><p>A simple identity and a straightforward flow.</p></article>
            </div></div>
          </section>

          <section id="faq" className="cw-faq cw-container cw-reveal">
            <aside className="cw-side-label"><div className="cw-side-logo">cent</div><div className="cw-side-nav"><span className="active">FAQ</span></div></aside>
            <div className="cw-faq-main"><p className="cw-eyebrow">NEED A HAND?</p><h2 className="cw-section-title">Good to know.</h2><div className="cw-faq-list">{faqs.map((faq,index)=><div className="cw-faq-item" key={faq.q}><button className="cw-faq-question" onClick={()=>setOpenFaq(openFaq===index?-1:index)} aria-expanded={openFaq===index}><span>{faq.q}</span><b>{openFaq===index?"−":"+"}</b></button>{openFaq===index&&<p className="cw-faq-answer">{faq.a}</p>}</div>)}</div></div>
          </section>
        </main>
        <footer className="cw-footer"><div className="cw-footer-top cw-container"><div className="cw-footer-copy"><p className="cw-eyebrow">CENT</p><h2>Move with<br/>more clarity.</h2><p>Cent is currently a sandbox product. Real-money payments are not enabled.</p></div><div className="cw-footer-links"><div><Link href="/login">Create account</Link><Link href="/login">Sign in</Link><Link href="/dashboard">Dashboard</Link></div><div><Link href="#features">Our approach</Link><Link href="#transfer">Transfer preview</Link><Link href="#faq">Help & FAQ</Link></div></div></div><div className="cw-footer-word">cent</div><div className="cw-footer-bottom cw-container"><span>© {new Date().getFullYear()} Cent</span><span>Sandbox experience · INR</span></div></footer>
      </div>
    </>
  );
}
