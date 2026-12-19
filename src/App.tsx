import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  Building2,
  Home,
  LayoutDashboard,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { AdminView } from './components/AdminView';
import { AutomationView } from './components/AutomationView';
import { CartDrawer } from './components/CartDrawer';
import { CatalogView } from './components/CatalogView';
import { DealerView } from './components/DealerView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ProfileView } from './components/ProfileView';
import { ServiceView } from './components/ServiceView';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isAdminEmail,
  OperationType,
  testConnection,
} from './lib/firebase';
import {
  AppNotification,
  AppView,
  AutomationPost,
  CartItem,
  DealerApplication,
  FirestoreOrder,
  OrderStatus,
  Product,
  ServiceTicket,
  UserProfile,
} from './types';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;
}

export function AppContent() {
  const [view, setView] = useState<AppView>('catalog');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('califnco_theme') === 'dark';
    } catch {
      return false;
    }
  });
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Live Firestore collections
  const [orders, setOrders] = useState<FirestoreOrder[]>([]);
  const [dealerApps, setDealerApps] = useState<DealerApplication[]>([]);
  const [tickets, setTickets] = useState<ServiceTicket[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [automationPosts, setAutomationPosts] = useState<AutomationPost[]>([]);

  const adminAccess = isAdminEmail(user?.email, user?.emailVerified);
  const dealerPricing =
    view === 'dealer' && (adminAccess || profile?.dealerStatus === 'approved');

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 2600);
  }, []);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem('califnco_theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  // Startup Firestore connectivity test
  useEffect(() => {
    testConnection();
  }, []);

  // Auth listener + ensure private user profile doc exists
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      setAuthReady(true);

      if (!fbUser) {
        setProfile(null);
        setOrders([]);
        setDealerApps([]);
        setTickets([]);
        setNotifications([]);
        setAutomationPosts([]);
        return;
      }

      const ref = doc(db, 'users', fbUser.uid);
      try {
        const snap = await getDoc(ref);
        if (snap.exists()) {
          const data = snap.data() as UserProfile;
          setProfile(data);
        } else {
          const newProfile: UserProfile = {
            uid: fbUser.uid,
            email: fbUser.email || 'user@califnco.in',
            displayName: (fbUser.displayName || 'Califnco User').slice(0, 120),
            phone: '',
            role: 'customer',
            dealerStatus: 'none',
            referralCode: `CF-${fbUser.uid.slice(0, 6).toUpperCase()}`,
            rewardCredits: 0,
          };
          await setDoc(ref, {
            ...newProfile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setProfile(newProfile);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${fbUser.uid}`);
      }
    });
    return unsub;
  }, []);

  // Real-time Firestore listeners (strictly scoped to match security rules)
  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid) return;

    const ordersQ = adminAccess
      ? query(collection(db, 'orders'), limit(50))
      : query(collection(db, 'orders'), where('userId', '==', uid), limit(50));

    const appsQ = adminAccess
      ? query(collection(db, 'dealerApplications'), limit(50))
      : query(collection(db, 'dealerApplications'), where('userId', '==', uid), limit(25));

    const ticketsQ = adminAccess
      ? query(collection(db, 'serviceTickets'), limit(50))
      : query(collection(db, 'serviceTickets'), where('userId', '==', uid), limit(50));

    const notifsQ = adminAccess
      ? query(collection(db, 'notifications'), limit(50))
      : query(collection(db, 'notifications'), where('userId', '==', uid), limit(50));

    const postsQ = adminAccess
      ? query(collection(db, 'automationPosts'), limit(50))
      : query(collection(db, 'automationPosts'), where('createdBy', '==', uid), limit(50));

    const sortByCreatedDesc = <T extends { createdAt?: { seconds?: number } | string }>(arr: T[]) =>
      [...arr].sort((a, b) => {
        const ta = typeof a.createdAt === 'object' && a.createdAt?.seconds ? a.createdAt.seconds : 0;
        const tb = typeof b.createdAt === 'object' && b.createdAt?.seconds ? b.createdAt.seconds : 0;
        return tb - ta;
      });

    const u1 = onSnapshot(
      ordersQ,
      (snap) => setOrders(sortByCreatedDesc(snap.docs.map((d) => d.data() as FirestoreOrder))),
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
    );

    const u2 = onSnapshot(
      appsQ,
      (snap) => setDealerApps(sortByCreatedDesc(snap.docs.map((d) => d.data() as DealerApplication))),
      (err) => handleFirestoreError(err, OperationType.LIST, 'dealerApplications')
    );

    const u3 = onSnapshot(
      ticketsQ,
      (snap) => setTickets(sortByCreatedDesc(snap.docs.map((d) => d.data() as ServiceTicket))),
      (err) => handleFirestoreError(err, OperationType.LIST, 'serviceTickets')
    );

    const u4 = onSnapshot(
      notifsQ,
      (snap) => setNotifications(sortByCreatedDesc(snap.docs.map((d) => d.data() as AppNotification))),
      (err) => handleFirestoreError(err, OperationType.LIST, 'notifications')
    );

    const u5 = onSnapshot(
      postsQ,
      (snap) => setAutomationPosts(sortByCreatedDesc(snap.docs.map((d) => d.data() as AutomationPost))),
      (err) => handleFirestoreError(err, OperationType.LIST, 'automationPosts')
    );

    return () => {
      u1();
      u2();
      u3();
      u4();
      u5();
    };
  }, [authReady, uid, adminAccess]);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in with Google');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in cancelled.';
      showToast(msg.slice(0, 80));
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setCart([]);
    showToast('Signed out');
  };

  const addToCart = (product: Product, qty: number) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.product.id === product.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + qty };
        return next;
      }
      return [...prev, { product, qty }];
    });
    showToast(`Added ${qty} × ${product.name}`);
  };

  const handleBulkAdd = (entries: { product: Product; qty: number }[]) => {
    setCart((prev) => {
      const next = [...prev];
      for (const entry of entries) {
        const idx = next.findIndex((i) => i.product.id === entry.product.id);
        if (idx >= 0) next[idx] = { ...next[idx], qty: next[idx].qty + entry.qty };
        else next.push(entry);
      }
      return next;
    });
    setCartOpen(true);
  };

  const updateCartQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => i.product.id !== productId));
      return;
    }
    setCart((prev) => prev.map((i) => (i.product.id === productId ? { ...i, qty } : i)));
  };

  const dispatchNotification = async (
    targetUid: string,
    channel: AppNotification['channel'],
    title: string,
    body: string,
    orderId: string
  ) => {
    const notifId = makeId('NTF');
    try {
      await setDoc(doc(db, 'notifications', notifId), {
        notifId,
        userId: targetUid,
        channel,
        title: title.slice(0, 140),
        body: body.slice(0, 500),
        orderId: orderId.slice(0, 128),
        read: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `notifications/${notifId}`);
    }
  };

  const handlePlaceOrder = async (payload: {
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
  }): Promise<FirestoreOrder> => {
    if (!user) throw new Error('Sign in required to place order.');

    const orderId = makeId('ORD');
    const itemsSummary = cart.slice(0, 25).map((item) => ({
      productId: item.product.id,
      name: item.product.name.slice(0, 120),
      qty: item.qty,
      unitPrice:
        payload.orderRole === 'dealer' ? item.product.wholesalePrice : item.product.price,
    }));
    const itemCount = cart.reduce((acc, i) => acc + i.qty, 0);

    const docData = {
      orderId,
      userId: user.uid,
      customerName: payload.customerName.slice(0, 120),
      customerEmail: payload.customerEmail.slice(0, 200),
      customerPhone: payload.customerPhone.slice(0, 24),
      orderRole: payload.orderRole,
      status: 'placed' as OrderStatus,
      paymentMethod: payload.paymentMethod,
      paymentId: payload.paymentId.slice(0, 128),
      subtotal: payload.subtotal,
      discount: payload.discount,
      tax: payload.tax,
      total: payload.total,
      deliveryAddress: payload.deliveryAddress.slice(0, 500),
      lat: payload.lat,
      lng: payload.lng,
      itemCount,
      items: itemsSummary,
    };

    try {
      await setDoc(doc(db, 'orders', orderId), {
        ...docData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `orders/${orderId}`);
    }

    // Dispatch Push + Email + SMS alerts into Firestore live feed
    await Promise.all([
      dispatchNotification(
        user.uid,
        'push',
        `Order ${orderId} Confirmed`,
        `${itemCount} item(s) received. Technician dispatch queued for ${payload.deliveryAddress.slice(0, 60)}.`,
        orderId
      ),
      dispatchNotification(
        user.uid,
        'email',
        `Receipt sent to ${payload.customerEmail}`,
        `Invoice total ₹${payload.total.toLocaleString('en-IN')} (${payload.paymentId}).`,
        orderId
      ),
      dispatchNotification(
        user.uid,
        'sms',
        `SMS queued for ${payload.customerPhone}`,
        `Califnco Pure: Order ${orderId} confirmed. Track live inside your app.`,
        orderId
      ),
    ]);

    // Optional TextBee SMS backend relay (no-op gracefully if unconfigured)
    fetch('/api/notify/sms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phone: payload.customerPhone,
        message: `Califnco Pure: Order ${orderId} confirmed for INR ${payload.total}.`,
      }),
    }).catch(() => {});

    setCart([]);
    return docData;
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status,
        updatedAt: serverTimestamp(),
      });
      showToast(`Order ${orderId} → ${status}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const handleApplyDealer = async (payload: {
    businessName: string;
    gstNumber: string;
    phone: string;
    city: string;
    expectedMonthlyUnits: number;
  }) => {
    if (!user) throw new Error('Sign in required.');
    const appId = makeId('DLR');
    try {
      await setDoc(doc(db, 'dealerApplications', appId), {
        appId,
        userId: user.uid,
        applicantEmail: (user.email || 'dealer@califnco.in').slice(0, 200),
        businessName: payload.businessName.slice(0, 160),
        gstNumber: payload.gstNumber.slice(0, 32),
        phone: payload.phone.slice(0, 24),
        city: payload.city.slice(0, 100),
        expectedMonthlyUnits: payload.expectedMonthlyUnits,
        status: 'pending',
        adminNote: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await dispatchNotification(
        user.uid,
        'push',
        'Dealer Application Received',
        `${payload.businessName} submitted for wholesale review.`,
        appId
      );
      showToast('Dealer application sent to Admin Panel');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `dealerApplications/${appId}`);
    }
  };

  const handleReviewDealer = async (app: DealerApplication, status: 'approved' | 'rejected') => {
    try {
      await updateDoc(doc(db, 'dealerApplications', app.appId), {
        status,
        adminNote: status === 'approved' ? 'Verified GST wholesale partner' : 'Insufficient details',
        updatedAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'users', app.userId), {
        role: status === 'approved' ? 'dealer' : 'customer',
        dealerStatus: status,
        updatedAt: serverTimestamp(),
      });
      await dispatchNotification(
        app.userId,
        'push',
        `Dealer Account ${status === 'approved' ? 'Approved' : 'Rejected'}`,
        `Your application for ${app.businessName} has been ${status}.`,
        app.appId
      );
      showToast(`Dealer ${status}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `dealerApplications/${app.appId}`);
    }
  };

  const handleCreateTicket = async (payload: {
    customerName: string;
    customerPhone: string;
    serviceType: ServiceTicket['serviceType'];
    productName: string;
    preferredDate: string;
    timeSlot: string;
    address: string;
    notes: string;
  }) => {
    if (!user) throw new Error('Sign in required.');
    const ticketId = makeId('SRV');
    try {
      await setDoc(doc(db, 'serviceTickets', ticketId), {
        ticketId,
        userId: user.uid,
        customerName: payload.customerName.slice(0, 120),
        customerPhone: payload.customerPhone.slice(0, 24),
        serviceType: payload.serviceType,
        productName: payload.productName.slice(0, 160),
        preferredDate: payload.preferredDate.slice(0, 32),
        timeSlot: payload.timeSlot.slice(0, 48),
        address: payload.address.slice(0, 400),
        notes: payload.notes.slice(0, 500),
        status: 'open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await dispatchNotification(
        user.uid,
        'push',
        `Service Visit Booked (${ticketId})`,
        `${payload.serviceType.replace('_', ' ')} scheduled for ${payload.preferredDate}.`,
        ticketId
      );
      showToast(`Ticket ${ticketId} booked`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `serviceTickets/${ticketId}`);
    }
  };

  const handleUpdateTicketStatus = async (ticketId: string, status: ServiceTicket['status']) => {
    try {
      await updateDoc(doc(db, 'serviceTickets', ticketId), {
        status,
        updatedAt: serverTimestamp(),
      });
      showToast(`Ticket ${ticketId} → ${status}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `serviceTickets/${ticketId}`);
    }
  };

  const handleMarkNotifRead = async (notifId: string) => {
    try {
      await updateDoc(doc(db, 'notifications', notifId), {
        read: true,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `notifications/${notifId}`);
    }
  };

  const handleSaveAutomationPost = async (payload: {
    productId: string;
    productName: string;
    caption: string;
    hashtags: string;
    imageUrl: string;
    channels: string;
    status: 'draft' | 'scheduled' | 'published';
    scheduledFor: string;
  }) => {
    if (!user) throw new Error('Sign in required.');
    const postId = makeId('PST');
    try {
      await setDoc(doc(db, 'automationPosts', postId), {
        postId,
        createdBy: user.uid,
        productId: payload.productId.slice(0, 64),
        productName: payload.productName.slice(0, 160),
        caption: payload.caption.slice(0, 2000),
        hashtags: payload.hashtags.slice(0, 600),
        imageUrl: payload.imageUrl.slice(0, 500),
        channels: payload.channels.slice(0, 80),
        status: payload.status,
        scheduledFor: payload.scheduledFor.slice(0, 48),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      showToast('Post saved to automation queue');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `automationPosts/${postId}`);
    }
  };

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <Navbar
        activeView={view}
        onNavigate={setView}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pb-20 md:pb-8">
        {view === 'catalog' && (
          <CatalogView
            darkMode={darkMode}
            onToggleDark={() => setDarkMode((d) => !d)}
            isDealerPricing={dealerPricing}
            userEmail={user?.email || null}
            userDisplayName={user?.displayName || null}
            unreadNotifications={unreadNotifs}
            onSignIn={handleSignIn}
            onOpenProfile={() => setView('profile')}
            onSelectProduct={setSelectedProduct}
            onQuickAdd={addToCart}
            onNavigateService={() => setView('service')}
          />
        )}

        {view === 'dealer' && (
          <DealerView
            profile={profile}
            isAdmin={adminAccess}
            isSignedIn={Boolean(user)}
            applications={dealerApps}
            dealerOrders={orders.filter((o) => o.orderRole === 'dealer')}
            onSignIn={handleSignIn}
            onApplyDealer={handleApplyDealer}
            onBulkAddToCart={handleBulkAdd}
          />
        )}

        {view === 'admin' && (
          <AdminView
            isAdmin={adminAccess}
            isSignedIn={Boolean(user)}
            orders={orders}
            applications={dealerApps}
            tickets={tickets}
            onSignIn={handleSignIn}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onReviewDealer={handleReviewDealer}
            onUpdateTicketStatus={handleUpdateTicketStatus}
          />
        )}

        {view === 'service' && (
          <ServiceView
            isSignedIn={Boolean(user)}
            defaultName={user?.displayName || ''}
            defaultPhone={profile?.phone || ''}
            tickets={tickets}
            onSignIn={handleSignIn}
            onCreateTicket={handleCreateTicket}
          />
        )}

        {view === 'automation' && (
          <AutomationView
            isSignedIn={Boolean(user)}
            posts={automationPosts}
            onSignIn={handleSignIn}
            onSavePost={handleSaveAutomationPost}
          />
        )}

        {view === 'profile' && (
          <ProfileView
            profile={profile}
            darkMode={darkMode}
            onToggleDark={() => setDarkMode((d) => !d)}
            orders={orders}
            notifications={notifications}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onMarkNotifRead={handleMarkNotifRead}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="hidden md:block border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between text-xs text-slate-500">
          <span>Califnco Pure · Saidapet, Chennai</span>
          <div className="flex items-center gap-6">
            <button onClick={() => setView('catalog')} className="hover:text-slate-900 dark:hover:text-white cursor-pointer">
              Catalog
            </button>
            <button onClick={() => setView('dealer')} className="hover:text-slate-900 dark:hover:text-white cursor-pointer">
              Dealer Portal
            </button>
            <button onClick={() => setView('admin')} className="hover:text-slate-900 dark:hover:text-white cursor-pointer">
              Admin Console
            </button>
            <button onClick={() => setView('automation')} className="hover:text-slate-900 dark:hover:text-white cursor-pointer">
              Automation
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Thumb Bottom Navigation (compact 56px, <=15% sticky cap) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-5 items-center">
        {(
          [
            { id: 'catalog', label: 'Shop', icon: Home },
            { id: 'dealer', label: 'Dealer', icon: Building2 },
            { id: 'admin', label: 'Admin', icon: LayoutDashboard },
            { id: 'service', label: 'Service', icon: Wrench },
            { id: 'automation', label: 'AI Auto', icon: Sparkles },
          ] as const
        ).map(({ id, label, icon: Icon }) => {
          const active = view === id;
          return (
            <button
              key={id}
              onClick={() => setView(id)}
              className={`flex flex-col items-center justify-center h-full text-[10px] font-medium cursor-pointer ${
                active
                  ? 'text-sky-700 dark:text-sky-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals & Drawers */}
      <ProductDetailModal
        product={selectedProduct}
        isDealerPricing={dealerPricing}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={addToCart}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        isDealerPricing={dealerPricing}
        isSignedIn={Boolean(user)}
        defaultName={user?.displayName || ''}
        defaultEmail={user?.email || ''}
        defaultPhone={profile?.phone || ''}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateCartQty}
        onRemove={(pid) => setCart((prev) => prev.filter((i) => i.product.id !== pid))}
        onSignIn={handleSignIn}
        onPlaceOrder={handlePlaceOrder}
        onViewOrders={() => setView('admin')}
      />

      {/* Toast Feedback */}
      {toast && (
        <div className="fixed bottom-16 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-medium shadow-lg whitespace-nowrap">
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
