import React, { useState } from 'react';
import { Calendar, CheckCircle2, Wrench } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { ServiceTicket } from '../types';

interface ServiceViewProps {
  isSignedIn: boolean;
  defaultName: string;
  defaultPhone: string;
  tickets: ServiceTicket[];
  onSignIn: () => void;
  onCreateTicket: (payload: {
    customerName: string;
    customerPhone: string;
    serviceType: ServiceTicket['serviceType'];
    productName: string;
    preferredDate: string;
    timeSlot: string;
    address: string;
    notes: string;
  }) => Promise<void>;
}

export const ServiceView: React.FC<ServiceViewProps> = ({
  isSignedIn,
  defaultName,
  defaultPhone,
  tickets,
  onSignIn,
  onCreateTicket,
}) => {
  const [customerName, setCustomerName] = useState(defaultName);
  const [customerPhone, setCustomerPhone] = useState(defaultPhone || '9840123456');
  const [serviceType, setServiceType] = useState<ServiceTicket['serviceType']>('installation');
  const [productName, setProductName] = useState(PRODUCTS[0].name);
  const [preferredDate, setPreferredDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [timeSlot, setTimeSlot] = useState('10:00 AM - 12:30 PM');
  const [address, setAddress] = useState('42 Anna Salai, Saidapet, Chennai 600015');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      onSignIn();
      return;
    }
    setSubmitting(true);
    setError('');
    setSaved(false);
    try {
      await onCreateTicket({
        customerName: customerName.trim() || defaultName || 'Califnco Customer',
        customerPhone: customerPhone.trim(),
        serviceType,
        productName,
        preferredDate,
        timeSlot,
        address: address.trim(),
        notes: notes.trim(),
      });
      setSaved(true);
      setNotes('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not book service.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 pb-16 pt-6">
      <div className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-6">
        <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
          Certified Technician Support · Live Service Desk
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Service &amp; Installation Booking
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          Schedule installation, annual maintenance (AMC), RO membrane changes, or leak repair. Tickets sync live with the Admin Service Desk.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4"
        >
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { id: 'installation', label: 'Installation' },
                { id: 'filter_change', label: 'Filter Change' },
                { id: 'amc', label: 'AMC Care' },
                { id: 'repair', label: 'Repair / Leak' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setServiceType(opt.id)}
                className={`py-2.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  serviceType === opt.id
                    ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Name
              </label>
              <input
                value={customerName || defaultName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
                className="w-full h-10 px-3 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Phone
              </label>
              <input
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                required
                className="w-full h-10 px-3 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Purifier / Product Model
            </label>
            <select
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              className="w-full h-10 px-3 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            >
              {PRODUCTS.slice(0, 24).map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Preferred Date
              </label>
              <input
                type="date"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                required
                className="w-full h-10 px-3 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Time Slot
              </label>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full h-10 px-3 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                <option>10:00 AM - 12:30 PM</option>
                <option>12:30 PM - 03:00 PM</option>
                <option>03:00 PM - 06:00 PM</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Address
            </label>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
              className="w-full h-10 px-3 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Issue / Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Check TDS reading or low output flow"
              className="w-full p-3 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          {saved && (
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Service ticket booked &amp; synced to Admin Desk.
            </p>
          )}
          {error && <p className="text-xs text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-11 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
          >
            {isSignedIn ? (submitting ? 'Booking...' : 'Confirm Service Visit') : 'Sign In to Book Service'}
          </button>
        </form>

        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center gap-2">
            <Wrench className="w-4 h-4 text-sky-700 dark:text-sky-400" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Your Service Requests ({tickets.length})
            </h2>
          </div>

          {tickets.length === 0 ? (
            <div className="p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-2 text-xs text-slate-500">
              <Calendar className="w-6 h-6 mx-auto text-slate-400" />
              <p>No scheduled visits yet. Book your first technician slot on the left.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {tickets.map((t) => (
                <div
                  key={t.ticketId}
                  className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-semibold text-slate-900 dark:text-white">
                      {t.ticketId}
                    </span>
                    <span className="uppercase font-semibold text-sky-700 dark:text-sky-400">
                      {t.status}
                    </span>
                  </div>
                  <p className="font-medium text-slate-900 dark:text-white capitalize">
                    {t.serviceType.replace('_', ' ')} — {t.productName}
                  </p>
                  <p className="text-slate-500">
                    {t.preferredDate} · {t.timeSlot} · {t.address}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
