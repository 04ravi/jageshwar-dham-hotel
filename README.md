# Jageshwar Stays (jageshwarstays.com)
### Jageshwar Dham Retreat & Resort — Direct Booking & Hotel PMS
**Live domain:** https://jageshwarstays.com
**Location:** Jageshwar Dham, Almora District, Uttarakhand 263623

---

## 🏔️ Overview & Business Context

This platform is a custom-built, full-stack direct booking engine and cloud PMS designed specifically for hospitality providers in the sacred valley of **Jageshwar Dham (Almora, Uttarakhand)**. 

Surrounded by towering Himalayan Deodar cedar forests and situated just 2 minutes walking distance from the ancient 8th-century 125 Shiva Temple complex, the website enables guests to book stays directly while coordinating essential mountain services (railway/airport cabs, authentic Kumaoni & Satvik meals, and guided Himalayan treks) without paying 15–25% commissions to aggregators.

---

## ✨ Features Implemented

### 1. Multi-Service Direct Booking
- **Rooms & Suites:** Deodar Forest View Deluxe, Himalayan Heritage Suite, Pahadi Family Cottage, Pilgrim Standard Rooms.
- **Mountain Taxi Transfers:** Pre-configured routes from Kathgodam Railway Station (~120 km / 4 hrs), Pantnagar Airport (~150 km / 5 hrs), Almora Mall Road, and Binsar/Kasar Devi day excursions. Option for Hatchback/Sedan (Dzire) or Hill SUV (Innova/Bolero).
- **Local Pahadi & Satvik Food:** Traditional Kumaoni Thali (Bhatt ki Churkani, Aloo ke Gutke, Madua Roti, Pahadi Raita, Singori), Pure Satvik Pilgrim Meals (no onion, no garlic), and hot Pahadi Chai & Pakoras.
- **Tracking & Guided Treks:** Vridh Jageshwar 360° Himalayan Vista Hike (views of Trishul & Nanda Devi), Dandeshwar Heritage Temple Walk with native priest, and Jhanker Sam forest meditation trail.

### 2. Admin / Staff PMS Dashboard (CRUD on All Services)
- Comprehensive staff dashboard accessible via `/admin`.
- Full CRUD operations for Rooms, Taxi routes, Food menu items, and Treks.
- Real-time inventory status toggle:
  - 🟢 `Available` (Vacant and ready)
  - 🟡 `On Cleaning` (Housekeeping in progress)
  - 🔒 `Engaged` (In-house guest)
  - 🛠️ `Maintenance` (Under repair)

### 3. Direct Booking Request (No Online Payment)
- **No payment gateway or GST invoice is shown on the public website.**
- Guests submit a booking request with their dates, room, add-on services and contact details.
- The reception team confirms availability and final charges directly by phone or WhatsApp.
- The website shows an estimated stay amount only; it does not collect an advance, card, UPI or netbanking payment.
- A printable booking confirmation and check-in folio is generated for guests and staff.
- Online payments and GST invoicing are intentionally disabled until the business has a valid GST registration and a compliant payment setup.

### 4. On-Site Check-In & Walk-In Desk
- Dedicated reception module in `/admin` tab **"⚡ On-Site Walk-In Check-In Desk"**.
- Front desk staff can select an available room, enter guest info, take a photo/PDF of ID proof, add taxi/food/trek services on the spot, mark the room occupied, and print the official booking summary.

### 5. Proper Identification & Aadhaar Storage
- Supports file uploads for **Aadhaar, Voter ID, Passport, or Driving License** (PDF or Image formats).
- Privacy protection: Displays masked Aadhaar number (`•••• •••• •••• 8821`).
- ID documents are safely stored with direct preview/download capability for reception verification.

### 6. Admin Camera & Gallery Direct Media Upload
- Built-in `ImageUploadField` component supporting:
  - 📷 **Take Photo (Camera):** Uses device camera (`capture="environment" accept="image/*"`).
  - 🖼️ **Choose from Gallery:** Select from disk/gallery.
  - 🌐 **Image URL:** External image link input.
  - 🏔️ **Jageshwar Photo Presets:** Quick 1-click picker with high-resolution photos of rooms, Pahadi thalis, and Himalayan trails.

### 7. About Jageshwar Dham Page & Guest Ratings System
- Dedicated tourist and pilgrimage guide page (`/about`):
  - History of the 125 ancient post-Gupta stone temples (7th to 12th century).
  - 8th Jyotirlinga (Nagesh Daruka Vane) and Maha Mrityunjaya temple traditions.
  - Daily Temple Darshan & Aarti timings (Mangala Aarti, Rudrabhishek Pujas, Sandhya Aarti).
  - Deodar grove, Jata Ganga stream, and sacred guidelines/dress code.
  - Travel guide: Distances from Delhi, Kathgodam, Pantnagar, and Almora.
- **Reviews & Ratings System:**
  - Star rating (1 to 5 stars), verified stay badge, and review submission form.
  - Admin moderation tab in `/admin` to approve/hide reviews.

### 8. Free Direct WhatsApp Contact with Owner
- Floating 24x7 WhatsApp button on all pages with 1-click pre-filled inquiry.
- **"Direct Query to Owner"** modal: allows travelers to submit queries and opens WhatsApp chat directly with the owner (`wa.me/917351748836`) with zero API costs.
- Direct reception phone link: `tel:+917351748836`.

### 9. Pooja Assistance, FAQs & Travel Planning (Growth Pages)
- New `/pooja` page for Rudrabhishek / Maha Mrityunjaya Jaap / online pooja / local pandit coordination (independent local assistance, not the official temple website).
- New `/faq` page with travel, booking, food, cab and temple-planning answers plus FAQ schema.
- About page expanded with temple facts, nearby places (Dandeshwar, Chitai Golu Devta, Kasar Devi, Vridh Jageshwar) and review links.
- Tripadvisor/Google review links are configurable via env (`NEXT_PUBLIC_TRIPADVISOR_URL`, `NEXT_PUBLIC_GOOGLE_BUSINESS_URL`). Leave blank to hide the link.

### 9. Multi-Channel Notifications (Guest Gmail & Owner WhatsApp)
- **Guest Notification:** 1-click **"✉️ Send to Guest Gmail"** button that pre-populates the booking confirmation and folio details directly into Gmail or the mail client.
- **Owner / Reception Alert:** 1-click **"📱 Alert Owner on WhatsApp"** button sending pre-formatted booking details (guest name, phone, dates, room, services and estimated stay amount).

### 10. Dynamic Room Status Engine
- Real-time room status badges reflected on the guest-facing website:
  - 🟢 `Available Now`
  - 🧹 `On Cleaning (Ready by 12 PM)`
  - 🔒 `Engaged / Occupied`
  - 🛠️ `Under Maintenance`

### 11. Core Himalayan Amenities Showcase
- Every room and the homepage highlights:
  - 📶 Free High-Speed Wi-Fi (Fiber optic internet)
  - ♨️ 24/7 Hot Water Geyser (Continuous mountain hot water)
  - 🫖 Electric Kettle with complimentary Kumaoni Herbal Teas
  - 🔥 Heavy Room Heaters & Woolen Quilts / Electric Blankets
  - 🌲 Deodar Pine Forest Balconies
  - 🕉️ Temple Darshan & Puja Assistance

### 12. Smart Room Filtering & Sorting
- **Temple Distance Filter:**
  - All Distances
  - 🚶 < 200m (2 Mins Walk to Temple)
  - 200m - 400m
  - > 400m (Forest Ridge View)
- **Price Range Filter:**
  - All Prices
  - < ₹2,500
  - ₹2,500 - ₹4,500
  - > ₹4,500
- **Sorting Options:**
  - Closest to Temple First
  - Price: Low to High
  - Price: High to Low

### 13. Resilient Dual-Mode Architecture & Future Scalability
- **Out-of-the-Box Local Mode:** Uses browser local storage and memory so the client can run the entire site immediately without external cloud dependencies.
- **Production Cloud Mode:** Connects seamlessly to Supabase PostgreSQL and Storage buckets when environment variables are added to `.env.local`.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+ or v20+)
- npm or yarn

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Development Server
```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Build for Production
```bash
npm run build
npm start
```

---

## 🔐 Staff Admin Access

- **Admin Login URL:** [http://localhost:3000/admin/login](http://localhost:3000/admin/login)
- **Default Staff Credentials:**
  - **Email:** `admin@jageshwar.com`
  - **Password:** `jageshwar123`
  - *(Or click the "⚡ 1-Click Front Desk Staff Login" button)*

---

## 🌐 Production Deployment & Future Scalability

When traffic increases:
1. **Database (recommended for real bookings & reviews):** create a free [Supabase](https://supabase.com) project, run `supabase/schema.sql` in the SQL editor, then add these environment variables to Vercel and redeploy:
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   SUPABASE_SERVICE_ROLE_KEY=...   # server only — never expose publicly
   ```
   With these set:
   - online bookings appear on the reception dashboard on every device;
   - guest reviews are stored server-side, appear as **Pending approval** in the admin Reviews tab, and go live when approved;
   - ID document photos are stored in the private `guest-id-documents` bucket and shown to staff through short-lived signed links.
   Without them the site still runs, but bookings and reviews stay in each browser's local storage.
2. **Automated WhatsApp Business:** Add WhatsApp Cloud API credentials to `.env.local` to trigger automated background WhatsApp template messages.
3. **Payments later:** Do not add a public payment gateway until the business has a valid GST registration and a server-side, webhook-verified payment flow. The current website intentionally stops at booking enquiry/confirmation.

---

## 🔎 SEO Setup & Domain Recommendation

### SEO features included
- Server-rendered home page with a unique title, description, canonical URL, Open Graph and Twitter metadata.
- Dedicated, indexable landing pages for high-intent searches: `/rooms`, `/taxi`, `/food` and `/treks`, each with its own metadata, FAQs and internal links.
- `Hotel` and `WebSite` JSON-LD in the root layout, plus `FAQPage`, `BreadcrumbList`, `ItemList` and `TouristAttraction` structured data on public pages.
- Generated `sitemap.xml`, `robots.txt` and web manifest, all using the configured domain.
- Public `about` guide covering temple history, aarti timings, travel routes and pilgrim etiquette.
- Admin and API routes are excluded from search indexing; public pages do not link to the admin login.
- Brand, Open Graph image, manifest and structured data are aligned to **Jageshwar Stays** and `jageshwarstays.com`.

### Configured domain
**`jageshwarstays.com`** is the production domain used by default for canonical URLs, Open Graph URLs, the sitemap, robots, the manifest and structured data. It is short, easy to say on WhatsApp, contains the destination keyword, and can grow beyond rooms into cabs, food and treks.

The exact-property name `jageshwardhamretreat.com` can still be registered defensively if the budget allows, but it is not required for the site to work.

No environment variable is needed in production. Override only for staging/preview deployments:

```bash
NEXT_PUBLIC_SITE_URL=https://staging.jageshwarstays.com
```

After deploying, point both `jageshwarstays.com` and `www.jageshwarstays.com` at the hosting project, add the domain to Google Search Console, and submit `https://jageshwarstays.com/sitemap.xml`.
