import React, { useState } from 'react';
import { Building2, CheckCircle2, Clock, PackageCheck, ShoppingCart } from 'lucide-react';
import { formatINR, PRODUCTS } from '../data/products';
import { DealerApplication, FirestoreOrder, Product, UserProfile } from '../types';

interface DealerViewProps {
  profile: UserProfile | null;
  isAdmin: boolean;
  isSignedIn: boolean;
  applications: DealerApplication[];
  dealerOrders: FirestoreOrder[];
  onSignIn: () => void;
  onApplyDealer: (payload: {
    businessName: string;
    gstNumber: string;
    phone: string;
    city: string;
    expectedMonthlyUnits: number;
  }) => Promise<void>;
  onBulkAddToCart: (entries: { product: Product; qty: number }[]) => void;
}

export const DealerView: React.FC<DealerViewProps> = ({
  profile,
  isAdmin,
  isSignedIn,
  applications,
  dealerOrders,
  onSignIn,
  onApplyDealer,
  onBulkAddToCart,
}) => {
  const [businessName, setBusinessName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [city, setCity] = useState('Chennai');
  const [monthlyUnits, setMonthlyUnits] = useState(15);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');
  const [bulkQty, setBulkQty] = useState<Record<string, number>>({});

  const latestApp = applications[0] || null;
  const approved = isAdmin || profile?.dealerStatus === 'approved' || latestApp?.status === 'approved';
  const pending = !approved && (profile?.dealerStatus === 'pending' || latestApp?.status === 'pending');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      onSignIn();
      return;
    }
    setSubmitting(true);
    setMsg('');
    try {
      await onApplyDealer({
        businessName: businessName.trim(),
        gstNumber: gstNumber.trim().toUpperCase(),
        phone: phone.trim(),
        city: city.trim(),
        expectedMonthlyUnits: Number(monthlyUnits) || 10,
      });
      setMsg('Dealer application submitted. Approve it from the Admin Panel to unlock live wholesale checkout.');
      setBusinessName('');
      setGstNumber('');
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddBulk = () => {
    const selected: { product: Product; qty: number }[] = [];
    for (const p of PRODUCTS) {
      const q = bulkQty[p.id] || 0;
      if (q > 0) {
        selected.push({ product: p, qty: Math.max(q, p.moq) });
      }
    }
    if (selected.length === 0) return;
    onBulkAddToCart(selected);
    setBulkQty({});
  };

  const selectedCount = Object.values(bulkQty).filter((q) => q > 0).length;

  return (
    <div className="space-y-8 pb-16 pt-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
            Role: Dealer · B2B Wholesale Distribution
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Wholesale Dealer Portal
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Approved dealers access all 56 Califnco SKUs at 28%–40% below retail MRP, place GST-billed bulk orders, and track real-time dispatches.
          </p>
        </div>

        <div className="text-xs font-medium">
          {approved ? (
            <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" /> Approved Wholesale Access
            </span>
          ) : pending ? (
            <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
              <Clock className="w-4 h-4" /> Application Pending Admin Approval
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
              <Building2 className="w-4 h-4" /> Partner Enrollment Open
            </span>
          )}
        </div>
      </div>

      {/* Onboarding Form when not approved */}
      {!approved && (
        <section className="grid lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4"
          >
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Apply for Wholesale Dealer Account
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Submissions write directly to Firestore <span className="font-mono">dealerApplications</span> and appear instantly in the Admin Panel for approval.
            </p>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Business Name
                </label>
                <input
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  required
                  placeholder="AquaTech Enterprises"
                  className="w-full h-10 px-3 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  GST Number
                </label>
                <input
                  value={gstNumber}
                  onChange={(e) => setGstNumber(e.target.value)}
                  required
                  placeholder="33AABCU9603R1ZM"
                  className="w-full h-10 px-3 text-sm font-mono uppercase rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Phone
                </label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  placeholder="9840123456"
                  className="w-full h-10 px-3 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  City
                </label>
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                  className="w-full h-10 px-3 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Est. Monthly Units
                </label>
                <input
                  type="number"
                  min={1}
                  value={monthlyUnits}
                  onChange={(e) => setMonthlyUnits(Number(e.target.value))}
                  required
                  className="w-full h-10 px-3 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {msg && <p className="text-xs text-sky-700 dark:text-sky-400">{msg}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              {isSignedIn ? (submitting ? 'Submitting...' : 'Submit Dealer Application') : 'Sign In with Google to Apply'}
            </button>
          </form>

          <div className="lg:col-span-6 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Wholesale Margin Preview (Locked until approved)
            </h3>
            <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500">
                  <tr>
                    <th className="text-left px-4 py-2.5 font-medium">Product</th>
                    <th className="text-right px-4 py-2.5 font-medium">Retail</th>
                    <th className="text-right px-4 py-2.5 font-medium">Wholesale</th>
                    <th className="text-right px-4 py-2.5 font-medium">MOQ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {PRODUCTS.slice(0, 6).map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-slate-100">{p.name}</td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-500">
                        {formatINR(p.price)}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
                        {formatINR(p.wholesalePrice)}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                        {p.moq}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Bulk Order Matrix (unlocked for Approved Dealers & Admin testing) */}
      {approved && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Bulk Wholesale Order Sheet
              </h2>
              <p className="text-xs text-slate-500">
                Enter quantities (MOQ enforced automatically) and push directly to wholesale checkout.
              </p>
            </div>
            <button
              onClick={handleAddBulk}
              disabled={selectedCount === 0}
              className="inline-flex items-center gap-2 px-4 h-10 rounded-lg bg-sky-700 hover:bg-sky-800 disabled:opacity-40 text-white text-xs font-semibold cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              Add Selected ({selectedCount}) to Wholesale Cart
            </button>
          </div>

          <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto bg-white dark:bg-slate-900">
            <table className="w-full text-xs min-w-[700px]">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="text-left px-4 py-3 font-medium">SKU / Model</th>
                  <th className="text-left px-4 py-3 font-medium">Category</th>
                  <th className="text-right px-4 py-3 font-medium">Retail Price</th>
                  <th className="text-right px-4 py-3 font-medium">Dealer Rate</th>
                  <th className="text-right px-4 py-3 font-medium">Margin</th>
                  <th className="text-right px-4 py-3 font-medium">MOQ</th>
                  <th className="text-right px-4 py-3 font-medium">Order Qty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {PRODUCTS.slice(0, 20).map((p) => {
                  const margin = Math.round(((p.price - p.wholesalePrice) / p.price) * 100);
                  return (
                    <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-2.5">
                        <p className="font-semibold text-slate-900 dark:text-white">{p.name}</p>
                        <p className="font-mono text-[11px] text-slate-500">{p.sku}</p>
                      </td>
                      <td className="px-4 py-2.5 text-slate-600 dark:text-slate-400">{p.category}</td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-500">
                        {formatINR(p.price)}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                        {formatINR(p.wholesalePrice)}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                        {margin}%
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-500">
                        {p.moq}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <input
                          type="number"
                          min={0}
                          placeholder="0"
                          value={bulkQty[p.id] || ''}
                          onChange={(e) =>
                            setBulkQty((prev) => ({
                              ...prev,
                              [p.id]: Math.max(0, Number(e.target.value) || 0),
                            }))
                          }
                          className="w-20 h-8 px-2 text-right font-mono rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-slate-500">
            Showing top 20 fast-moving SKUs in quick matrix. All 56 items also reflect wholesale pricing inside the Catalog view.
          </p>
        </section>
      )}

      {/* Wholesale Order History */}
      <section className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <PackageCheck className="w-4 h-4 text-sky-700 dark:text-sky-400" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Wholesale Order History
          </h2>
        </div>

        {dealerOrders.length === 0 ? (
          <p className="text-xs text-slate-500 py-6">
            No wholesale bulk orders placed yet.
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {dealerOrders.map((ord) => (
              <div
                key={ord.orderId}
                className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-semibold text-slate-900 dark:text-white">
                    {ord.orderId}
                  </span>
                  <span className="uppercase font-medium text-sky-700 dark:text-sky-400">
                    {ord.status}
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-400">
                  {ord.itemCount} units · {ord.paymentMethod === 'razorpay_test' ? 'Razorpay' : 'COD'}
                </p>
                <p className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  {formatINR(ord.total)}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
