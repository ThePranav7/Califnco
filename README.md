# Califnco Pure — Water Purifier Commerce, Admin & AI Automation

Full-stack submission for the **Califnco Round 1 Technical Assignment** (Software Developer). Built with React 19, TypeScript, Tailwind CSS v4, Express, Firebase Auth + Firestore (Free Spark), Leaflet/OpenStreetMap, Razorpay Test Mode, and Gemini AI automation.

## Live Capabilities

| Requirement | Implementation | Free Tier / Alternative |
| :--- | :--- | :--- |
| **Catalog (56+ items)** | 56 water purifiers, dispensers, pumps, filters & spares with matching studio imagery, specs, ratings & retail/wholesale prices | Static catalog + Firestore orders |
| **Customer Storefront** | Search, category filter, product detail **image zoom lightbox**, cart drawer, referral system (`PURE100`), **dark mode**, order history, service booking, profile | ₹0 cost |
| **Dealer Wholesale Portal** | Separate role-based wholesale view with **28–40% lower wholesale pricing**, MOQ tier controls, bulk multi-SKU order builder & dealer approval request workflow | Firebase Auth + Firestore |
| **Admin Panel (Vercel)** | Real-time `onSnapshot` orders, dealer approve/reject controls, service desk ticket management, notification log, and live Firestore Sync Inspector | Vercel Hobby (₹0) |
| **Database & Auth** | Google Sign-In via Firebase Auth + real-time Cloud Firestore with hardened RBAC security rules | Firebase Spark Plan (₹0) |
| **Maps / Address Picker** | Interactive **OpenStreetMap + Leaflet** map with draggable pin & Nominatim geocoding search | Replaced Google Maps (no credit card) |
| **Payments** | **Razorpay Test Mode** checkout modal supporting test cards, UPI & Netbanking (plugs straight into real Razorpay SDK when `VITE_RAZORPAY_KEY_ID` is set) | `rzp_test_` zero KYC |
| **Email / SMS / Push Alerts** | In-app Push/FCM feed + EmailJS hook + backend `/api/notify/sms` relay for TextBee Android SMS gateway | EmailJS + TextBee free tier |
| **AI Automation (Mandatory)** | Server-side **Gemini API** (`/api/automation/generate-post`) generating daily Instagram captions, hashtags & image prompts + downloadable **n8n workflow JSON** | Gemini API + n8n Docker |
| **Bonus: WhatsApp Status (+10)** | WAHA WhatsApp Status preview & pre-wired Docker Compose node inside exported n8n workflow | WAHA open-source Docker |
| **Bonus: App Polish (+5)** | Light/Dark theme (`@custom-variant dark`), product image zoom lightbox, referral credits, smooth animations | Built-in |

## Why Free-Tier Alternatives Were Chosen
- **OpenStreetMap + Leaflet + Nominatim**: Google Maps Platform requires a billing account & credit card; OSM/Leaflet provides identical pin-dropping and address geocoding at ₹0.
- **Gemini API + Static Studio Assets / Hugging Face**: Avoids Firebase Storage billing while delivering reliable daily AI captions, hashtags, and high-res product posts.
- **TextBee + EmailJS**: Replaces paid Twilio/SendGrid plans using free-tier SMS and email dispatch.

## Local Development

```bash
npm install
cp .env.example .env
# Add GEMINI_API_KEY inside .env
npm run dev
```

## Deploy Live to Vercel (via GitHub)
1. Push this repository to GitHub.
2. Open [vercel.com/new](https://vercel.com/new), import the GitHub repo, and keep Framework Preset = **Vite**.
3. Add environment variables from `.env.example` (optional for client UI; add `GEMINI_API_KEY` for live AI caption generation).
4. Click **Deploy**. `vercel.json` handles SPA routing automatically.

## Mandatory 2:40 Screen Recording Guide
1. **Overview (0:00–0:15)**: Open Customer app, Admin Panel, and Firebase Firestore console side by side.
2. **Customer Login & Catalog (0:15–0:45)**: Sign in with Google, browse 56 items, zoom into a product image, toggle Dark Mode.
3. **Maps & Checkout (0:45–1:15)**: Add product to cart, drop a delivery pin on the OpenStreetMap picker.
4. **Razorpay Test Payment (1:15–1:35)**: Pay with test card `4111 1111 1111 1111` and display confirmation ID.
5. **Live Sync (1:35–2:00)**: Switch to Admin Panel (order appears without refresh!), hold 5 seconds, verify matching Order ID in Firestore.
6. **Notifications & Service (2:00–2:15)**: Show Push/Email/SMS dispatch alerts that just arrived.
7. **Dealer Flow (2:15–2:30)**: Approve dealer application, place a wholesale bulk order, verify in order history.
8. **AI Automation (2:30–2:45)**: Generate daily AI Instagram + WhatsApp Status post and show the downloadable n8n schedule workflow.
