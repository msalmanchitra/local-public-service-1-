import { useState, useEffect } from 'react';
import {
  Zap,
  Flame,
  Droplets,
  Building2,
  ArrowRight,
  ArrowLeft,
  CreditCard,
  Smartphone,
  QrCode,
  CheckCircle2,
  Printer,
  Share2,
  Loader2,
  Receipt,
  ShieldCheck,
  Plus
} from 'lucide-react';
import QRCodeSVG from './QRCodeSVG';
import { api } from '../api';

const UTILITIES = [
  {
    id: 'electricity',
    name: 'Electricity Bill',
    providers: ['K-Electric (KE)', 'LESCO', 'MEPCO', 'IESCO', 'WAPDA'],
    icon: Zap,
    color: 'text-amber-600 bg-amber-50 border-amber-200',
    placeholder: 'e.g., 0400012345678'
  },
  {
    id: 'gas',
    name: 'Gas Bill',
    providers: ['SSGC (Sui Southern)', 'SNGPL (Sui Northern)'],
    icon: Flame,
    color: 'text-orange-600 bg-orange-50 border-orange-200',
    placeholder: 'e.g., 5512904811'
  },
  {
    id: 'water',
    name: 'Water & Sewerage',
    providers: ['KW&SC', 'WASA Lahore', 'WASA Rawalpindi', 'Municipal Water'],
    icon: Droplets,
    color: 'text-sky-600 bg-sky-50 border-sky-200',
    placeholder: 'e.g., W-3019442'
  },
  {
    id: 'tax',
    name: 'Property & Local Tax',
    providers: ['Municipal Property Tax', 'Excise & Taxation', 'Trade License Fee'],
    icon: Building2,
    color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
    placeholder: 'e.g., TAX-2026-441'
  }
];

const PAYMENT_METHODS = [
  { id: 'jazzcash', label: 'JazzCash', icon: Smartphone },
  { id: 'easypaisa', label: 'Easypaisa', icon: Smartphone },
  { id: 'raast', label: 'Raast QR', icon: QrCode },
  { id: 'card', label: 'Debit / Credit Card', icon: CreditCard }
];

export default function BillPaymentSection({ onNotify }) {
  const [step, setStep] = useState(1); // 1: Enter Bill, 2: Review & Pay, 3: Receipt
  const [selectedUtility, setSelectedUtility] = useState(UTILITIES[0]);
  const [provider, setProvider] = useState(UTILITIES[0].providers[0]);
  const [consumerId, setConsumerId] = useState('');
  const [consumerName, setConsumerName] = useState('');
  const [amount, setAmount] = useState('');

  const [paymentMethod, setPaymentMethod] = useState('jazzcash');
  const [accountInput, setAccountInput] = useState('');
  const [processingPay, setProcessingPay] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const [paidHistory, setPaidHistory] = useState([]);

  useEffect(() => {
    let active = true;
    api.getPaidBills()
      .then((bills) => {
        if (active && Array.isArray(bills)) setPaidHistory(bills);
      })
      .catch((error) => {
        if (active) onNotify?.(`Could not load paid bill history: ${error.message}`);
      });
    return () => {
      active = false;
    };
  }, [onNotify]);

  const handleUtilitySelect = (util) => {
    setSelectedUtility(util);
    setProvider(util.providers[0]);
  };

  const handleProceedToPay = (e) => {
    e.preventDefault();
    if (!consumerId.trim() || !amount || Number(amount) <= 0) {
      onNotify?.('Please enter a valid Consumer Number and Amount');
      return;
    }
    setStep(2);
  };

  const handleCompletePayment = async (e) => {
    e.preventDefault();
    if (paymentMethod !== 'raast' && !accountInput.trim()) {
      onNotify?.('Please enter your mobile wallet or card number');
      return;
    }

    setProcessingPay(true);
    const txnId = `TXN-${Math.floor(100000 + Math.random() * 900000)}`;
    const newReceipt = {
        txnId,
        utilityName: selectedUtility.name,
        provider,
        consumerId: consumerId.trim().toUpperCase(),
        consumerName: consumerName.trim() || 'Valued Citizen',
        amount: Number(amount),
        method: PAYMENT_METHODS.find((m) => m.id === paymentMethod)?.label || 'Online',
        paidAt: new Date().toLocaleString()
    };
    try {
      await new Promise((resolve) => setTimeout(resolve, 700));
      const savedReceipt = await api.payBill(newReceipt);
      const receiptToShow = savedReceipt && typeof savedReceipt === 'object'
        ? { ...newReceipt, ...savedReceipt }
        : newReceipt;
      setReceipt(receiptToShow);
      setPaidHistory((prev) => [receiptToShow, ...prev]);
      setProcessingPay(false);
      setAccountInput('');
      setStep(3);
      onNotify?.(`Payment successful! Receipt ${receiptToShow.txnId} ready.`);
    } catch (error) {
      setProcessingPay(false);
      onNotify?.(`Could not process bill payment: ${error.message}`);
    }
  };

  const handleReset = () => {
    setConsumerId('');
    setConsumerName('');
    setAmount('');
    setReceipt(null);
    setStep(1);
  };

  return (
    <section id="bills" className="py-14 px-4 sm:px-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200 mb-3">
          <Receipt className="w-3.5 h-3.5" />
          <span>24/7 Digital Bill & Tax Counter</span>
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Pay Electricity, Gas, Water & Tax Bills
        </h2>
        <p className="text-slate-600 mt-1.5 text-sm sm:text-base max-w-2xl mx-auto">
          Select your service, enter your consumer number and amount, pay via wallet or card, and get an instant QR receipt.
        </p>
      </div>

      {/* 3-Step Progress Bar */}
      <div className="max-w-2xl mx-auto mb-8 grid grid-cols-3 gap-2">
        {[
          { num: 1, label: '1. Bill Details' },
          { num: 2, label: '2. Pay Now' },
          { num: 3, label: '3. QR Receipt' }
        ].map((s) => (
          <div
            key={s.num}
            className={`py-2.5 px-3 rounded-xl text-center text-xs font-bold border transition ${
              step === s.num
                ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                : step > s.num
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-white text-slate-400 border-slate-200'
            }`}
          >
            {s.label}
          </div>
        ))}
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
        {step === 1 && (
          <form onSubmit={handleProceedToPay} className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-3">
                Select Bill / Tax Category
              </label>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {UTILITIES.map((util) => {
                  const Icon = util.icon;
                  const active = selectedUtility.id === util.id;
                  return (
                    <button
                      key={util.id}
                      type="button"
                      onClick={() => handleUtilitySelect(util)}
                      className={`p-4 rounded-2xl border text-left transition flex items-center gap-3 cursor-pointer ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                          : 'bg-slate-50/70 text-slate-700 border-slate-200 hover:border-emerald-300'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                          active ? 'bg-white/10 text-emerald-400 border-white/15' : util.color
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="font-bold text-xs sm:text-sm leading-tight">{util.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Company / Department
                </label>
                <select
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {selectedUtility.providers.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Consumer / Reference Number *
                </label>
                <input
                  type="text"
                  required
                  value={consumerId}
                  onChange={(e) => setConsumerId(e.target.value)}
                  placeholder={selectedUtility.placeholder}
                  className="w-full px-3.5 py-3 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Consumer Name (Optional)
                </label>
                <input
                  type="text"
                  value={consumerName}
                  onChange={(e) => setConsumerName(e.target.value)}
                  placeholder="e.g., Ali Ahmed"
                  className="w-full px-3.5 py-3 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Bill / Tax Amount (PKR) *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="e.g., 4500"
                  className="w-full px-3.5 py-3 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                <span>Proceed to Payment</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {step === 2 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Summary */}
            <div className="lg:col-span-6 bg-slate-50 rounded-2xl p-6 border border-slate-200 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-4">
                  <div>
                    <div className="text-xs font-semibold text-slate-500">{selectedUtility.name}</div>
                    <h3 className="text-lg font-extrabold text-slate-900">{provider}</h3>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                    Ready to Pay
                  </span>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Consumer Name</span>
                    <span className="font-semibold text-slate-900">{consumerName.trim() || 'Valued Citizen'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Consumer / Ref #</span>
                    <span className="font-mono font-bold text-slate-900">{consumerId.trim().toUpperCase()}</span>
                  </div>
                  <div className="flex justify-between pt-3 border-t border-slate-200">
                    <span className="font-bold text-slate-700">Total Payable</span>
                    <span className="text-2xl font-black text-emerald-700">
                      PKR {Number(amount).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep(1)}
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Edit Bill Details</span>
              </button>
            </div>

            {/* Payment Method */}
            <form onSubmit={handleCompletePayment} className="lg:col-span-6 space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-2.5">
                  Choose Payment Method
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {PAYMENT_METHODS.map((m) => {
                    const MIcon = m.icon;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPaymentMethod(m.id)}
                        className={`px-3.5 py-3 rounded-xl border text-xs font-semibold flex items-center gap-2 cursor-pointer transition ${
                          paymentMethod === m.id
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300'
                        }`}
                      >
                        <MIcon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {paymentMethod === 'raast' ? (
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex items-center gap-4">
                  <QRCodeSVG value={`RAAST|${consumerId}|PKR${amount}`} size={80} />
                  <div className="text-xs text-slate-600">
                    <div className="font-bold text-slate-900 mb-0.5">Scan with any Banking App</div>
                    <div>After scanning, click the Pay button below to generate your receipt.</div>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {paymentMethod === 'card' ? 'Card Number (Last 4 Digits)' : 'Mobile Wallet Account Number'}
                  </label>
                  <input
                    type="text"
                    required
                    value={accountInput}
                    onChange={(e) => setAccountInput(e.target.value)}
                    placeholder={paymentMethod === 'card' ? 'e.g., 4242' : 'e.g., 0300-1234567'}
                    className="w-full px-3.5 py-3 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={processingPay}
                className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {processingPay ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                <span>
                  {processingPay
                    ? 'Processing Payment...'
                    : `Pay PKR ${Number(amount).toLocaleString()} Now`}
                </span>
              </button>
            </form>
          </div>
        )}

        {step === 3 && receipt && (
          <div className="max-w-lg mx-auto text-center py-2">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h3 className="text-2xl font-extrabold text-slate-900">Bill Paid Successfully!</h3>
            <p className="text-xs text-slate-500 mt-1">
              Transaction ID: <span className="font-mono font-bold text-slate-800">{receipt.txnId}</span> • {receipt.paidAt}
            </p>

            <div className="mt-6 bg-slate-50 rounded-2xl p-5 border border-slate-200 flex flex-col items-center">
              <QRCodeSVG
                value={`PAID|${receipt.txnId}|${receipt.consumerId}|PKR${receipt.amount}`}
                size={116}
              />
              <div className="w-full mt-4 pt-4 border-t border-slate-200 space-y-2 text-xs text-left">
                <div className="flex justify-between">
                  <span className="text-slate-500">Service / Provider:</span>
                  <span className="font-semibold text-slate-900">{receipt.provider}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Consumer #:</span>
                  <span className="font-mono font-bold text-slate-900">{receipt.consumerId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Paid By:</span>
                  <span className="font-semibold text-slate-900">{receipt.consumerName} ({receipt.method})</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-200 text-sm">
                  <span className="font-bold text-slate-700">Amount Paid:</span>
                  <span className="font-black text-emerald-700">PKR {receipt.amount.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / Save PDF</span>
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Paid Receipt (${receipt.txnId}): ${receipt.provider} | Consumer: ${receipt.consumerId} | Amount: PKR ${receipt.amount}`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold hover:bg-emerald-100"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Pay Another Bill</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Recent Paid Bills History */}
      {paidHistory.length > 0 && (
        <div className="mt-8 bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-base font-bold text-slate-900 mb-4">My Paid Bills History</h3>
          <div className="space-y-2.5">
            {paidHistory.slice(0, 5).map((item) => (
              <div
                key={item.txnId}
                className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs"
              >
                <div>
                  <div className="font-bold text-slate-900">
                    {item.provider} — <span className="font-mono">{item.consumerId}</span>
                  </div>
                  <div className="text-slate-500 mt-0.5">
                    {item.txnId} • {item.method} • {item.paidAt}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-emerald-700">
                    PKR {item.amount.toLocaleString()}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setReceipt(item);
                      setStep(3);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer"
                  >
                    View Receipt
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}