# Deployment Guide — Gajju Digital Stick

Teen hisse deploy hone hain:

```
Database  →  MongoDB Atlas   (free)
Backend   →  Render          (free / ₹600 pm)
Frontend  →  Vercel          (free)
```

---

## Pehle ye taiyaar rakhein

| Cheez | Kahan se | Cost |
|---|---|---|
| GitHub account | github.com | Free |
| MongoDB Atlas account | mongodb.com/cloud/atlas | Free |
| Render account | render.com | Free |
| Vercel account | vercel.com | Free |
| Domain | Hostinger / GoDaddy / Namecheap | ~₹900/saal |
| **Client se:** asli phone + WhatsApp number | — | — |
| **Client se:** asli product photos | — | — |

---

## STEP 1 — Code GitHub par daalein

```bash
cd ~/Desktop/GDS
git init
git add .
git commit -m "Gajju Digital Stick — initial release"
git branch -M main
git remote add origin https://github.com/<aapka-username>/gajju-digital-stick.git
git push -u origin main
```

`.gitignore` pehle se hai — `node_modules`, `dist` aur `.env` push nahi honge. **`.env` kabhi commit mat karein.**

---

## STEP 2 — MongoDB Atlas (database)

1. [mongodb.com/cloud/atlas/register](https://www.mongodb.com/cloud/atlas/register) par account banayein
2. **Create → M0 (FREE)** cluster · region: **Mumbai (ap-south-1)**
3. **Database Access → Add New Database User**
   - Username: `gdsadmin`
   - Password: *Autogenerate* par click karke **copy kar lein**
   - Role: `Read and write to any database`
4. **Network Access → Add IP Address → Allow access from anywhere** (`0.0.0.0/0`)
   > Render ka IP badalta rehta hai, isliye ye zaroori hai.
5. **Database → Connect → Drivers** → connection string copy karein:
   ```
   mongodb+srv://gdsadmin:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
6. Usme `<password>` ki jagah apna password daalein, aur `.net/` ke baad **`gajju`** likhein:
   ```
   mongodb+srv://gdsadmin:PASSWORD@cluster0.xxxxx.mongodb.net/gajju?retryWrites=true&w=majority
   ```

---

## STEP 3 — Backend (Render)

1. [render.com](https://render.com) → **New → Web Service** → apni GitHub repo chunein
2. Settings:

   | Field | Value |
   |---|---|
   | Name | `gds-api` |
   | Root Directory | `server` |
   | Runtime | Node |
   | Build Command | `npm install --omit=dev` |
   | Start Command | `npm start` |
   | Health Check Path | `/api/health` |
   | Instance Type | Free (baad mein Starter) |

3. **Environment → Add Environment Variable** — ye 10 daalein:

   ```
   NODE_ENV                = production
   MONGO_URI               = <step 2 wala connection string>
   JWT_SECRET              = <64 character ka random string>
   CLIENT_URL              = https://gajjudigitalstick.com,https://www.gajjudigitalstick.com
   ADMIN_EMAIL             = admin@gajjudigitalstick.com
   ADMIN_PASSWORD          = <ek strong password>
   PORT                    = 5000
   CLOUDINARY_CLOUD_NAME   = <Cloudinary dashboard se>
   CLOUDINARY_API_KEY      = <Cloudinary dashboard se>
   CLOUDINARY_API_SECRET   = <Cloudinary dashboard se>
   ```

   JWT_SECRET banane ke liye:
   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

### Cloudinary (photo upload) — free account

Admin panel se product ki photo aur customer ke review ki photo seedha
Cloudinary par jaati hai. Free plan (25 GB) is site ke liye kaafi se zyada hai.

1. [cloudinary.com](https://cloudinary.com) par free account banaiye
2. **Dashboard** par upar teen cheezein dikhti hain — **Cloud Name**, **API Key**,
   **API Secret** (API Secret dekhne ke liye "reveal" dabana padta hai)
3. Teeno ko Render ke Environment mein upar wale naamon se daal dijiye
4. Render apne aap dobara deploy karega

**API Secret kisi ko mat bhejiye** — na chat mein, na GitHub par. Woh sirf
Render ke Environment mein aur aapki local `server/.env` file mein rehna chahiye.

Chalu hua ya nahi, ye admin panel → **Product → Photos** mein dikh jaata hai:
keys na hon to wahan peela warning box aata hai aur upload band rehta hai —
baaki poori site waise ki waise chalti rehti hai.

Cloudinary par folder apne aap bante hain:
`gajuu/product` (product ki photo) aur `gajuu/reviews` (customer ki photo).

4. **Create Web Service** → deploy hone dein (~3 min)
5. Check karein: `https://gds-api.onrender.com/api/health` → `{"ok":true,...}` aana chahiye

### Database mein shuruaati data daalein (ek hi baar)

Render ke dashboard mein **Shell** tab kholein aur chalayein:

```bash
npm run seed
```

Isse admin account, product (English + Hindi) aur sample reviews ban jaate hain.

> Shell free plan par available na ho to apne laptop se chalayein: `server/.env` mein wahi
> `MONGO_URI` daalkar `npm run seed`. Data wahi Atlas database mein jaayega.

---

## STEP 4 — Frontend (Vercel)

1. [vercel.com](https://vercel.com) → **Add New → Project** → wahi repo
2. Settings:

   | Field | Value |
   |---|---|
   | Framework Preset | Vite |
   | Root Directory | `client` |
   | Build Command | `npm run build` |
   | Output Directory | `dist` |

3. **Environment Variables** mein ek variable:

   ```
   VITE_API_URL = https://gds-api.onrender.com/api
   ```

   > `/api` ke saath — bina iske API calls fail hongi.

4. **Deploy**

`vercel.json` repo mein pehle se hai — SPA routing (`/checkout` jaise direct links),
cache headers aur security headers sab usme set hain.

---

## STEP 5 — Domain lagayein

**Vercel** → Project → **Settings → Domains** → `gajjudigitalstick.com` add karein.

Domain provider ke DNS mein:

| Type | Name | Value |
|---|---|---|
| A | `@` | `76.76.21.21` |
| CNAME | `www` | `cname.vercel-dns.com` |

> Exact values Vercel aapko dikhayega — wahi use karein. DNS 10 min–24 ghante leta hai.
> SSL certificate Vercel khud bana deta hai.

**Domain lagne ke baad:** Render mein `CLIENT_URL` ko apne asli domain par update karein,
aur service **Manual Deploy → Clear build cache & deploy** karein.

---

## STEP 6 — Launch se pehle ki checklist

- [ ] `https://gajjudigitalstick.com` khulti hai, SSL (🔒) lag gaya hai
- [ ] Ek **test order** karke dekha — admin panel mein aaya
- [ ] Admin panel khulta hai, login ho raha hai
- [ ] **Admin ka password badal diya** (Settings → Password badlein)
- [ ] Settings mein **asli phone, WhatsApp, email** daal diye (dummy `9999999999` hata diya)
- [ ] Product mein **asli photos** lag gayi hain
- [ ] **Sample reviews hata diye** (ya asli reviews se badal diye)
- [ ] Hindi/English toggle dono taraf theek chal raha hai
- [ ] Mobile par khol kar dekha (85% traffic wahin se aayega)
- [ ] Pincode check aur COD order dono kaam kar rahe hain
- [ ] `/sitemap.xml` aur `/robots.txt` mein apna domain update kiya
- [ ] Google Search Console mein site add ki

---

## Costs

| Service | Free plan | Paid |
|---|---|---|
| MongoDB Atlas M0 | ₹0 (512 MB — hazaaron orders ke liye kaafi) | — |
| Render | ₹0 | ~₹600/mo (Starter) |
| Vercel | ₹0 | — |
| Domain | — | ~₹900/saal |

**Shuruaat: sirf domain ka ~₹900/saal.**

### ⚠ Render free tier ki ek dikkat

Free plan par 15 minute koi request na aane se server **so jaata hai**. Uske baad
pehla visitor ~30–50 second wait karta hai — aur bahut se log itna wait nahi karte.

**Launch ke baad Starter plan (~₹600/mo) zaroor le lein.** Ye wo ek jagah hai jahan
kanjoosi se seedha orders ka nuksaan hota hai.

*Free par hi rehna ho to:* [cron-job.org](https://cron-job.org) (free) se har 10 minute
`https://gds-api.onrender.com/api/health` ping karvaayein — server jaagta rahega.

---

## Baad mein update kaise karein

```bash
git add .
git commit -m "kya badla"
git push
```

Vercel aur Render dono **apne aap** naya version deploy kar dete hain.

---

## Kuch toot jaaye to

| Problem | Wajah | Hal |
|---|---|---|
| Site khulti hai par data nahi aata | `VITE_API_URL` galat | Vercel env var check karein — `/api` lagaya? Phir redeploy |
| Console mein CORS error | `CLIENT_URL` match nahi kar raha | Render mein exact domain daalein (`https://` ke saath, aakhir mein `/` nahi) |
| `/checkout` par refresh karne se 404 | SPA rewrite missing | `client/vercel.json` repo mein hai na? |
| Pehla visitor bahut der wait karta hai | Render free tier so gaya | Starter plan lein ya cron ping lagayein |
| Admin login nahi ho raha | Seed nahi chala | `npm run seed` chalayein |
| `MONGO_URI is not set` | Env var missing | Render → Environment mein daalein |
| Database connect nahi ho raha | Atlas Network Access | `0.0.0.0/0` allow karein |
