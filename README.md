# 🏢 LeadFlow — Business Lead Generation & Enrichment Platform

LeadFlow is a full-stack business lead generation and enrichment platform built with **Node.js, Express.js, TypeScript, MongoDB, React, Apify, and Puppeteer**.

It automates business data collection from Google Maps, validates and deduplicates lead records, extracts publicly available email addresses from business websites, and provides a dashboard to manage, search, filter, import, and export business leads.

**Scrape • Enrich • Manage • Export**

---

## 📌 Project Overview

Manually collecting business contact information can be time-consuming and difficult to organize.

LeadFlow simplifies this workflow. Users provide a business category and location, and the platform:

1. Collects business listings from Google Maps using Apify.
2. Cleans, normalizes, and validates the collected information.
3. Removes duplicate records using website and phone-based matching.
4. Stores validated leads in MongoDB.
5. Extracts publicly available email addresses from business websites using Puppeteer.
6. Displays leads in a searchable and filterable dashboard.
7. Supports manual entry, CSV uploads, JSON bulk imports, and CSV exports.

## 🏗️ System Architecture

The following diagram illustrates the main components and data flow of LeadFlow.

![LeadFlow System Architecture](./docs/leadflow-architecture.png)

*Note: The dashboard illustration is conceptual, not a screenshot of the running application. Authentication and admin-management functionality are not implemented in the current version.*

### High-Level Workflow

```text
                 USER
                   |
                   v
          React + Vite Dashboard
                   |
                   v
             Express.js API
                   |
        +----------+----------+
        |          |          |
        v          v          v
      Apify      Manual     Bulk Upload
    Google Maps   Entry     CSV / JSON
        |
        v
  Data Cleaning & Validation
        |
        v
    Deduplication
   (Memory + MongoDB)
        |
        v
     MongoDB
        |
        v
   Email Extraction
     (Puppeteer)
        |
        v
  Enriched Lead Records
        |
        v
 Search / Filter / Export
```

---

## ✨ Key Features

### 1. Automated Google Maps Lead Generation

- Integration with the Apify Google Maps scraper.
- Uses the `compass~crawler-google-places` actor.
- Dynamic search query construction using business type and location.
- Configurable scraping limit.
- Location-based result validation.
- Automatic processing and storage of valid results.

### 2. Data Cleaning and Validation

- Cleans business names by removing unnecessary suffixes.
- Normalizes phone numbers to 10 digits.
- Normalizes website URLs.
- Validates incoming lead records using Zod.
- Handles missing and invalid fields.
- Removes duplicate records before database insertion.

### 3. Email Extraction

- Uses Puppeteer to visit business websites.
- Searches the homepage for publicly available email addresses.
- Checks fallback pages such as:
  - `/contact`
  - `/contact-us`
  - `/about`
- Extracts email addresses using regular expressions.
- Tracks previously checked websites using the `emailChecked` field.
- Processes up to 10 eligible leads per extraction request.

### 4. Lead Management Dashboard

- View collected business leads.
- Search by business name, category, and location.
- Filter leads by category.
- View paginated lead records.
- Identify enriched and non-enriched leads.
- View lead quality indicators.
- Copy phone numbers.
- Open business websites.
- Open email links.
- Delete leads with confirmation.

### 5. Manual Lead Entry

- Add individual business records.
- Enter business name, phone, category, email, website, and location.
- Validate required fields.
- Select the lead source.

### 6. Bulk Import

Supports two bulk import methods:

- CSV file upload.
- JSON array upload.

The platform validates records and reports inserted, skipped, and invalid entries.

### 7. CSV Export

- Export leads matching current search and category filters.
- Export only enriched leads.
- Generate CSV files directly in the browser.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| Backend Runtime | Node.js |
| Backend Framework | Express.js 4 |
| Backend Language | TypeScript 5 |
| Database | MongoDB |
| ODM | Mongoose 8 |
| Validation | Zod 3 |
| Google Maps Scraping | Apify |
| Email Extraction | Puppeteer |
| File Upload | Multer |
| CSV Parsing | csv-parse |
| HTTP Client | Axios |
| Frontend Framework | React 19 |
| Frontend Language | TypeScript 6 |
| Build Tool | Vite 8 |
| Styling | Tailwind CSS 4 |
| API Communication | Axios |

---

## 📁 Project Structure

```text
LeadFlow/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.ts
│   │   │
│   │   ├── controllers/
│   │   │   ├── leadController.ts
│   │   │   └── email.controller.ts
│   │   │
│   │   ├── middleware/
│   │   │   ├── errorHandler.ts
│   │   │   └── upload.ts
│   │   │
│   │   ├── models/
│   │   │   └── Lead.ts
│   │   │
│   │   ├── routes/
│   │   │   └── leadRoutes.ts
│   │   │
│   │   ├── services/
│   │   │   ├── apifyService.ts
│   │   │   ├── emailExtractor.service.ts
│   │   │   └── leadService.ts
│   │   │
│   │   ├── utils/
│   │   │   ├── csvParser.ts
│   │   │   ├── emailExtractor.ts
│   │   │   ├── normalizeWebsite.ts
│   │   │   └── phoneFormatter.ts
│   │   │
│   │   ├── validators/
│   │   │   └── leadValidator.ts
│   │   │
│   │   └── index.ts
│   │
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── LeadTable.tsx
│   │   │   ├── Pagination.tsx
│   │   │   └── Toast.tsx
│   │   │
│   │   ├── hooks/
│   │   │   └── useLeads.ts
│   │   │
│   │   ├── pages/
│   │   │   ├── LeadListPage.tsx
│   │   │   ├── AddLeadPage.tsx
│   │   │   └── BulkUploadPage.tsx
│   │   │
│   │   ├── services/
│   │   │   └── leadsApi.ts
│   │   │
│   │   ├── types/
│   │   │   └── index.ts
│   │   │
│   │   └── App.tsx
│   │
│   ├── vite.config.ts
│   └── package.json
│
├── docs/
│   └── leadflow-architecture.png
│
├── .gitignore
└── README.md
```

---

## ⚙️ Installation & Setup

### Prerequisites

- Node.js 18 or later.
- npm.
- MongoDB running locally or a MongoDB Atlas connection.
- An Apify account with an API token.

### 1. Clone the Repository

```bash
git clone https://github.com/mdadnan2/LeadFlow.git

cd LeadFlow
```

### 2. Backend Setup

```bash
cd backend

npm install
```

Create a `.env` file inside the `backend/` directory:

```env
PORT=5000

MONGO_URI=mongodb://localhost:27017/leads_management

APIFY_API_TOKEN=your_apify_api_token
```

Start the backend development server:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal from the project root:

```bash
cd frontend

npm install

npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

The Vite development server proxies `/api` requests to the backend at `http://localhost:5000`.

---

## 🔐 Environment Variables

Configure the following variables in `backend/.env`.

| Variable | Description | Example |
|---|---|---|
| `PORT` | Backend server port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/leads_management` |
| `APIFY_API_TOKEN` | Apify API token | `your_apify_api_token` |

**Security note:** Never commit your `.env` file or expose your Apify API token in frontend code or public repositories.

---

## 📡 API Documentation

The backend exposes REST API endpoints under:

```text
/api/leads
```

### API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/leads` | Retrieve paginated leads |
| GET | `/api/leads/:id` | Retrieve a lead by ID |
| POST | `/api/leads` | Create an individual lead |
| POST | `/api/leads/bulk` | Bulk import CSV or JSON |
| POST | `/api/leads/scrape` | Scrape Google Maps business listings |
| POST | `/api/leads/extract-emails` | Extract emails from business websites |
| DELETE | `/api/leads/:id` | Delete a lead |

### 1. Retrieve Leads

```http
GET /api/leads
```

Query parameters:

| Parameter | Type | Default | Description |
|---|---|---|---|
| `page` | Number | 1 | Page number |
| `limit` | Number | 20 | Records per page |
| `search` | String | — | Search by name, category, or location |
| `category` | String | — | Filter by category |

Example:

```bash
curl "http://localhost:5000/api/leads?page=1&limit=20&search=realty"
```

### 2. Create an Individual Lead

```http
POST /api/leads
```

Example request:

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

Required fields:

- `name`
- `phone`
- `category`

### 3. Bulk Import Leads

```http
POST /api/leads/bulk
```

Supports:

- `multipart/form-data` with a CSV file in the `file` field.
- JSON array in the request body.

CSV required columns:

```text
name,phone,category
```

Optional columns:

```text
email,website,location,source
```

Example JSON:

```json
[
  {
    "name": "Sunrise Realty",
    "phone": "9876543210",
    "category": "Real Estate",
    "location": "Pune"
  },
  {
    "name": "Blue Horizon Hotels",
    "phone": "9123456789",
    "category": "Hotel",
    "location": "Mumbai"
  }
]
```

### 4. Scrape Business Leads

```http
POST /api/leads/scrape
```

Example request:

```json
{
  "businessType": "real estate agents",
  "location": "Pune",
  "limit": 20
}
```

- `businessType` and `location` are required.
- The default limit is 50.
- The maximum limit is 100.
- The location filter checks the returned address or title.

### 5. Extract Business Emails

```http
POST /api/leads/extract-emails
```

No request body is required.

The endpoint processes up to 10 eligible leads per request.

### 6. Delete a Lead

```http
DELETE /api/leads/:id
```

Deletes a lead using its MongoDB document ID.

---

## 🔄 Google Maps Scraping Pipeline

LeadFlow uses the Apify Google Maps scraper actor:

```text
compass~crawler-google-places
```

The pipeline consists of the following stages:

1. **Search Query Construction:** Combines business type and location.
2. **Data Collection:** Retrieves Google Maps business listings through Apify.
3. **Location Validation:** Filters results based on the requested location.
4. **Data Cleaning:** Normalizes business names, phone numbers, and websites.
5. **In-Memory Deduplication:** Uses website-first matching with phone fallback.
6. **Database Deduplication:** Checks existing MongoDB records.
7. **Bulk Insertion:** Saves valid, unique leads using MongoDB bulk insertion.

The scraping endpoint returns processing information such as fetched, valid, inserted, and skipped records.

---

## 📧 Email Enrichment Pipeline

LeadFlow uses Puppeteer to extract publicly available contact email addresses.

### Processing Workflow

1. Find leads that have a website but no email.
2. Skip leads already marked as checked.
3. Launch headless Chromium.
4. Visit the business homepage.
5. Search page content for email addresses.
6. If necessary, try contact and about pages.
7. Save the first matching email.
8. Update the `emailChecked` field.
9. Continue to the next eligible lead.

### Email Extraction Limitations

- Websites that hide email addresses in images may not be detected.
- Obfuscated email addresses may not be detected.
- Some websites block automated browser requests.
- Each extraction request processes up to 10 leads.
- Extraction is manually triggered; there is no background scheduler in the current implementation.

---

## 📊 Frontend Dashboard

The React application provides three main sections.

### All Leads

- Summary cards for total leads, leads with email, leads without email, and leads with websites.
- Category and location breakdowns.
- Search with debounced input.
- Category filtering.
- Pagination and page-size selection.
- Enriched-lead filtering.
- Google Maps scraping trigger.
- Email extraction trigger.
- CSV export.

### Add Lead

Allows users to create individual business records with:

- Business name.
- Phone number.
- Email address.
- Website.
- Category.
- Location.
- Lead source.

### Bulk Upload

Supports:

- CSV file selection.
- JSON array input.
- Record validation.
- Duplicate handling.
- Import result summaries.
- Row-level error reporting.

---

## 📤 CSV Import & Export

### CSV Import Example

```csv
name,phone,category,location,email,website,source
Sunrise Realty,9876543210,Real Estate,Pune,info@sunrise.com,https://sunrise.com,csv
Blue Horizon Hotels,9123456789,Hotel,Mumbai,,,csv
```

- Required columns: `name`, `phone`, `category`.
- Optional columns: `email`, `website`, `location`, `source`.
- Maximum upload size: 5 MB.

### CSV Export

LeadFlow supports two export options:

| Export | Description |
|---|---|
| Export CSV | Exports leads matching the active filters |
| Export Enriched Leads | Exports leads containing email addresses |

Export files:

```text
leads.csv
leads_enriched.csv
```

CSV generation is performed on the frontend using the browser Blob API.

---

## 📜 Available Scripts

### Backend

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Compile TypeScript |
| `npm start` | Start compiled backend |

### Frontend

| Command | Description |
|---|---|
| `npm run dev` | Start Vite development server |
| `npm run build` | Type-check and build frontend |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview production build |

---

## ⚠️ Current Limitations

- **No authentication:** API endpoints are currently publicly accessible. Authentication and authorization should be implemented before exposing the application to untrusted users.
- **Email extraction limitations:** Websites using obfuscation, images, or bot protection may prevent successful extraction.
- **Manual enrichment:** Email extraction must be triggered manually.
- **Batch processing:** Each email extraction request processes up to 10 leads.
- **Apify usage:** Scraping consumes Apify account credits and is subject to the provider's limits.
- **Phone normalization:** The current 10-digit normalization is primarily designed for Indian phone numbers.
- **Location filtering:** Results are filtered using a location-string match, which may exclude valid listings with different address formats.

---

## 🚀 Future Improvements

- JWT authentication and role-based access control.
- Automated scraping schedules and background jobs.
- Scraping and enrichment job history.
- Improved lead analytics and reporting.
- Google Sheets integration.
- CRM integrations and webhook support.
- More flexible international phone normalization.
- Improved email extraction and retry handling.
- Deployment with production-ready monitoring and security controls.

---

## 👨‍💻 Author

**Mohammad Adnan**

Full-Stack Developer | Node.js | React | TypeScript | MongoDB

- **GitHub:** https://github.com/mdadnan2
- **LinkedIn:** https://www.linkedin.com/in/mohammadadnan01/
- **Portfolio:** https://www.mdadnan.site/

---

⭐ If you find this project useful, consider giving the repository a star.

**Built with Node.js, Express.js, MongoDB, React, Apify, and Puppeteer.**
