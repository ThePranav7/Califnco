import React, { useState } from 'react';
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { formatINR } from '../data/products';
import { CartItem, FirestoreOrder } from '../types';
import { MapAddressPicker } from './MapAddressPicker';
import { ProductImage } from './ProductImage';
import { RazorpayCheckoutModal } from './RazorpayCheckoutModal';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  isDealerPricing: boolean;
  isSignedIn: boolean;
  defaultName: string;
  defaultEmail: string;
  defaultPhone: string;
  onClose: () => void;
  onUpdateQty: (productId: string, qty: number) => void;
  onRemove: (productId: string) => void;
  onSignIn: () => void;
  onPlaceOrder: (payload: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    deliveryAddress: string;
    lat: number;
    lng: number;
    paymentMethod: 'razorpay_test' | 'cod';
    paymentId: string;
    subtotal: number;
    discount: number;
    tax: number;
    total: number;
    orderRole: 'customer' | 'dealer';
  }) => Promise<FirestoreOrder>;
  onViewOrders: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  isDealerPricing,
  isSignedIn,
  defaultName,
  defaultEmail,
  defaultPhone,
  onClose,
  onUpdateQty,
  onRemove,
  onSignIn,
  onPlaceOrder,
  onViewOrders,
}) => {
  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [name, setName] = useState(defaultName);
  const [phone, setPhone] = useState(defaultPhone || '9840123456');
  const [promo, setPromo] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'razorpay_test' | 'cod'>('razorpay_test');
  const [location, setLocation] = useState({
    address: '42 Anna Salai, Saidapet, Chennai 600015',
    lat: 13.0213,
    lng: 80.2231,
  });
  const [rzpOpen, setRzpOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<FirestoreOrder | null>(null);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => {
    const unit = isDealerPricing ? item.product.wholesalePrice : item.product.price;
    return sum + unit * item.qty;
  }, 0);
  const discount = promoApplied ? Math.round(subtotal * 0.05) : 0;
  const tax = Math.round((subtotal - discount) * 0.18);
  const total = subtotal - discount + tax;

  const effectiveName = name.trim() || defaultName || 'Califnco Customer';

  const handleApplyPromo = () => {
    if (promo.trim().toUpperCase() === 'PURE100' || promo.trim().toUpperCase().startsWith('CF-')) {
      setPromoApplied(true);
      setError('');
    } else {
      setError('Use referral code PURE100 for 5% instant savings.');
    }
  };

  const finalizeOrder = async (paymentId: string) => {
    setSubmitting(true);
    setError('');
    try {
      const order = await onPlaceOrder({
        customerName: effectiveName,
        customerEmail: defaultEmail || 'customer@califnco.in',
        customerPhone: phone.trim() || '9840123456',
        deliveryAddress: location.address,
        lat: location.lat,
        lng: location.lng,
        paymentMethod,
        paymentId,
        subtotal,
        discount,
        tax,
        total,
        orderRole: isDealerPricing ? 'dealer' : 'customer',
      });
      setConfirmedOrder(order);
      setStep('success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Order could not be placed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      setError('Please sign in with Google to save your order to Firestore.');
      return;
    }
    if (paymentMethod === 'razorpay_test') {
      setRzpOpen(true);
    } else {
      finalizeOrder(`COD-${Date.now().toString(36).toUpperCase()}`);
    }
  };

  const handleClose = () => {
    setStep('cart');
    setConfirmedOrder(null);
    setError('');
    onClose();
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-sm" onClick={handleClose}>
        <div
          className="w-full max-w-lg bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 h-full flex flex-col shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {step === 'cart' && `Your Cart (${items.reduce((a, b) => a + b.qty, 0)})`}
                {step === 'checkout' && 'Delivery & Payment'}
                {step === 'success' && 'Order Confirmed'}
              </h2>
              {isDealerPricing && step !== 'success' && (
                <p className="text-xs text-sky-700 dark:text-sky-400">Wholesale dealer pricing applied</p>
              )}
            </div>
            <button
              onClick={handleClose}
              aria-label="Close cart"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {step === 'success' && confirmedOrder && (
              <div className="py-6 space-y-5">
                <div className="text-center space-y-2">
                  <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-600 dark:text-emerald-400" />
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                    Order Synced Live
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Your order is now live in Cloud Firestore and visible in the Admin Panel without refresh.
                  </p>
                </div>

                <dl className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2.5 text-sm">
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Order ID</dt>
                    <dd className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                      {confirmedOrder.orderId}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Payment Ref</dt>
                    <dd className="font-mono text-xs text-slate-700 dark:text-slate-300">
                      {confirmedOrder.paymentId}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Total Paid</dt>
                    <dd className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                      {formatINR(confirmedOrder.total)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Alerts Sent</dt>
                    <dd className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      Push · Email · SMS queued
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => {
                      handleClose();
                      onViewOrders();
                    }}
                    className="w-full h-11 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold cursor-pointer"
                  >
                    Open Admin / Live Sync View
                  </button>
                  <button
                    onClick={handleClose}
                    className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm font-medium cursor-pointer"
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            )}

            {step === 'cart' && items.length === 0 && (
              <div className="py-16 text-center space-y-3">
                <ShoppingBag className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-700" />
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Your cart is empty</p>
                <p className="text-xs text-slate-500">Browse 56 water purifiers, dispensers, pumps, filters &amp; spares.</p>
              </div>
            )}

            {step === 'cart' && items.length > 0 && (
              <>
                <div className="divide-y divide-slate-200 dark:divide-slate-800">
                  {items.map(({ product, qty }) => {
                    const unit = isDealerPricing ? product.wholesalePrice : product.price;
                    return (
                      <div key={product.id} className="py-4 flex gap-3.5">
                        <div className="w-20 h-16 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                          <ProductImage src={product.image} alt={product.name} category={product.category} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-semibold text-slate-900 dark:text-white leading-snug line-clamp-2">
                              {product.name}
                            </p>
                            <button
                              onClick={() => onRemove(product.id)}
                              className="text-slate-400 hover:text-red-500 p-1 cursor-pointer"
                              aria-label="Remove item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="mt-2 flex items-center justify-between">
                            <div className="inline-flex items-center border border-slate-200 dark:border-slate-700 rounded-md">
                              <button
                                onClick={() => onUpdateQty(product.id, qty - 1)}
                                className="w-7 h-7 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-8 text-center text-xs font-mono tabular-nums">{qty}</span>
                              <button
                                onClick={() => onUpdateQty(product.id, qty + 1)}
                                className="w-7 h-7 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <span className="text-sm font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                              {formatINR(unit * qty)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Referral / Promo */}
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    Referral Code (try PURE100)
                  </label>
                  <div className="flex gap-2">
                    <input
                      value={promo}
                      onChange={(e) => setPromo(e.target.value)}
                      placeholder="PURE100"
                      className="flex-1 h-9 px-3 text-xs font-mono uppercase rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      className="px-3 h-9 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 cursor-pointer"
                    >
                      {promoApplied ? 'Applied' : 'Apply'}
                    </button>
                  </div>
                </div>
              </>
            )}

            {step === 'checkout' && (
              <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-5">
                {!isSignedIn && (
                  <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 flex items-center justify-between gap-3">
                    <p className="text-xs text-amber-900 dark:text-amber-200">
                      Sign in with Google to persist this order in live Firestore.
                    </p>
                    <button
                      type="button"
                      onClick={onSignIn}
                      className="px-3 py-1.5 text-xs font-semibold bg-amber-600 text-white rounded-md whitespace-nowrap cursor-pointer"
                    >
                      Sign In
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Full Name
                    </label>
                    <input
                      value={effectiveName}
                      onChange={(e) => setName(e.target.value)}
                      required
                      className="w-full h-10 px-3 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Mobile Number
                    </label>
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      className="w-full h-10 px-3 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
                    Pick Delivery Location (OpenStreetMap)
                  </label>
                  <MapAddressPicker
                    address={location.address}
                    lat={location.lat}
                    lng={location.lng}
                    onChange={setLocation}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Payment Method
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('razorpay_test')}
                      className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                        paymentMethod === 'razorpay_test'
                          ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/40'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <p className="text-xs font-semibold text-slate-900 dark:text-white">Razorpay Test Mode</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">Card / UPI / Netbanking</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('cod')}
                      className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                        paymentMethod === 'cod'
                          ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/40'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <p className="text-xs font-semibold text-slate-900 dark:text-white">Cash on Delivery</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">Pay after installation</p>
                    </button>
                  </div>
                </div>
              </form>
            )}

            {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
          </div>

          {/* Footer Summary */}
          {items.length > 0 && step !== 'success' && (
            <div className="p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 space-y-3">
              <dl className="space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <dt>Subtotal</dt>
                  <dd className="font-mono tabular-nums">{formatINR(subtotal)}</dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                    <dt>Referral Discount (5%)</dt>
                    <dd className="font-mono tabular-nums">-{formatINR(discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <dt>GST (18%)</dt>
                  <dd className="font-mono tabular-nums">{formatINR(tax)}</dd>
                </div>
                <div className="flex justify-between text-sm font-bold text-slate-900 dark:text-white pt-1.5 border-t border-slate-200 dark:border-slate-700">
                  <dt>Total</dt>
                  <dd className="font-mono tabular-nums">{formatINR(total)}</dd>
                </div>
              </dl>

              {step === 'cart' ? (
                <button
                  onClick={() => setStep('checkout')}
                  className="w-full h-11 rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-500 dark:text-slate-950 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Proceed to Map &amp; Checkout
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStep('cart')}
                    className="px-4 h-11 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    form="checkout-form"
                    disabled={submitting}
                    className="flex-1 h-11 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {submitting
                      ? 'Saving Order...'
                      : paymentMethod === 'razorpay_test'
                      ? `Pay ${formatINR(total)}`
                      : `Place COD Order · ${formatINR(total)}`}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <RazorpayCheckoutModal
        open={rzpOpen}
        amount={total}
        customerName={effectiveName}
        customerEmail={defaultEmail}
        customerPhone={phone}
        orderRole={isDealerPricing ? 'dealer' : 'customer'}
        onClose={() => setRzpOpen(false)}
        onSuccess={(paymentId) => {
          setRzpOpen(false);
          finalizeOrder(paymentId);
        }}
      />
    </>
  );
};
