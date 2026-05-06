# 🏢 Business Lead Management Platform

A fullstack Lead Generation & Enrichment platform that scrapes business data from Google Maps via Apify, cleans and deduplicates it, stores it in MongoDB, and automatically extracts emails from business websites using Puppeteer — all managed through a clean React dashboard.

---

## 📌 Project Overview

This platform solves the problem of manually collecting and enriching business leads. You provide a **business type** and **location**, and the system:

1. Scrapes real business listings from Google Maps (via Apify)
2. Cleans, normalizes, and validates the data
3. Deduplicates against existing records before saving
4. Lets you trigger email extraction — Puppeteer visits each business website and scrapes contact emails
5. Presents everything in a searchable, filterable dashboard with CSV export

It supports manual lead entry, CSV file uploads, and JSON bulk imports alongside the automated scraping pipeline.

---

## ✨ Features

### Backend
- Apify Google Maps scraper integration (`compass~crawler-google-places` actor)
- Dynamic query construction: `businessType + " in " + location`
- Location validation — filters results where address or title doesn't match the requested location
- Name cleaning — strips pipe-separated suffixes and location noise from business names
- Phone normalization — extracts last 10 digits, strips country codes (+91 / 91 prefix)
- Website normalization — lowercases, strips trailing slashes, ensures `https://` prefix
- Two-stage deduplication: in-memory set (website-first, phone fallback) → DB existence check
- Bulk insert with `insertMany` and graceful `writeErrors` handling
- Puppeteer email extraction — visits homepage, then `/contact`, `/contact-us`, `/about` as fallbacks
- Processes up to 10 leads per extraction run with a 1.5s delay between requests
- `emailChecked` flag prevents re-processing already-visited websites
- CSV upload via Multer (memory storage, 5MB limit, `.csv` only)
- JSON array bulk upload via request body
- Zod schema validation on all create/bulk endpoints
- Centralized error handler with Zod field-level error formatting
- MongoDB text index on `name`, `category`, `location` for search
- Unique sparse index on `website` to enforce deduplication at DB level

### Frontend
- Tab-based SPA: **All Leads**, **Add Lead**, **Bulk Upload**
- Dashboard summary cards: Total Leads, With Email, Without Email, With Website
- Top 5 breakdown bars for Categories and Locations (visual progress bars)
- Lead table with: Name, Phone, Email, Status badge, Category badge, Location, Source badge, Quality stars, Actions
- Quality indicator: ★★★ (phone + email + website), ★★ (phone + website), ★ (phone only)
- Status badges: `Enriched` (green) / `Scraped` (yellow) based on email presence
- Source badges: color-coded for `apify`, `manual`, `csv`, `api`, `other`
- Enriched rows highlighted in green in the table
- Search by name, category, or location (300ms debounced)
- Category filter input
- Page size selector (10 / 20 / 50 / 100 per page)
- "Show only enriched leads" checkbox filter
- Scrape Leads modal with businessType, location, limit fields
- Extract Emails button with confirmation dialog before running
- Export CSV (all current filtered leads)
- Export Enriched Leads CSV (only leads that have an email)
- Delete lead with confirmation dialog
- Copy phone to clipboard, open website in new tab, mailto link actions per row
- Toast notification system (success/error, auto-dismiss at 4s, animated)
- Loading states on all async actions

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Backend Runtime | Node.js + TypeScript |
| Backend Framework | Express.js |
| Database | MongoDB + Mongoose |
| Validation | Zod |
| Scraping | Apify (`compass~crawler-google-places`) |
| Email Extraction | Puppeteer |
| File Upload | Multer (memory storage) |
| CSV Parsing | csv-parse |
| HTTP Client | Axios |
| Frontend Framework | React 19 + TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS v4 |
| API Communication | Axios |

---

## 🏗 Architecture & Workflow

```
User (Browser)
    │
    ├─ Scrape Leads ──► POST /api/leads/scrape
    │                        │
    │                   Apify API (Google Maps)
    │                        │
    │                   Raw results array
    │                        │
    │                   Location filter (address/title must match)
    │                        │
    │                   Clean & Normalize
    │                   (name clean, phone → 10 digits, website → https://)
    │                        │
    │                   In-memory dedup (website-first key, phone fallback)
    │                        │
    │                   DB dedup (batch phone + website lookup)
    │                        │
    │                   insertMany → MongoDB
    │                        │
    │                   Return { fetched, valid, inserted, skipped }
    │
    ├─ Extract Emails ──► POST /api/leads/extract-emails
    │                        │
    │                   Find leads: no email, emailChecked=false, has website
    │                   (batch of 10)
    │                        │
    │                   Puppeteer → visit homepage
    │                   → regex match email
    │                   → fallback: /contact, /contact-us, /about
    │                        │
    │                   Save email + set emailChecked=true
    │                   (1.5s delay between each lead)
    │                        │
    │                   Return { processed, updated }
    │
    ├─ Dashboard ──► GET /api/leads?page&limit&search&category
    │
    ├─ Export CSV ──► Client-side Blob generation from fetched leads
    │
    └─ Bulk Upload ──► POST /api/leads/bulk (CSV file or JSON array)
```

---

## 📁 Folder Structure

```
Business-Lead-Management/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.ts                  # MongoDB connection
│   │   ├── controllers/
│   │   │   ├── leadController.ts      # CRUD + scrape handlers
│   │   │   └── email.controller.ts    # Email extraction handler
│   │   ├── middleware/
│   │   │   ├── errorHandler.ts        # Zod + generic error handler
│   │   │   └── upload.ts              # Multer CSV config (5MB, .csv only)
│   │   ├── models/
│   │   │   └── Lead.ts                # Mongoose schema + indexes
│   │   ├── routes/
│   │   │   └── leadRoutes.ts          # All /api/leads routes
│   │   ├── services/
│   │   │   ├── apifyService.ts        # Apify scraping + data pipeline
│   │   │   ├── emailExtractor.service.ts  # Puppeteer email extraction
│   │   │   └── leadService.ts         # DB operations + deduplication
│   │   ├── utils/
│   │   │   ├── csvParser.ts           # csv-parse wrapper
│   │   │   ├── emailExtractor.ts      # Regex email extractor (text)
│   │   │   ├── normalizeWebsite.ts    # URL normalization
│   │   │   └── phoneFormatter.ts      # Phone normalization (10 digits)
│   │   ├── validators/
│   │   │   └── leadValidator.ts       # Zod schemas for create + bulk
│   │   └── index.ts                   # Express app entry point
│   ├── .env
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── LeadTable.tsx          # Table with badges, quality, actions
    │   │   ├── Pagination.tsx         # Prev/Next pagination
    │   │   └── Toast.tsx              # Toast notification system
    │   ├── hooks/
    │   │   └── useLeads.ts            # Data fetching hook with filters
    │   ├── pages/
    │   │   ├── LeadListPage.tsx       # Main dashboard (scrape, extract, export)
    │   │   ├── AddLeadPage.tsx        # Single lead creation form
    │   │   └── BulkUploadPage.tsx     # CSV / JSON bulk upload
    │   ├── services/
    │   │   └── leadsApi.ts            # Axios API client
    │   ├── types/
    │   │   └── index.ts               # TypeScript interfaces
    │   └── App.tsx                    # Tab navigation shell
    ├── vite.config.ts                 # Vite + proxy to :5000
    └── package.json
```

---

## ⚙️ Installation & Setup

### Prerequisites
- Node.js v18+
- MongoDB running locally (or a MongoDB Atlas URI)
- An Apify account with API token

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd Business-Lead-Management
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/leads_management
APIFY_API_TOKEN=your_apify_token_here
```

Start the backend dev server:

```bash
npm run dev
```

The backend runs on `http://localhost:5000`.

### 3. Set up the frontend

```bash
cd ../frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

---

## 🔐 Environment Variables

All environment variables are in `backend/.env`.

| Variable | Description | Example |
|---|---|---|
| `PORT` | Port the Express server listens on | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/leads_management` |
| `APIFY_API_TOKEN` | Your Apify API token for running the Google Maps actor | `apify_api_xxxx...` |

> ⚠️ Never commit your `.env` file. Add it to `.gitignore`.

---

## 📡 API Documentation

All endpoints are prefixed with `/api/leads`. All responses follow the shape:

```json
{
  "success": true | false,
  "message": "...",
  "data": { ... }
}
```

### Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/leads` | Get paginated leads with optional search/filter |
| `GET` | `/api/leads/:id` | Get a single lead by MongoDB ID |
| `POST` | `/api/leads` | Create a single lead (Zod validated) |
| `POST` | `/api/leads/bulk` | Bulk create via CSV file upload or JSON array |
| `POST` | `/api/leads/scrape` | Trigger Apify scrape and save results |
| `POST` | `/api/leads/extract-emails` | Run Puppeteer email extraction (batch of 10) |
| `DELETE` | `/api/leads/:id` | Delete a lead by ID |

---

### GET `/api/leads`

Query parameters:

| Param | Type | Default | Description |
|---|---|---|---|
| `page` | number | `1` | Page number |
| `limit` | number | `20` | Results per page |
| `search` | string | — | Regex search on name, category, location |
| `category` | string | — | Exact category filter |

**Response:**
```json
{
  "success": true,
  "message": "Leads fetched",
  "data": {
    "leads": [ { "_id": "...", "name": "...", "phone": "...", ... } ],
    "total": 142,
    "page": 1,
    "limit": 20,
    "pages": 8
  }
}
```

---

### POST `/api/leads`

**Request body:**
```json
{
  "name": "Sunrise Realty",
  "phone": "9876543210",
  "email": "info@sunriserealty.com",
  "website": "https://sunriserealty.com",
  "category": "Real Estate",
  "location": "Pune",
  "source": "manual"
}
```

Required fields: `name`, `phone`, `category`. Returns `201` on success.

---

### POST `/api/leads/bulk`

**Option A — CSV file upload** (`multipart/form-data`, field name: `file`):

CSV must include columns: `name`, `phone`, `category` (required) + optional: `email`, `website`, `location`, `source`.

**Option B — JSON array** (`application/json`):
```json
[
  { "name": "Acme Corp", "phone": "9876543210", "category": "Restaurant", "location": "Mumbai" },
  { "name": "Blue Horizon", "phone": "9123456789", "category": "Hotel", "location": "Mumbai" }
]
```

**Response:**
```json
{
  "success": true,
  "message": "Bulk upload complete",
  "data": {
    "inserted": 18,
    "skipped": 2,
    "errors": ["Skipped invalid record: {\"name\":\"\",\"phone\":\"...\"}"]
  }
}
```

---

### POST `/api/leads/scrape`

**Request body:**
```json
{
  "businessType": "real estate agents",
  "location": "Pune",
  "limit": 20
}
```

- `businessType` and `location` are required.
- `limit` defaults to `50`, capped at `100`.
- Returns `422` if fewer than 3 valid results are found for the location.

**Response:**
```json
{
  "success": true,
  "data": {
    "query": "real estate agents in Pune",
    "fetched": 20,
    "valid": 17,
    "inserted": 14,
    "skipped": 6
  }
}
```

---

### POST `/api/leads/extract-emails`

No request body required. Processes up to 10 leads that have a website but no email and haven't been checked yet.

**Response:**
```json
{
  "success": true,
  "data": {
    "processed": 10,
    "updated": 6
  }
}
```

---

### DELETE `/api/leads/:id`

**Response:**
```json
{
  "success": true,
  "message": "Lead deleted"
}
```

Returns `404` if the lead does not exist.

---

## 🔍 Scraping Pipeline

The scraping pipeline runs when `POST /api/leads/scrape` is called.

**Step 1 — Apify call**

The Apify actor `compass~crawler-google-places` is called synchronously with:
- `searchStringsArray`: `["real estate agents in Pune"]`
- `maxCrawledPlacesPerSearch`: the requested limit (max 100)
- `language`: `"en"`

The call has a 120-second timeout.

**Step 2 — Location filter**

Each result is checked: the `address` or `title` field must contain the requested location string (case-insensitive). Results that don't match are discarded. If fewer than 3 results pass, the request returns a `422` with `valid: 0`.

**Step 3 — Clean & normalize**

For each passing result:
- **Name**: strips everything after `|` and removes ` – LocationName` suffixes
- **Phone**: strips all non-digits, takes the last 10 digits; discards if fewer than 10 digits
- **Website**: lowercased, trailing slashes removed, `https://` prepended if missing
- **Email**: used as-is if present in Apify data (lowercased, trimmed)
- **Source**: set to `"apify"`

**Step 4 — In-memory deduplication**

A `Set` tracks seen keys. Key = `website` if present, otherwise `"phone:<number>"`. Duplicates within the same batch are dropped before hitting the database.

**Step 5 — Database deduplication**

A single `Lead.find()` query fetches all existing documents matching any of the batch's phones or websites. The batch is filtered against these sets.

**Step 6 — Bulk insert**

`Lead.insertMany(toInsert, { ordered: false })` is used so that any remaining unique-constraint conflicts don't abort the entire batch.

---

## 📧 Email Extraction

Email extraction runs when `POST /api/leads/extract-emails` is called.

**Eligibility criteria** (queried from MongoDB):
- `email` is `null` or `""`
- `emailChecked` is not `true`
- `website` field exists and is not null

**Batch size**: 10 leads per call.

**Puppeteer flow per lead:**
1. Launch headless Chromium
2. Navigate to the lead's website (`domcontentloaded`, 10s timeout)
3. Scan page HTML with regex `/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi`
4. If no email found, try `/contact`, `/contact-us`, `/about` in sequence
5. First match is saved as the lead's email (lowercased)
6. `emailChecked` is set to `true` regardless of whether an email was found
7. 1.5 second delay before processing the next lead

**Limitations:**
- Sites that render email addresses as images or use obfuscation will not be detected
- Sites that block headless browsers (Cloudflare, bot detection) will time out and be skipped
- Each call only processes 10 leads; call the endpoint multiple times to process all leads

---

## 🖥 Frontend Dashboard

The frontend is a single-page app with three tabs accessible from the sticky header.

### All Leads tab

- **Summary cards** at the top show: Total Leads, With Email, Without Email, With Website (counts are based on the current page's data)
- **Breakdown bars** show the top 5 categories and top 5 locations with proportional bar widths
- **Search input**: debounced 300ms, searches name, category, and location fields
- **Category filter**: separate input for exact category filtering
- **Clear button**: appears when any filter is active, resets both inputs
- **Page size selector**: 10, 20, 50, or 100 results per page
- **"Show only enriched leads" checkbox**: client-side filter to show only rows that have an email
- **Scrape Leads button**: opens a modal to enter businessType, location, and limit; shows a spinner while the Apify call runs
- **Extract Emails button**: shows a confirmation dialog before running; displays processed/updated counts in a toast on completion
- **Export CSV**: fetches all matching leads (limit 10,000) and downloads as `leads.csv`
- **Export Enriched Leads**: fetches all matching leads, filters to those with an email, downloads as `leads_enriched.csv`

### Lead table columns

| Column | Description |
|---|---|
| Name | Business name |
| Phone | Normalized 10-digit phone |
| Email | Email address or "Not Extracted" |
| Status | `Enriched` (green) if email present, `Scraped` (yellow) if not |
| Category | Blue pill badge |
| Location | Location string or `—` |
| Source | Color-coded badge: `apify` (blue), `manual` (gray), `csv` (orange), `api` (teal) |
| Quality | ★★★ = phone+email+website, ★★ = phone+website, ★ = phone only |
| Actions | Copy phone 📋, open website 🌐, mailto link ✉️ |
| (delete) | Delete button with confirmation dialog |

### Add Lead tab

A form for manually creating a single lead. Required fields: Name, Phone, Category. Optional: Email, Website, Location, Source (dropdown: manual/apify/csv/api/other). Displays Zod field-level validation errors inline.

### Bulk Upload tab

Two upload methods:
- **CSV file**: file picker (`.csv` only), shows selected filename
- **JSON textarea**: paste a JSON array directly

Only one method can be active at a time (selecting a file clears the textarea and vice versa). After upload, shows inserted count, skipped (duplicates) count, and a collapsible list of row-level errors.

---

## 📤 CSV / JSON Upload

### CSV format

```csv
name,phone,category,location,email,website,source
Sunrise Realty,9876543210,Real Estate,Pune,info@sunrise.com,https://sunrise.com,csv
Blue Horizon Hotels,9123456789,Hotel,Mumbai,,,csv
```

Required columns: `name`, `phone`, `category`
Optional columns: `email`, `website`, `location`, `source`
Max file size: **5MB**

### JSON format

```json
[
  {
    "name": "Sunrise Realty",
    "phone": "9876543210",
    "category": "Real Estate",
    "location": "Pune",
    "email": "info@sunrise.com",
    "website": "https://sunrise.com"
  }
]
```

Both formats go through the same normalization and deduplication pipeline as the scraper.

---

## 📥 Export Feature

Two export options are available from the All Leads tab:

**Export CSV** — exports all leads matching the current search/category filters (fetches up to 10,000 records). File: `leads.csv`

**Export Enriched Leads** — same fetch, but filters client-side to only include leads that have an email address. File: `leads_enriched.csv`

Both exports include columns: `name`, `phone`, `email`, `website`, `category`, `location`, `source`.

CSV generation is done entirely client-side using the Blob API — no server-side export endpoint is needed.

---

## 💡 Example Requests

### Scrape real estate agents in Pune

```bash
curl -X POST http://localhost:5000/api/leads/scrape \
  -H "Content-Type: application/json" \
  -d '{"businessType": "real estate agents", "location": "Pune", "limit": 20}'
```

### Add a single lead manually

```bash
curl -X POST http://localhost:5000/api/leads \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Sunrise Realty",
    "phone": "9876543210",
    "category": "Real Estate",
    "location": "Pune",
    "website": "https://sunriserealty.com",
    "source": "manual"
  }'
```

### Bulk upload via JSON

```bash
curl -X POST http://localhost:5000/api/leads/bulk \
  -H "Content-Type: application/json" \
  -d '[
    {"name": "Acme Corp", "phone": "9876543210", "category": "Restaurant", "location": "Mumbai"},
    {"name": "Blue Horizon", "phone": "9123456789", "category": "Hotel", "location": "Mumbai"}
  ]'
```

### Bulk upload via CSV file

```bash
curl -X POST http://localhost:5000/api/leads/bulk \
  -F "file=@leads.csv"
```

### Trigger email extraction

```bash
curl -X POST http://localhost:5000/api/leads/extract-emails
```

### Get leads with search and pagination

```bash
curl "http://localhost:5000/api/leads?search=realty&category=Real+Estate&page=1&limit=10"
```

---

## 📸 Screenshots

> _Add screenshots here after running the application._

| Screen | Description |
|---|---|
| `screenshots/dashboard.png` | All Leads tab with summary cards and breakdown bars |
| `screenshots/lead-table.png` | Lead table with status badges, quality stars, and source badges |
| `screenshots/scrape-modal.png` | Scrape Leads modal |
| `screenshots/bulk-upload.png` | Bulk Upload tab showing CSV and JSON options |
| `screenshots/add-lead.png` | Add Lead form |

---

## ⚠️ Current Limitations

- **Email extraction depends on public website content** — emails embedded in images, JavaScript-rendered content, or obfuscated with CSS tricks will not be detected
- **Bot detection blocks some sites** — Cloudflare-protected or bot-blocking sites will cause Puppeteer to time out and the lead will be marked `emailChecked: true` with no email
- **Apify free tier has credit limits** — the `compass~crawler-google-places` actor consumes Apify compute units; large limits (close to 100) on free accounts may exhaust credits quickly
- **Email extraction is manual and batched** — each call to `/extract-emails` processes only 10 leads; there is no background job or scheduler
- **No authentication** — all API endpoints are publicly accessible; not suitable for production deployment without adding auth
- **Phone deduplication is 10-digit based** — international numbers outside India's format may not deduplicate correctly

---

## 🚀 Future Improvements

- **Cron-based automation** — schedule scraping jobs and email extraction runs using `node-cron` without manual triggers
- **Authentication** — add JWT-based auth or session auth to protect the API and dashboard
- **Deployment** — containerize with Docker, deploy backend to Railway/Render and frontend to Vercel, use MongoDB Atlas
- **Analytics dashboard** — track lead growth over time, enrichment rate trends, and scrape job history
- **Export to Google Sheets** — push enriched leads directly to a Google Sheet via the Sheets API
- **Webhook support** — notify external systems (CRM, Slack) when new leads are scraped or emails are found

---

## 🔧 Troubleshooting

**MongoDB connection fails on startup**
```
Failed to connect to MongoDB: MongooseServerSelectionError
```
Ensure MongoDB is running locally: `mongod --dbpath /data/db` or start the MongoDB service. Verify `MONGO_URI` in `.env`.

---

**Apify scrape returns `No valid results found for this location`**

The location filter is strict — the returned addresses must contain the location string. Try a more common spelling (e.g., `"Mumbai"` instead of `"Bombay"`). Also check that your `APIFY_API_TOKEN` is valid and has remaining credits.

---

**Puppeteer fails to launch**
```
Error: Failed to launch the browser process
```
On Linux, install Chromium dependencies:
```bash
npx puppeteer browsers install chrome
```
On Windows, Puppeteer downloads Chromium automatically on `npm install`.

---

**CSV upload returns `Only CSV files are allowed`**

Ensure the file has a `.csv` extension and the MIME type is `text/csv`. Some spreadsheet exports use different MIME types — re-save as CSV from Excel or Google Sheets.

---

**Frontend shows `Failed to fetch leads`**

Confirm the backend is running on port `5000`. The Vite dev server proxies `/api` to `http://localhost:5000` — if the backend port differs, update `vite.config.ts`.

---

**Bulk upload inserts 0 records**

All records may already exist in the database (deduplication by phone or website). Check the `skipped` count in the response. If uploading new data, verify the phone numbers are unique and not already in MongoDB.

---

## 📄 License

MIT

---

## 👤 Author

Built as a fullstack lead generation and enrichment platform using Node.js, Express, MongoDB, Apify, Puppeteer, React, and Tailwind CSS.
