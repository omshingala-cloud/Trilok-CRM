# Trilok Infratech CRM

A full-featured, single-page CRM application built with React + Vite, purpose-built for **Trilok Infratech** — a manufacturer of precast RCC concrete products (U-Shape Drains, Box Culverts, FT Flumes, Retaining Walls, Compound Walls, and custom products).

---

## Features

| Module | Description |
|---|---|
| **Dashboard** | KPI cards, revenue charts (area/bar/pie via Recharts), pipeline overview, recent activity |
| **Leads & Deals** | Full lead lifecycle from Inquiry → Quotation → Negotiation → Order Confirmed → Production → Delivery → Payment Collected, with stage-wise Kanban-style tracking |
| **Organizations** | Company/client directory linked to leads |
| **Follow-up Tasks** | Task management with due dates and status tracking for each lead |
| **Product Catalog** | 316+ precast products imported from Vtiger CRM export, searchable and paginated |
| **Quotations** | Generate, view, and manage quotations linked to leads and products |
| **Payments** | Track payment collection status per order |
| **Dispatch & Supply** | Monitor delivery and dispatch status |
| **Reports** | Analytics and sales reports with interactive charts |
| **AI Agents** | Integrated AI automation agents |
| **AI Calling** | ElevenLabs-powered AI voice calling integration |
| **Sales Team** | Team member performance and management |
| **IndiaMart** | IndiaMart lead import and sync |
| **Meta Leads** | Facebook/Meta Leads API integration (access token, form ID, page ID, auto-sync) |
| **Activity Log** | Full audit trail of actions across the CRM |
| **Settings** *(admin only)* | User management, role-based access control (per-page view/edit/export permissions), theme, and API keys |

---

## Tech Stack

- **React 18** with hooks (`useState`, `useEffect`, `useMemo`, `createContext`, `useContext`)
- **Vite 6** — development server and build tool
- **Recharts** — area, bar, and pie charts
- **Lucide React** — icon library
- **Google Fonts** — Outfit + Space Mono loaded dynamically

---

## Product Categories

The catalog covers all major Trilok Infratech product lines:

- **Drainage** — U Shape Drain (Heavy & Light), FT Flume, Drain Covers
- **Structural** — Precast Box Culvert, Earth Retaining Wall
- **Compound** — RCC Prestressed Compound Wall
- **Custom** — Custom high-performance concrete products (M50–M75 grade)

---

## Authentication & Access Control

- Login page with username/password
- Role-based access: `admin` role gets full access including Settings
- Per-user, per-page permissions: **view**, **edit**, **export**
- Admin can manage all users and their permissions from the Settings page

---

## Theming

Supports **dark** (default) and **light** themes. Preference is persisted in `localStorage` (`trilok_theme`).

---

## Getting Started

```bash
# Install dependencies
npm install

# Start development server (http://localhost:5173)
npm run dev

# Build for production
npm run build
```

---

## Project Structure

```
├── index.html                    # HTML entry point
├── vite.config.js                # Vite configuration
├── package.json
├── trilok-infratech-crm.jsx      # Main CRM application (single-file, ~5400 lines)
├── precast-crm.jsx               # Alternate/earlier CRM prototype
├── product_list_output.txt       # Product list export reference
└── src/
    └── main.jsx                  # React root — mounts TrilokCRM
```

