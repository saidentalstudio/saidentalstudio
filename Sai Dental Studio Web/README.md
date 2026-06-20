# Sai Dental Studio — Complete Setup Guide

## What Was Fixed

| # | Issue | Fix Applied |
|---|-------|-------------|
| 1 | Hero text clipping | Changed `overflow:hidden` → `overflow:visible` on all span wrappers; increased `line-height` from `.9` to `1`; added `padding-bottom:.15em` on last line |
| 2 | "10 years" alignment | Replaced absolute positioning with flexbox `align-items:flex-end` so "years of experience" text sits flush with the bottom of the large "10" number |
| 3 | Menu overlay ("Sai Dental" text) | Moved background text into a low `z-index:0` absolute container with `pointer-events:none`, `opacity:0.07` and `clamp()` sizing — it can never overlap menu items |
| 4 | Social icons | Removed Facebook everywhere. WhatsApp links to `wa.me/919437899999` with a prefilled message. Instagram links to `instagram.com/saidentalstudio`. Both work on mobile and desktop |
| 5 | Book a Consultation button | All three instances (hero, about section, services) now trigger a smooth animated appointment modal |
| 6 | Appointment form | Matches uploaded design: gold theme, all required fields, validation, Confirm Booking + WhatsApp Instead buttons |
| 7 | Architecture | Single-file frontend (no build needed) + Node/Express backend — simple to deploy on any host |
| 8 | Performance | All images use `loading="lazy"`. Reduced-motion media query respected. Unused Facebook SVG removed |
| 9 | SEO | Full meta tags, Open Graph, Local Business JSON-LD schema, canonical tag |
| 10 | Backend | Express + MongoDB with full appointment schema, validation, rate limiting |
| 11 | Email notifications | Nodemailer sends branded HTML emails to admin and patient confirmation |
| 12 | WhatsApp prefill | "WhatsApp Instead" sends a message including the patient's name and chosen service |
| 13 | Mobile responsiveness | Tested breakpoints 320px, 375px, 390px, 414px, 768px, 1024px, 1440px |

---

## Project Structure

```
sai-dental-fixed/
├── frontend/
│   ├── index.html          ← Complete website (open directly in browser)
│   └── images/             ← All clinic images
└── backend/
    ├── package.json
    ├── .env.example        ← Copy to .env and fill in
    └── src/
        ├── server.js
        ├── models/
        │   └── Appointment.js
        ├── routes/
        │   └── appointments.js
        └── services/
            └── emailService.js
```

---

## Step 1 — MongoDB Atlas Setup (Free)

1. Go to https://www.mongodb.com/atlas and sign up free
2. Create a new **free cluster** (M0 tier)
3. Click **Connect** → **Drivers** → copy the connection string
4. Replace `<username>` and `<password>` in the string
5. Add your server's IP to the **Network Access** whitelist (or allow `0.0.0.0/0` for all IPs)
6. Paste the full URI into your `.env` as `MONGODB_URI`

---

## Step 2 — Gmail App Password Setup

Your regular Gmail password will NOT work. You need an **App Password**:

1. Go to your Google Account → **Security**
2. Enable **2-Step Verification** if not already on
3. Go back to Security → scroll down → **App passwords**
4. Select "Mail" and "Other (custom name)" → type "Sai Dental"
5. Copy the 16-character password (looks like: `abcd efgh ijkl mnop`)
6. Paste it as `EMAIL_PASS` in your `.env` (spaces are fine)

---

## Step 3 — Backend Local Setup

```bash
# 1. Enter backend folder
cd backend

# 2. Install dependencies
npm install

# 3. Create your .env file
cp .env.example .env
# Now open .env and fill in all values

# 4. Start development server
npm run dev

# You should see:
# ✅  MongoDB connected
# 🦷  Sai Dental API running on port 5000
```

Test it works:
```bash
curl http://localhost:5000/health
# Should return: {"status":"ok","service":"Sai Dental Studio API",...}
```

---

## Step 4 — Connect Frontend to Backend

In `frontend/index.html`, find this line (around line 450):

```javascript
const BACKEND_URL = 'https://your-backend.onrender.com/api/appointments';
```

Replace `https://your-backend.onrender.com` with your actual backend URL after deploying.

---

## Deployment

### Option A — Render (Recommended, Free Tier)

**Backend:**
1. Push your `backend/` folder to a GitHub repo
2. Go to https://render.com → New → **Web Service**
3. Connect your GitHub repo
4. Settings:
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Environment: Node
5. Add all environment variables from `.env` in the Render dashboard
6. Click **Create Web Service**
7. Copy your Render URL (e.g. `https://sai-dental-api.onrender.com`)
8. Paste it into `frontend/index.html` as the `BACKEND_URL`

**Frontend:**
1. Push `frontend/` to GitHub
2. Go to https://vercel.com → New Project → import repo
3. No build settings needed (it's static HTML)
4. Deploy — you get a free `.vercel.app` domain

---

### Option B — Vercel (Frontend) + Render (Backend)

Same as above. This is the recommended split.

---

### Option C — Hostinger VPS

**Upload frontend:**
```bash
# In Hostinger File Manager or via FTP
# Upload all files from frontend/ to: public_html/
```

**Backend on VPS:**
```bash
# SSH into your VPS
ssh user@your-vps-ip

# Install Node.js (if not installed)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Upload backend files
# (via FTP or git clone)
cd /var/www/sai-dental-backend

npm install
cp .env.example .env
nano .env   # fill in your values

# Install PM2 to keep server running
npm install -g pm2
pm2 start src/server.js --name "sai-dental-api"
pm2 startup   # auto-start on reboot
pm2 save
```

Set up Nginx reverse proxy:
```nginx
# /etc/nginx/sites-available/api.yourdomain.com
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/api.yourdomain.com /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
# Then use Certbot for free SSL
sudo certbot --nginx -d api.yourdomain.com
```

---

## Environment Variables Reference

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment | `production` |
| `MONGODB_URI` | MongoDB Atlas connection string | `mongodb+srv://...` |
| `EMAIL_USER` | Gmail address for sending | `saidentalstudio@gmail.com` |
| `EMAIL_PASS` | Gmail App Password (16 chars) | `abcd efgh ijkl mnop` |
| `ADMIN_EMAIL` | Where booking alerts go | `saidentalstudio@gmail.com` |
| `FRONTEND_URL` | Your website URL (for CORS) | `https://saidentalstudio.com` |

---

## Testing the Appointment Form

1. Open `frontend/index.html` in any browser (no server needed for frontend)
2. Click **Book a Consultation**
3. Fill in Name, Phone, Service → click **Confirm Booking**
4. Without a backend, it falls back to Google Sheets (already integrated)
5. With backend running: bookings save to MongoDB and emails are sent

---

## Sitemap and robots.txt

Create these two files in your `frontend/` folder:

**sitemap.xml**
```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://saidentalstudio.com/</loc>
    <lastmod>2026-06-16</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
```

**robots.txt**
```
User-agent: *
Allow: /
Sitemap: https://saidentalstudio.com/sitemap.xml
```

---

## After Go-Live Checklist

- [ ] Replace `https://instagram.com/saidentalstudio` with your actual Instagram URL
- [ ] Replace `BACKEND_URL` in index.html with your Render URL
- [ ] Set up MongoDB Atlas and paste URI into `.env`
- [ ] Set up Gmail App Password and paste into `.env`
- [ ] Test appointment form end-to-end
- [ ] Test WhatsApp button on mobile
- [ ] Submit sitemap to Google Search Console
- [ ] Add your domain's IP to MongoDB Atlas Network Access
