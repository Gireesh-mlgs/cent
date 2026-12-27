"use client";

import { useState } from "react";

export default function SendMoneyCard() {
  const [sendAmount, setSendAmount] = useState<number>(1000);
  const [fromCurrency, setFromCurrency] = useState("INR");
  const [toCurrency, setToCurrency] = useState("USD");

  // Illustrative values only. These are not live market rates.
  const rates: Record<string, number> = { "INR-USD": 0.012, "USD-INR": 83 };
  const rateKey = `${fromCurrency}-${toCurrency}`;
  const exchangeRate = rates[rateKey] ?? 1;
  const safeAmount = Number.isFinite(sendAmount) && sendAmount > 0 ? sendAmount : 0;
  const fee = safeAmount * 0.007;
  const amountAfterFee = safeAmount - fee;
  const receiveAmount = safeAmount > 0 ? (amountAfterFee * exchangeRate).toFixed(2) : "0.00";

  return (
    <div className="cw-send-card space-y-6 rounded-[1.6rem] border border-[#e7e7e7] bg-white p-6 shadow-[0_28px_90px_rgba(20,20,20,0.10)] sm:p-8">
      <div className="flex items-start justify-between gap-4">
        <div><p className="text-[10px] font-extrabold tracking-[.2em] text-[#999]">TRANSFER PREVIEW</p><h2 className="mt-2 text-2xl font-semibold tracking-[-.05em] text-[#171717]">Send money</h2><p className="mt-1 text-sm text-[#777]">See the numbers before you move.</p></div>
        <span className="shrink-0 rounded-sm bg-[#f4ffd5] px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[.12em] text-[#44550b]">Demo</span>
      </div>
      <div className="space-y-2">
        <label htmlFor="send-amount" className="text-xs font-semibold text-[#777]">You send</label>
        <div className="flex items-center gap-3 rounded-xl border border-[#e7e7e7] px-4 py-4 transition focus-within:border-[#b8df2c]">
          <input id="send-amount" type="number" min="0" step="0.01" inputMode="decimal" value={sendAmount} onChange={event => setSendAmount(Math.max(0, Number(event.target.value) || 0))} className="min-w-0 w-full bg-transparent text-3xl font-semibold tracking-[-.05em] text-[#171717] outline-none" />
          <select aria-label="Currency you send" value={fromCurrency} onChange={event => setFromCurrency(event.target.value)} className="rounded-lg bg-[#f4f4f4] px-3 py-2 text-sm font-bold text-[#333] outline-none focus:ring-2 focus:ring-[#d4ff36]"><option value="INR">INR</option><option value="USD">USD</option></select>
        </div>
      </div>
      <div className="space-y-2">
        <label htmlFor="receive-amount" className="text-xs font-semibold text-[#777]">Recipient gets (estimate)</label>
        <div className="flex items-center gap-3 rounded-xl border border-[#e7e7e7] bg-[#fafafa] px-4 py-4">
          <input id="receive-amount" type="text" value={receiveAmount} readOnly aria-label="Estimated recipient amount" className="min-w-0 w-full bg-transparent text-3xl font-semibold tracking-[-.05em] text-[#171717] outline-none" />
          <select aria-label="Recipient currency" value={toCurrency} onChange={event => setToCurrency(event.target.value)} className="rounded-lg border border-[#e7e7e7] bg-white px-3 py-2 text-sm font-bold text-[#333] outline-none focus:ring-2 focus:ring-[#d4ff36]"><option value="USD">USD</option><option value="INR">INR</option></select>
        </div>
      </div>
      <div className="space-y-3 border-t border-[#e9e9e9] pt-5 text-sm text-[#777]">
        <div className="flex justify-between gap-4"><span>Estimated transfer fee</span><span className="font-semibold tabular-nums text-[#222]">{fee.toFixed(2)} {fromCurrency}</span></div>
        <div className="flex justify-between gap-4"><span>Illustrative exchange rate</span><span className="font-semibold tabular-nums text-[#222]">1 {fromCurrency} = {exchangeRate} {toCurrency}</span></div>
        <div className="flex justify-between gap-4 border-t border-[#e9e9e9] pt-4 font-bold text-[#171717]"><span>Total amount</span><span className="tabular-nums">{safeAmount.toFixed(2)} {fromCurrency}</span></div>
      </div>
      <div className="space-y-3">
        <button type="button" disabled className="w-full cursor-not-allowed rounded-md bg-[#e8e8e8] py-4 text-xs font-extrabold tracking-wide text-[#777]">TRANSFERS NOT ENABLED YET</button>
        <p className="text-center text-[11px] leading-5 text-[#999]">Sample rates only. This calculator does not initiate a payment.</p>
      </div>
    </div>
  );
}
