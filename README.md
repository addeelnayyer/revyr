# Revyr — Call Management POC

A proof-of-concept SaaS dashboard for call management with CRM integration status tracking.

## Tech Stack

- **React 19** + TypeScript
- **Vite 8** (build tool)
- **Tailwind CSS v4** (styling)
- **TanStack Query** (data fetching & caching)
- **React Router v6** (routing)
- **MSW** (Mock Service Worker for API mocking)
- **Lucide React** (icons)

## Screens

| Screen | Route | Description |
|--------|-------|-------------|
| Call Logs | `/calls` | Paginated, filterable table of all calls |
| Call Details | `/calls/:id` | Full metadata, audio player, transcript |
| Users | `/users` | User directory with roles and stats |
| User Details | `/users/:id` | Profile, recent calls, assigned devices |
| Devices | `/devices` | Device inventory with status tracking |
| CRM Status | `/crm-status` | Integration cards for Salesforce, HubSpot, Zoho |

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

All API calls are intercepted by MSW — no backend required.

## Project Structure

```
src/
├── api/           # TanStack Query hooks + API client
├── components/
│   ├── ui/        # Button, Badge, Card
│   ├── layout/    # AppShell, Sidebar, PageContainer
│   ├── data-table/# Generic DataTable<T>
│   ├── audio-player/
│   ├── transcript/
│   ├── states/    # Loading, Empty, Error states
│   └── filters/   # SearchInput, StatusFilter
├── pages/         # Route-level page components
├── mocks/         # MSW handlers + fixture data
├── types/         # Shared TypeScript types
├── lib/           # Utility functions
├── routes.tsx     # Router config
└── App.tsx        # Root (QueryClient + Router)
```

## Features

- ✅ Responsive design (mobile sidebar, card layout on small screens)
- ✅ Loading skeletons, empty states, error states on every page
- ✅ Reusable DataTable with sorting and pagination
- ✅ Simulated audio player with transcript sync
- ✅ CRM connect/disconnect/retry actions (mock)
- ✅ Debounced search, status filters, direction filters

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Type-check + production build |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview production build |
