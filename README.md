# Contextual Intelligence Aggregator (Ω)

An enterprise-grade Open-Source Intelligence (OSINT) research dashboard and document-caching pipeline. This application allows users to query global news streams synchronously, bookmark critical insights into a local relational database, and export cleaned, ad-stripped articles into beautifully formatted, searchable PDF archives.

Built on the principle of **Separation of Concerns (SoC)**, the platform isolates its ingestion, persistence, compilation, and presentation layers into entirely decoupled modules.

---

## 🛠️ Tech Stack

### Frontend Architecture
* **Framework:** Next.js (App Router) & React (with native React Compiler)
* **Styling:** Tailwind CSS (Responsive grid layout, micro-interactions, explicit line-clamping)
* **Type Safety:** TypeScript (Strict interface parity with backend data structures)

### Backend Services
* **Framework:** FastAPI (Python) - High-performance asynchronous execution blocks
* **Database & ORM:** SQLite & SQLAlchemy (File-based storage with transactional object tracking)
* **Async HTTP Engine:** HTTPX (Non-blocking external API network sockets)
* **Extraction Engine:** BeautifulSoup4 & LXML (Semantic HTML stripping and layout sanitation)
* **Print-Media Compiler:** WeasyPrint (Native CSS Paged Media `@page` layout-to-PDF compilation)

---

## 📂 Architecture & Directory Structure

```text
InfoSearch/
├── backend/                  # Python FastAPI Core Engine
│   ├── app/
│   │   ├── api/              # API Endpoint Routers (search, export)
│   │   ├── crud/             # Direct Database Transaction Queries (CRUD Layer)
│   │   ├── database/         # Database Engine Initialization & Sessions
│   │   ├── models/           # SQLAlchemy Data Models (Database Schemas)
│   │   ├── schemas/          # Pydantic Schemas (Request/Response Shapes)
│   │   ├── services/         # Core Business Logic Engines (news_feed, pdf_engine)
│   │   └── main.py           # Application Entry point, Middleware & CORS Layout
│   ├── requirements.txt      # Backend Third-Party Dependencies
│   └── intelligence.db       # Relational Database File (Generated on Startup)
│
└── frontend/                 # TypeScript Next.js Dashboard
    ├── src/
    │   ├── app/              # Next.js App Router (Layouts & Orchestrator Page)
    │   ├── components/       # Presentational UI Elements (SearchForm, ArticleCard, TabSwitcher)
    │   ├── services/         # Abstracted Central Client API Layer (apiService)
    │   └── types/            # TypeScript Interface Definition Structures
    ├── package.json          # Node.js Package Script Metrics
    └── tailwind.config.ts    # Tailwind CSS Custom Configuration Layouts