import React, { useState } from 'react';
import {
  Check,
  Database,
  RefreshCw,
  ShieldAlert,
  X,
} from 'lucide-react';
import { formatINR } from '../data/products';
import { ADMIN_EMAIL, FIREBASE_CONFIG_META } from '../lib/firebase';
import {
  DealerApplication,
  FirestoreOrder,
  OrderStatus,
  ServiceTicket,
} from '../types';

interface AdminViewProps {
  isAdmin: boolean;
  isSignedIn: boolean;
  orders: FirestoreOrder[];
  applications: DealerApplication[];
  tickets: ServiceTicket[];
  onSignIn: () => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  onReviewDealer: (app: DealerApplication, status: 'approved' | 'rejected') => Promise<void>;
  onUpdateTicketStatus: (ticketId: string, status: ServiceTicket['status']) => Promise<void>;
}

const ORDER_STATUSES: OrderStatus[] = ['placed', 'confirmed', 'dispatched', 'delivered', 'cancelled'];
const TICKET_STATUSES: ServiceTicket['status'][] = ['open', 'assigned', 'completed', 'cancelled'];

export const AdminView: React.FC<AdminViewProps> = ({
  isAdmin,
  isSignedIn,
  orders,
  applications,
  tickets,
  onSignIn,
  onUpdateOrderStatus,
  onReviewDealer,
  onUpdateTicketStatus,
}) => {
  const [tab, setTab] = useState<'orders' | 'dealers' | 'service' | 'firestore'>('orders');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const revenue = orders.reduce((acc, o) => acc + (o.status !== 'cancelled' ? o.total : 0), 0);
  const activeOrders = orders.filter((o) => o.status !== 'delivered' && o.status !== 'cancelled').length;
  const pendingDealers = applications.filter((a) => a.status === 'pending').length;
  const openTickets = tickets.filter((t) => t.status === 'open' || t.status === 'assigned').length;
  const inspectedOrder = orders.find((o) => o.orderId === selectedOrderId) || orders[0] || null;

  return (
    <div className="space-y-8 pb-16 pt-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
            Vercel Admin Panel · Live Firestore Listeners
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Operations Console
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Orders, dealer applications, and service tickets appear automatically without refreshing via Cloud Firestore real-time snapshots.
          </p>
        </div>

        <div className="text-xs font-mono text-slate-500 flex items-center gap-2">
          <Database className="w-4 h-4 text-sky-600 dark:text-sky-400" />
          <span>{FIREBASE_CONFIG_META.projectId}</span>
        </div>
      </div>

      {!isSignedIn && (
        <div className="p-5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <p className="font-semibold text-amber-900 dark:text-amber-200">Sign in to inspect live Firestore data</p>
              <p className="text-amber-800 dark:text-amber-300/80">
                Full cross-user Admin Panel access is granted to verified admin ({ADMIN_EMAIL}).
              </p>
            </div>
          </div>
          <button
            onClick={onSignIn}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-amber-600 text-white cursor-pointer"
          >
            Sign In with Google
          </button>
        </div>
      )}

      {isSignedIn && !isAdmin && (
        <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
          Viewing your scoped Firestore records. Sign in as the configured admin email (<span className="font-mono">{ADMIN_EMAIL}</span>) for full cross-customer status controls and dealer approvals.
        </div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500">Order Revenue</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
            {formatINR(revenue)}
          </p>
        </div>
        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500">Active Orders</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
            {activeOrders}
          </p>
        </div>
        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500">Pending Dealers</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
            {pendingDealers}
          </p>
        </div>
        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500">Open Tickets</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
            {openTickets}
          </p>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg overflow-x-auto max-w-full w-fit">
        {(
          [
            { id: 'orders', label: `Orders (${orders.length})` },
            { id: 'dealers', label: `Dealers (${applications.length})` },
            { id: 'service', label: `Service Desk (${tickets.length})` },
            { id: 'firestore', label: 'Firestore Sync Inspector' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              tab === item.id
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Orders Tab */}
      {tab === 'orders' && (
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto bg-white dark:bg-slate-900">
          {orders.length === 0 ? (
            <div className="py-14 text-center space-y-2 text-xs text-slate-500">
              <RefreshCw className="w-6 h-6 mx-auto text-slate-300 dark:text-slate-700" />
              <p className="font-medium text-slate-700 dark:text-slate-300">Listening for live orders</p>
              <p>Place an order from the Catalog or Dealer tab—it appears here immediately without refresh.</p>
            </div>
          ) : (
            <table className="w-full text-xs min-w-[760px]">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="text-left px-4 py-3 font-medium">Order ID</th>
                  <th className="text-left px-4 py-3 font-medium">Buyer / Role</th>
                  <th className="text-left px-4 py-3 font-medium">Location</th>
                  <th className="text-left px-4 py-3 font-medium">Payment</th>
                  <th className="text-right px-4 py-3 font-medium">Total</th>
                  <th className="text-left px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {orders.map((ord) => (
                  <tr
                    key={ord.orderId}
                    onClick={() => setSelectedOrderId(ord.orderId)}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer"
                  >
                    <td className="px-4 py-3 font-mono font-semibold text-slate-900 dark:text-white">
                      {ord.orderId}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900 dark:text-white">{ord.customerName}</p>
                      <p className="text-[11px] text-slate-500">
                        {ord.orderRole === 'dealer' ? 'Dealer Wholesale' : 'Customer'} · {ord.itemCount} items
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400 max-w-[200px] truncate">
                      {ord.deliveryAddress}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-500">
                      {ord.paymentId}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                      {formatINR(ord.total)}
                    </td>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      {isAdmin ? (
                        <select
                          value={ord.status}
                          onChange={(e) => onUpdateOrderStatus(ord.orderId, e.target.value as OrderStatus)}
                          className="h-8 px-2 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="uppercase font-semibold text-sky-700 dark:text-sky-400">
                          {ord.status}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Dealers Tab */}
      {tab === 'dealers' && (
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto bg-white dark:bg-slate-900">
          {applications.length === 0 ? (
            <div className="py-14 text-center text-xs text-slate-500">
              No dealer applications submitted yet.
            </div>
          ) : (
            <table className="w-full text-xs min-w-[700px]">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="text-left px-4 py-3 font-medium">Business</th>
                  <th className="text-left px-4 py-3 font-medium">GST</th>
                  <th className="text-left px-4 py-3 font-medium">City</th>
                  <th className="text-right px-4 py-3 font-medium">Est. Units/mo</th>
                  <th className="text-left px-4 py-3 font-medium">Status</th>
                  <th className="text-right px-4 py-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {applications.map((app) => (
                  <tr key={app.appId}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900 dark:text-white">{app.businessName}</p>
                      <p className="text-[11px] text-slate-500">{app.applicantEmail}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-600 dark:text-slate-400">{app.gstNumber}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{app.city}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">{app.expectedMonthlyUnits}</td>
                    <td className="px-4 py-3 uppercase font-semibold text-sky-700 dark:text-sky-400">
                      {app.status}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {isAdmin && app.status === 'pending' ? (
                        <div className="inline-flex gap-1.5">
                          <button
                            onClick={() => onReviewDealer(app, 'approved')}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" /> Approve
                          </button>
                          <button
                            onClick={() => onReviewDealer(app, 'rejected')}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" /> Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Service Desk Tab */}
      {tab === 'service' && (
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto bg-white dark:bg-slate-900">
          {tickets.length === 0 ? (
            <div className="py-14 text-center text-xs text-slate-500">
              No installation or repair service tickets yet.
            </div>
          ) : (
            <table className="w-full text-xs min-w-[700px]">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="text-left px-4 py-3 font-medium">Ticket ID</th>
                  <th className="text-left px-4 py-3 font-medium">Customer</th>
                  <th className="text-left px-4 py-3 font-medium">Service</th>
                  <th className="text-left px-4 py-3 font-medium">Slot</th>
                  <th className="text-left px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {tickets.map((t) => (
                  <tr key={t.ticketId}>
                    <td className="px-4 py-3 font-mono font-semibold text-slate-900 dark:text-white">
                      {t.ticketId}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900 dark:text-white">{t.customerName}</p>
                      <p className="text-[11px] text-slate-500">{t.customerPhone}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="capitalize font-medium">{t.serviceType.replace('_', ' ')}</p>
                      <p className="text-[11px] text-slate-500">{t.productName}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                      {t.preferredDate} · {t.timeSlot}
                    </td>
                    <td className="px-4 py-3">
                      {isAdmin ? (
                        <select
                          value={t.status}
                          onChange={(e) =>
                            onUpdateTicketStatus(t.ticketId, e.target.value as ServiceTicket['status'])
                          }
                          className="h-8 px-2 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                        >
                          {TICKET_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="uppercase font-semibold text-sky-700 dark:text-sky-400">
                          {t.status}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Firestore Sync Inspector (for mandatory 2:40 recording) */}
      {tab === 'firestore' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Live Database Binding</h3>
            <dl className="space-y-2">
              <div className="flex justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-2">
                <dt className="text-slate-500">Project ID</dt>
                <dd className="font-mono text-slate-900 dark:text-white">{FIREBASE_CONFIG_META.projectId}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-2">
                <dt className="text-slate-500">Database ID</dt>
                <dd className="font-mono text-slate-900 dark:text-white break-all text-right">
                  {FIREBASE_CONFIG_META.databaseId}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-2">
                <dt className="text-slate-500">Collection Path</dt>
                <dd className="font-mono text-sky-700 dark:text-sky-400">
                  orders/{inspectedOrder?.orderId || '{orderId}'}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Active Documents</dt>
                <dd className="font-mono tabular-nums">
                  {orders.length} orders · {applications.length} dealers · {tickets.length} tickets
                </dd>
              </div>
            </dl>
          </div>

          <div className="p-5 rounded-xl bg-slate-950 text-slate-100 border border-slate-800 space-y-2">
            <p className="text-xs font-mono text-sky-400">
              Latest Synced Document JSON
            </p>
            <pre className="text-[11px] font-mono overflow-x-auto max-h-72 leading-relaxed">
              {inspectedOrder
                ? JSON.stringify(inspectedOrder, null, 2)
                : '// Place an order in the Catalog tab to inspect live Firestore payload'}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
