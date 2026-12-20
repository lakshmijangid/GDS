# Gajju Digital Stick — E-commerce Site (MERN)

Single-product e-commerce site with a full admin panel.
**Payment gateway abhi nahi hai — orders Cash on Delivery par liye jaate hain.**

```
GDS/
├── server/   → Node + Express + MongoDB (API)
└── client/   → React + Vite + Tailwind + Framer Motion (site + admin panel)
```

---

## Turant chalakar dekhna hai? (database setup ke bina)

```bash
cd server && npm install && npm run demo
# doosre terminal mein:
cd client && npm install && npm run dev
```

Site khul jaayegi http://localhost:5173 par, demo data ke saath.
**Demo mode ka data server band hote hi mit jaata hai** — asli use ke liye neeche
wala setup karein.

---

## Setup (pehli baar)

### 1. MongoDB Atlas ka free database banayein

1. https://www.mongodb.com/cloud/atlas/register par free account banayein
2. **M0 (free)** cluster banayein
3. *Database Access* → naya user banayein (username + password note kar lein)
4. *Network Access* → `0.0.0.0/0` allow karein
5. *Connect → Drivers* → connection string copy karein

### 2. Backend

```bash
cd server
npm install
```

`server/.env` file kholein aur apna connection string daalein:

```env
MONGO_URI=mongodb+srv://USERNAME:PASSWORD@cluster0.xxxxx.mongodb.net/gajju?retryWrites=true&w=majority
JWT_SECRET=koi-bhi-lamba-random-string-yahan
ADMIN_EMAIL=admin@gajjudigitalstick.com
ADMIN_PASSWORD=Gajju@12345
```

Shuruaati data (admin account + product + reviews) daalein:

```bash
npm run seed
```

Server chalayein:

```bash
npm run dev          # http://localhost:5000
```

### 3. Frontend

```bash
cd client
npm install
npm run dev          # http://localhost:5173
```

---

## Site kaise khulegi

| Kya | URL |
|---|---|
| Main site | http://localhost:5173 |
| Checkout | http://localhost:5173/checkout |
| Order tracking | http://localhost:5173/track |
| **Admin panel** | http://localhost:5173/admin/login |

**Admin login** — jo `server/.env` mein `ADMIN_EMAIL` / `ADMIN_PASSWORD` daala hai.
Default: `admin@gajjudigitalstick.com` / `Gajju@12345`

> **Login karte hi password badal lein** — Admin panel → Settings → Password badlein.

---

## Product ki photos kaise badlein

Abhi placeholder SVG lage hain. Asli photos lagane ke liye:

1. Photos `client/public/images/` folder mein rakhein (jaise `stick-1.jpg`)
2. Admin panel → **Product** → Photos section mein URL `/images/stick-1.jpg` likhein
3. Save karein

Ya Cloudinary (free) par upload karke poora URL paste kar dein.

**Tip:** photos ko WebP mein convert karein aur 1200px se chhota rakhein — site tez chalegi.

---

## Admin panel mein kya-kya kar sakte hain

- **Dashboard** — aaj ke orders, mahine ki sale, pending orders, 14 din ka chart, stock alert
- **Orders** — saare orders, search (number/naam/phone/shehar/pincode), status filter, status update, courier + tracking ID, customer ko direct call/WhatsApp, address copy, **CSV download** (Shiprocket mein upload karne ke liye)
- **Product** — naam, price, MRP, description, photos, highlights, features, specs, FAQ, colour variants aur har variant ka stock
- **Reviews** — customer ke reviews approve/hide/feature karein, khud se review add karein
- **Enquiries** — bulk/dealer enquiries, ek click par call ya WhatsApp
- **Settings** — phone, WhatsApp, email, social links, delivery charge, COD charge, pincode serviceability, announcement bar, password change

---

## Deploy karna ho to

Poori step-by-step guide: **[DEPLOY.md](DEPLOY.md)**

| Hissa | Kahan | Cost |
|---|---|---|
| `client` | Vercel | Free |
| `server` | Render | Free, ya ~₹600/mo |
| Database | MongoDB Atlas M0 | Free |
| Domain | Hostinger / GoDaddy | ~₹900/saal |

---

## Design system

**Colours — Navy Blue + Gold**

| Role | Light theme | Dark theme |
|---|---|---|
| Page background | `#F6F8FC` | `#060C18` |
| Section background | `#EAF0F8` | `#0A1428` |
| Cards / inputs | `#FFFFFF` | `#0E1E39` |
| Main text | `#0A1428` | `#E7EEFA` |
| Secondary text | `#4A5A75` | `#9AABC6` |
| Gold (CTA fill) | `#C9A227` | `#D9B449` |
| Gold (icons) | `#AB851C` | `#D9B449` |
| Gold (text) | `#8C6C16` | `#E9CB77` |
| Navy band (footer/steps/sidebar) | `#0A1428` | `#030810` |

Saare tokens ek jagah: `client/src/index.css` ke `@theme` block mein.
Theme badalna ho to sirf wahi values badlein — poori site aur admin panel dono update ho jaayenge.

**Light / Dark theme**
- Navbar aur admin panel dono mein toggle button hai
- Pehli baar user ke system setting (`prefers-color-scheme`) ko follow karta hai
- Choice `localStorage` mein save hoti hai
- `index.html` mein inline script hai taaki page load par theme ka flash na ho
- Dono themes WCAG AA contrast pass karte hain (verified)

**Typography** — Headings: Fraunces (serif), Body: Inter

---

## Technical notes

- **Guest checkout** — customer ko account banane ki zaroorat nahi (conversion ke liye zaroori)
- **Stock management** — order par stock apne aap kam hota hai, cancel par wapas add ho jaata hai
- **Rate limiting** — spam orders aur login brute-force se bachaav
- **Order number** — `GDS-YYMMDD-001` format
- **Accessibility** — 17px base font, 52px tap targets, keyboard focus rings, `prefers-reduced-motion` support (buzurg users ke liye zaroori)
- **SEO** — meta tags, OG image, Product schema markup
