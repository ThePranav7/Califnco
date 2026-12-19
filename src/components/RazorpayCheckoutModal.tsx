import React, { useState } from 'react';
import { CheckCircle2, CreditCard, Landmark, Lock, Smartphone, X } from 'lucide-react';
import { formatINR } from '../data/products';

interface RazorpayCheckoutModalProps {
  open: boolean;
  amount: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  orderRole: 'customer' | 'dealer';
  onClose: () => void;
  onSuccess: (paymentId: string) => void;
}

export const RazorpayCheckoutModal: React.FC<RazorpayCheckoutModalProps> = ({
  open,
  amount,
  customerName,
  customerEmail,
  customerPhone,
  orderRole,
  onClose,
  onSuccess,
}) => {
  const [method, setMethod] = useState<'card' | 'upi' | 'netbanking'>('card');
  const [cardNumber, setCardNumber] = useState('4111 1111 1111 1111');
  const [expiry, setExpiry] = useState('12/28');
  const [cvv, setCvv] = useState('123');
  const [upiId, setUpiId] = useState('success@razorpay');
  const [bank, setBank] = useState('HDFC Bank');
  const [stage, setStage] = useState<'input' | 'processing' | 'done'>('input');
  const [paymentId, setPaymentId] = useState('');

  if (!open) return null;

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    setStage('processing');
    const generated = `pay_test_${Date.now().toString(36).toUpperCase()}`;
    setTimeout(() => {
      setPaymentId(generated);
      setStage('done');
      setTimeout(() => {
        onSuccess(generated);
        setStage('input');
      }, 900);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        {/* Razorpay Test Header */}
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-sky-300 font-medium">Razorpay Test Mode · Zero KYC</p>
            <p className="text-base font-bold mt-0.5">
              Califnco Pure {orderRole === 'dealer' ? 'Wholesale' : 'Retail'}
            </p>
            <p className="text-xs text-slate-300 mt-0.5">
              {customerEmail || customerPhone || customerName}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xl font-bold font-mono tabular-nums">{formatINR(amount)}</p>
            <button
              onClick={onClose}
              className="mt-1 text-xs text-slate-300 hover:text-white inline-flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" /> Close
            </button>
          </div>
        </div>

        {stage === 'processing' && (
          <div className="p-10 text-center space-y-3">
            <div className="w-10 h-10 mx-auto rounded-full border-2 border-sky-600 border-t-transparent animate-spin" />
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Verifying test payment...
            </p>
            <p className="text-xs text-slate-500">Simulating rzp_test_ gateway webhook</p>
          </div>
        )}

        {stage === 'done' && (
          <div className="p-10 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-600 dark:text-emerald-400" />
            <p className="text-base font-bold text-slate-900 dark:text-white">Payment Captured</p>
            <p className="text-xs font-mono text-slate-500 tabular-nums">{paymentId}</p>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Syncing order to Firestore &amp; Admin Panel...
            </p>
          </div>
        )}

        {stage === 'input' && (
          <form onSubmit={handlePay} className="p-5 space-y-4">
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => setMethod('card')}
                className={`flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  method === 'card'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" /> Card
              </button>
              <button
                type="button"
                onClick={() => setMethod('upi')}
                className={`flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  method === 'upi'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" /> UPI
              </button>
              <button
                type="button"
                onClick={() => setMethod('netbanking')}
                className={`flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  method === 'netbanking'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Landmark className="w-3.5 h-3.5" /> Bank
              </button>
            </div>

            {method === 'card' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Test Card Number
                  </label>
                  <input
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    required
                    className="w-full h-10 px-3 font-mono text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Expiry
                    </label>
                    <input
                      value={expiry}
                      onChange={(e) => setExpiry(e.target.value)}
                      required
                      className="w-full h-10 px-3 font-mono text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      CVV
                    </label>
                    <input
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value)}
                      required
                      className="w-full h-10 px-3 font-mono text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {method === 'upi' && (
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Razorpay Test UPI ID
                </label>
                <input
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  required
                  className="w-full h-10 px-3 font-mono text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            )}

            {method === 'netbanking' && (
              <div className="grid grid-cols-2 gap-2">
                {['HDFC Bank', 'ICICI Bank', 'SBI', 'Axis Bank'].map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setBank(b)}
                    className={`py-2.5 px-3 text-xs font-medium rounded-lg border text-left cursor-pointer ${
                      bank === b
                        ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            )}

            <button
              type="submit"
              className="w-full h-11 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Pay {formatINR(amount)} (Test Mode)
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
              <Lock className="w-3 h-3" />
              <span>Sandbox checkout · No real money charged</span>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
