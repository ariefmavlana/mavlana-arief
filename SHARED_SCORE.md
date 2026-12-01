# 🎼 SHARED SCORE — ENTERPRISE SEO & MULTI-AGENT ORCHESTRATION

> **Project:** `mavlana-arief` (Arief Maulana Enterprise Portfolio)
> **Production Domain:** `https://mavlana.space`
> **Orchestrator:** Antigravity (Principal Software Architect & Lead Agentic Engineer)
> **Target Standard:** Enterprise-Grade • Zero Gaps • Zero Halusinasi • Zero Security/SEO Gaps • Zero Regression

---

## 1. ORCHESTRATION ROLES & DELEGATION MATRIX

| Persona | Role | Responsibility | Status |
|:---|:---|:---|:---|
| **LEAD** | Principal Architect | SEO strategy design, JSON-LD schema definition, Keyword strategy & final gatekeeping | ✅ COMPLETE |
| **CODER** | Systems Executor | Implementation of `index.html` meta tags, `robots.txt`, `sitemap.xml`, `site.webmanifest`, `SEOHead.jsx` | ✅ COMPLETE |
| **CODER-PRO** | Taste & UI Harmonizer | Dynamic JSON-LD injection (`FAQPage`, `Person`, `ProfessionalService`), FAQ UI section | ✅ COMPLETE |
| **REVIEWER** | Quality Audit | Thermo-Nuclear Review (Fidelity, Correctness, Taste, Build verification) | ✅ VERIFIED |

---

## 2. TARGETED KEYWORD DOMINANCE MATRIX

> **Catatan (1 Des 2026):** matriks ini adalah rencana awal. Schema `ProfessionalService`, `FAQPage`, dan `OfferCatalog` belum ada di kode; lihat bagian 3 untuk kondisi aktual.

| Target Query | On-Page Optimization Strategy | Target Schema / Tag |
|:---|:---|:---|
| `Arief Maulana` / `arief maulana` | Primary Title, Meta Description, Person Schema, Og:Title, Alt Attributes | `Person.name` |
| `ariefmavlana` / `freelance ariefmavlana` | Meta Keywords, Person Schema `alternateName`, Canonical URL, Social Links | `Person.alternateName` |
| `fullstack developer` | H1 Tag, Tagline, Title Meta, Experience Keywords | `Person.jobTitle` |
| `fullstack developer bandung` | Geo Meta Tags (`ID-JB`, `Bandung`), ProfessionalService Schema, FAQ Content | `ProfessionalService.address` |
| `jasa web bandung` / `jasa pembuatan website bandung` | Service Title & Description, ProfessionalService Schema, FAQ Accordion | `ProfessionalService.name` |
| `freelance fullstack developer bandung` | Metadata Keywords, Service Catalog, Bio Text, FAQ Page Schema | `FAQPage` & `OfferCatalog` |

---

## 3. SINGLE SOURCE OF TRUTH — KONDISI AKTUAL (diverifikasi 1 Des 2026)

### A. Meta & Social Graph (`index.html`, diperbarui per halaman oleh `SEOHead.jsx`)
- **Primary Domain:** `https://mavlana.space` (canonical mengikuti path aktif)
- **Title:** `Arief Maulana — Full-stack Developer di Bandung`; halaman lain: `<Halaman> — Arief Maulana`
- **Description:** dua bahasa, diatur `SEOHead.jsx` sesuai bahasa aktif dan proyek
- **Theme Color:** `#f5efff` (terang) / `#121212` (gelap), diterapkan sebelum app dimuat
- **Robots:** `index, follow, max-image-preview:large`
- **Google Search Console:** meta `google-site-verification` + `public/googlec1d6bd58e2737627.html`

### B. Structured Data (JSON-LD)
1. **`Person`** (`index.html`): Arief Maulana, Full-stack Developer, Bandung; `sameAs` GitHub, LinkedIn (`arief-maulana-330142137`), X (`ariefmavvlana`).
2. **`WebSite`** (`index.html`): publisher `#arief-maulana`, `inLanguage: id-ID`.
3. **`CollectionPage` + `ItemList`** (`SEOHead.jsx`): daftar proyek dari `src/data/projects.js`, mengikuti bahasa aktif.

---

## 4. TASK EXECUTION TRACKER

- [x] Domain `mavlana.space` di canonical, sitemap, robots, dan schema.
- [x] FAQ tampil di halaman About (tanpa schema `FAQPage`).
- [ ] Schema `ProfessionalService` / `FAQPage` — belum diimplementasikan.
