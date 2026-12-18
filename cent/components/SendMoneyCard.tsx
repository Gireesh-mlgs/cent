"use client";

import { useState } from "react";

export default function SendMoneyCard() {
  const [sendAmount, setSendAmount] = useState<number>(1000);
  const [fromCurrency, setFromCurrency] = useState("INR");
  const [toCurrency, setToCurrency] = useState("USD");

  // Illustrative values only. These are not live market rates.
  const rates: Record<string, number> = {
    "INR-USD": 0.012,
    "USD-INR": 83,
  };

  const rateKey = `${fromCurrency}-${toCurrency}`;
  const exchangeRate = rates[rateKey] ?? 1;
  const safeAmount = Number.isFinite(sendAmount) && sendAmount > 0 ? sendAmount : 0;
  const fee = safeAmount * 0.007;
  const amountAfterFee = safeAmount - fee;
  const receiveAmount = safeAmount > 0
    ? (amountAfterFee * exchangeRate).toFixed(2)
    : "0.00";

  return (
    <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_24px_80px_rgba(15,23,42,0.08)] sm:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-950">Send money</h2>
          <p className="mt-1 text-sm text-slate-500">Preview your transfer estimate</p>
        </div>
        <span className="shrink-0 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-amber-700">
          Demo
        </span>
      </div>

      <div className="space-y-2">
        <label htmlFor="send-amount" className="text-sm font-medium text-slate-600">You send</label>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-4 transition focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-50">
          <input
            id="send-amount"
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            value={sendAmount}
            onChange={(event) => setSendAmount(Math.max(0, Number(event.target.value) || 0))}
            className="min-w-0 w-full bg-transparent text-3xl font-semibold tracking-tight text-slate-950 outline-none"
          />
          <select
            aria-label="Currency you send"
            value={fromCurrency}
            onChange={(event) => setFromCurrency(event.target.value)}
            className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="INR">INR</option>
            <option value="USD">USD</option>
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="receive-amount" className="text-sm font-medium text-slate-600">Recipient gets</label>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
          <input
            id="receive-amount"
            type="text"
            value={receiveAmount}
            readOnly
            aria-label="Estimated recipient amount"
            className="min-w-0 w-full bg-transparent text-3xl font-semibold tracking-tight text-slate-900 outline-none"
          />
          <select
            aria-label="Recipient currency"
            value={toCurrency}
            onChange={(event) => setToCurrency(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="USD">USD</option>
            <option value="INR">INR</option>
          </select>
        </div>
      </div>

      <div className="space-y-3 border-t border-slate-200 pt-5 text-sm text-slate-600">
        <div className="flex justify-between gap-4">
          <span>Estimated transfer fee</span>
          <span className="font-medium tabular-nums text-slate-900">{fee.toFixed(2)} {fromCurrency}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span>Illustrative exchange rate</span>
          <span className="font-medium tabular-nums text-slate-900">1 {fromCurrency} = {exchangeRate} {toCurrency}</span>
        </div>
        <div className="flex justify-between gap-4 border-t border-slate-200 pt-4 font-semibold text-slate-950">
          <span>Total amount</span>
          <span className="tabular-nums">{safeAmount.toFixed(2)} {fromCurrency}</span>
        </div>
      </div>

      <div className="space-y-3">
        <button
          type="button"
          disabled
          className="w-full cursor-not-allowed rounded-full bg-slate-200 py-4 text-sm font-semibold text-slate-500"
        >
          Transfers not enabled yet
        </button>
        <p className="text-center text-xs leading-5 text-slate-500">
          This is a demonstration calculator using sample rates. It does not initiate a payment.
        </p>
      </div>
    </div>
  );
}
