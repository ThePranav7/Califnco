export type ProductCategory = 'Purifiers' | 'Dispensers' | 'Pumps' | 'Filters' | 'Spares';

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  shortDesc: string;
  mrp: number;
  price: number;
  wholesalePrice: number;
  moq: number;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  stockCount: number;
  warranty: string;
  stages: string;
  capacity: string;
  tdsRange: string;
  image: string;
  featured?: boolean;
}

export interface CartItem {
  product: Product;
  qty: number;
}

export type AppView = 'catalog' | 'dealer' | 'admin' | 'service' | 'automation' | 'profile';

export type OrderStatus = 'placed' | 'confirmed' | 'dispatched' | 'delivered' | 'cancelled';

export interface OrderLineSummary {
  productId: string;
  name: string;
  qty: number;
  unitPrice: number;
}

export interface FirestoreOrder {
  orderId: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  orderRole: 'customer' | 'dealer';
  status: OrderStatus;
  paymentMethod: 'razorpay_test' | 'cod';
  paymentId: string;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  deliveryAddress: string;
  lat: number;
  lng: number;
  itemCount: number;
  items: OrderLineSummary[];
  createdAt?: { seconds: number; nanoseconds: number } | string;
  updatedAt?: { seconds: number; nanoseconds: number } | string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phone: string;
  role: 'customer' | 'dealer' | 'admin';
  dealerStatus: 'none' | 'pending' | 'approved' | 'rejected';
  referralCode: string;
  referredBy?: string;
  rewardCredits: number;
}

export interface DealerApplication {
  appId: string;
  userId: string;
  applicantEmail: string;
  businessName: string;
  gstNumber: string;
  phone: string;
  city: string;
  expectedMonthlyUnits: number;
  status: 'pending' | 'approved' | 'rejected';
  adminNote: string;
  createdAt?: { seconds: number; nanoseconds: number } | string;
  updatedAt?: { seconds: number; nanoseconds: number } | string;
}

export interface ServiceTicket {
  ticketId: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  serviceType: 'installation' | 'amc' | 'filter_change' | 'repair';
  productName: string;
  preferredDate: string;
  timeSlot: string;
  address: string;
  notes: string;
  status: 'open' | 'assigned' | 'completed' | 'cancelled';
  createdAt?: { seconds: number; nanoseconds: number } | string;
  updatedAt?: { seconds: number; nanoseconds: number } | string;
}

export interface AppNotification {
  notifId: string;
  userId: string;
  channel: 'push' | 'email' | 'sms';
  title: string;
  body: string;
  orderId: string;
  read: boolean;
  createdAt?: { seconds: number; nanoseconds: number } | string;
  updatedAt?: { seconds: number; nanoseconds: number } | string;
}

export interface AutomationPost {
  postId: string;
  createdBy: string;
  productId: string;
  productName: string;
  caption: string;
  hashtags: string;
  imageUrl: string;
  channels: string;
  status: 'draft' | 'scheduled' | 'published';
  scheduledFor: string;
  createdAt?: { seconds: number; nanoseconds: number } | string;
  updatedAt?: { seconds: number; nanoseconds: number } | string;
}
