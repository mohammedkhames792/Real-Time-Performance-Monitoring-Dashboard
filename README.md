# Pulse — Real-Time Performance Monitoring Dashboard

[![Repository](https://img.shields.io/badge/Repository-GitHub-181717?style=flat&logo=github)](https://github.com/mohammedkhames792/realtime-performance-monitoring-dashboard)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict%20Mode-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=flat&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?style=flat&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

A modern, frontend-only observability and system telemetry dashboard built with **React 19**, **Vite**, **TypeScript (Strict Mode)**, **Tailwind CSS v4**, **Zustand**, **Recharts**, **Framer Motion**, **Lucide React**, **Sonner**, and **date-fns**.

Crafted around a dark-first observability palette (`#080D18` background, `#111827` surface, `#172033` secondary surface, `#6366F1` primary indigo, `#10B981` success, `#F59E0B` warning, and `#EF4444` critical accents) with full light-mode support, **Pulse** simulates live metric streams, time-range filtering, server and service health monitoring, threshold-driven alerts, log streaming, traffic analytics, and client-side CSV exports—with zero backend, database, WebSockets, or authentication flows.

---

## Table of Contents
- [Live Demo](#live-demo)
- [Screenshots & Preview](#screenshots--preview)
- [Key Highlights & Architecture Principles](#key-highlights--architecture-principles)
- [Tech Stack](#tech-stack)
- [Features Overview](#features-overview)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Developer](#developer)

---
## Live demo

[Open the live demo](https://real-time-performance-monitoring-da-seven.vercel.app/)

---
---
## Screenshots & Preview

| Dashboard Overview | Nodes & Infrastructure Monitoring |
| :---: | :---: |
| ![Dashboard Overview](public/screenshots/dashboard-overview.jpg) | ![Nodes Monitoring](public/screenshots/nodes-monitoring.jpg) |

| Traffic & Analytics | Mobile Light View |
| :---: | :---: |
| ![Traffic Analytics](public/screenshots/traffic-analytics.jpg) | <img src="public/screenshots/mobile-light.jpg" alt="Mobile Light View" width="240" /> |

---

## Key Highlights & Architecture Principles

- **100% Frontend & Browser-Simulated:** No backend server, no API routes, no database, no WebSockets, and no login/register flows. All metrics, servers, services, alerts, and logs are generated locally in the browser using consistent synthetic telemetry.
- **Controlled Client-Side Monitoring Engine:** Periodically generates new metrics with configurable intervals (`1s`–`10s`), rolling 48-hour history buffers, pause/resume controls, manual refresh, timestamp readouts, and proper interval/listener cleanup.
- **Scoped `localStorage` Persistence:** Persists user preferences (theme, active view, selected time range, widget visibility, and polling interval) in `localStorage` without bloating storage with high-frequency metric streams.
- **Strict TypeScript & Interactive Charts:** Strongly typed telemetry schemas and **Recharts** visualizations with tooltips, interactive series toggles, SLO/threshold lines, and global time-range filtering (`5m` through `24h`).

---

## Tech Stack

| Category | Technology | Purpose |
| :--- | :--- | :--- |
| **Framework** | React 19 + Vite 7 | Fast SPA bundling, code splitting, and instant navigation |
| **Language** | TypeScript (Strict Mode) | Type-safe metrics, servers, services, alerts, logs, and stores |
| **Styling** | Tailwind CSS v4 | Dark-first observability tokens, light mode, and responsive grids |
| **Global State** | Zustand | Domain stores, simulation state, and preference persistence |
| **Data Visualization** | Recharts | Real-time line/area/bar/donut charts, sparklines, series toggles, tooltips |
| **Dates, Motion & UI** | date-fns, Framer Motion, Lucide React, Sonner | Timestamps, smooth drawer/view transitions, icons, toast notifications |

---

## Features Overview

### 1. Real-Time Monitoring Engine & KPI Overview
- **Live KPI Cards:** Total Requests, Requests Per Second (RPS), Average Response Time, CPU Usage, Memory Usage, Network Usage, Error Rate, Active Users, System Uptime, and Overall System Health—each showing current value, previous window comparison, percentage change, trend indicator, mini sparkline, and status dot.
- **Engine Controls & Time Ranges:** Pause/resume streaming, manual refresh, configurable update interval, latest update timestamp, customizable overview widgets, and global time filters (`5m`, `15m`, `30m`, `1h`, `6h`, `24h`).
- **Simulation Note:** All telemetry figures, server states, service checks, alerts, and logs are **locally simulated mock data** for frontend demonstration—not real infrastructure or live production monitoring.

### 2. Performance Charts, Servers, Services & Traffic
- **Performance Analytics:** Interactive charts for Requests Over Time (incoming, successful, failed), Response Time (average, min, max, P95, P99), CPU Usage, Memory Usage, Network Traffic, and Error Rate.
- **Infrastructure & Services:** Filter, search, sort by resource usage, restart or inject simulated failures on individual servers (`Healthy`, `Warning`, `Critical`, `Offline`), and inspect simulated service health (`API Gateway`, `Authentication Service`, `Payment Service`, `Notification Service`, `Database Service`, `Background Workers`) with live health-check runs and dependency navigation.
- **Traffic & User Analytics:** Active users, requests per minute, traffic sources, geographic distribution, device and browser breakdowns, top endpoints, and top-performing services.

### 3. Alerts, Logs Explorer & CSV Export
- **Alerts & Incident Management:** Live alert feed (`Critical`, `Warning`, `Info`) triggered by threshold rules with deduplication and cooldowns, incident simulation, details drawer with timeline, acknowledging, resolving, auto-resolution, and clearing resolved alerts.
- **Logs Explorer & CSV Export:** Filterable live log stream (`INFO`, `WARNING`, `ERROR`, `DEBUG`) by level, service, or search term with pause/resume buffering, expandable metadata, and direct browser **CSV export** (with formula-injection protection) for performance metrics, server snapshots, alert history, and application logs.

---

## Project Structure

```text
index.html                  Vite entry point
vercel.json                 Vercel deployment configuration
vite.config.ts              Vite build configuration
public/
└── screenshots/            README preview captures
src/
├── app/                    App shell, error boundary, and view router
├── components/
│   ├── charts/             TimeSeriesChart, MiniChart, and Sparkline
│   ├── layout/             Header, Sidebar, Toolbar, GlobalSearch, Notifications, Export/Widgets menus
│   └── ui/                 Reusable primitives (Badge, Button, Card, Drawer, Inputs, Popover, Segmented)
├── constants/              Time ranges, thresholds, navigation, server & service seeds
├── features/               Domain views (overview, analytics, infrastructure, services, traffic, alerts, logs)
├── hooks/                  Monitoring engine loop, KPI computation, range bucketing, chart theme, dismiss
├── lib/                    Pure helpers (CSV exporter, formatting, KPIs, series math, traffic distributions)
├── services/               Browser simulation engines (metrics, servers, services, alerts, logs)
├── stores/                 Zustand stores (dashboard, monitoring, metrics, servers, services, alerts, logs)
├── types/                  Strict TypeScript interfaces
└── utils/                  Classname utility
```

---

## Getting Started

### Prerequisites
- **Node.js** (v18.18+ or v20+ recommended)
- **npm**, **pnpm**, or **yarn**

### Installation & Local Development

```bash
# 1. Clone the repository
git clone [https://github.com/mohammedkhames792/realtime-performance-monitoring-dashboard.git](https://github.com/mohammedkhames792/realtime-performance-monitoring-dashboard.git)

# 2. Navigate into the project directory
cd realtime-performance-monitoring-dashboard

# 3. Install dependencies
npm install

# 4. Start the development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Quality Checks & Build

```bash
# Type-check with TypeScript
npm run typecheck

# Build for production
npm run build

# Preview production build locally
npm run preview
```

---

## Developer

**Mohamed Khamis** — Front-End Developer

[![GitHub](https://img.shields.io/badge/GitHub-Account-181717?style=flat&logo=github)](https://github.com/mohammedkhames792)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Profile-0A66C2?style=flat&logo=linkedin)](https://www.linkedin.com/in/mohamed-khamis-b50485270/)
[![Portfolio](https://img.shields.io/badge/Portfolio-Website-0F172A?style=flat&logo=google-chrome)](https://my-portfolio-three-lemon-10.vercel.app/)
