import React, { useState } from 'react';
import {
  Bell,
  Check,
  Copy,
  Gift,
  LogOut,
  Mail,
  MessageSquare,
  Moon,
  Package,
  Sun,
} from 'lucide-react';
import { formatINR } from '../data/products';
import { AppNotification, FirestoreOrder, UserProfile } from '../types';

interface ProfileViewProps {
  profile: UserProfile | null;
  darkMode: boolean;
  onToggleDark: () => void;
  orders: FirestoreOrder[];
  notifications: AppNotification[];
  onSignIn: () => void;
  onSignOut: () => void;
  onMarkNotifRead: (notifId: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  darkMode,
  onToggleDark,
  orders,
  notifications,
  onSignIn,
  onSignOut,
  onMarkNotifRead,
}) => {
  const [copied, setCopied] = useState(false);

  const referralCode = profile?.referralCode || 'PURE100';

  const handleCopy = () => {
    navigator.clipboard?.writeText(referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-8 pb-16 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="space-y-1">
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
            Account, Alerts &amp; Referrals
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {profile ? profile.displayName : 'Customer Profile'}
          </h1>
          {profile && (
            <p className="text-xs text-slate-500 font-mono">
              {profile.email} · role: {profile.role}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onToggleDark}
            className="inline-flex items-center gap-1.5 px-3.5 h-10 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            {darkMode ? 'Light Mode' : 'Dark Mode'}
          </button>

          {profile ? (
            <button
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-3.5 h-10 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:text-red-600 cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          ) : (
            <button
              onClick={onSignIn}
              className="px-4 h-10 text-xs font-semibold rounded-lg bg-sky-700 text-white cursor-pointer"
            >
              Sign In with Google
            </button>
          )}
        </div>
      </div>

      {/* Referral Card (Bonus +5 pts) */}
      <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Gift className="w-6 h-6 text-sky-700 dark:text-sky-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Refer Friends, Save 5% Together
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Share your code or apply <span className="font-mono font-semibold">PURE100</span> inside the cart checkout drawer.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 font-mono text-sm font-bold text-slate-900 dark:text-white tracking-wider">
            {referralCode}
          </span>
          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-700 text-white text-xs font-semibold cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </section>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Notifications Center (Push / Email / SMS) */}
        <section className="lg:col-span-6 space-y-3">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-sky-700 dark:text-sky-400" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Push, Email &amp; SMS Alerts ({notifications.length})
            </h2>
          </div>

          {notifications.length === 0 ? (
            <div className="p-8 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500 text-center">
              Place an order or book service to receive live Push (FCM), EmailJS, and TextBee SMS alerts here.
            </div>
          ) : (
            <div className="space-y-2.5">
              {notifications.map((n) => (
                <button
                  key={n.notifId}
                  onClick={() => !n.read && onMarkNotifRead(n.notifId)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    n.read
                      ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 opacity-75'
                      : 'bg-sky-50/60 dark:bg-sky-950/30 border-sky-200 dark:border-sky-800/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] mb-1">
                    <span className="inline-flex items-center gap-1 uppercase font-semibold text-sky-700 dark:text-sky-400">
                      {n.channel === 'email' && <Mail className="w-3 h-3" />}
                      {n.channel === 'sms' && <MessageSquare className="w-3 h-3" />}
                      {n.channel === 'push' && <Bell className="w-3 h-3" />}
                      {n.channel}
                    </span>
                    <span className="font-mono text-slate-400">{n.orderId || 'Alert'}</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">{n.title}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{n.body}</p>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Order History */}
        <section className="lg:col-span-6 space-y-3">
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4 text-sky-700 dark:text-sky-400" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Order History ({orders.length})
            </h2>
          </div>

          {orders.length === 0 ? (
            <div className="p-8 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500 text-center">
              No orders placed yet.
            </div>
          ) : (
            <div className="space-y-2.5">
              {orders.map((o) => (
                <div
                  key={o.orderId}
                  className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-semibold text-slate-900 dark:text-white">
                      {o.orderId}
                    </span>
                    <span className="uppercase font-semibold text-sky-700 dark:text-sky-400">
                      {o.status}
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400">
                    {o.itemCount} item(s) · {o.deliveryAddress}
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-mono text-[11px] text-slate-400">{o.paymentId}</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                      {formatINR(o.total)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
