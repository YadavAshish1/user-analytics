# User Analytics Application

A full-stack application that tracks user interactions on a webpage and displays them in a real-time analytics dashboard.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend (Dashboard) | Next.js, Tailwind CSS, Lucide Icons, date-fns |
| Backend | Node.js, Express |
| Database | MongoDB (Mongoose) — auto-falls back to in-memory if no Docker |
| Tracking Script | Vanilla JavaScript |
| Infrastructure | Docker (optional, for persistent MongoDB) |

## Features

- **Event Tracking**: Captures `page_view` and `click` events with coordinates, session ID, URL, and timestamp
- **Session Management**: Auto-assigns session IDs via `localStorage`
- **Sessions View**: Dashboard table of all sessions with event counts and last-activity time
- **User Journey**: Timeline view of every event in a session in chronological order
- **Click Heatmap**: Canvas-based radial heatmap of click positions per page URL, scaled to viewport

## Project Structure

```
user-analytics/
├── backend/           # Express API + Mongoose models
│   ├── src/
│   │   ├── server.js  # All API routes
│   │   └── models/
│   │       └── Event.js
│   └── .env
├── dashboard/         # Next.js frontend
│   └── src/
│       ├── app/
│       │   ├── page.tsx           # Sessions list
│       │   ├── session/[id]/      # User journey timeline
│       │   └── heatmap/           # Click heatmap
│       ├── components/
│       │   └── Sidebar.tsx
│       └── lib/
│           └── api.ts             # Axios API client
├── tracking/
│   └── tracker.js     # Embeddable tracking script
├── demo/
│   └── index.html     # Demo e-commerce page with tracker included
├── docker-compose.yml # Optional: spin up persistent MongoDB
└── README.md
```

## Setup Instructions

### 1. Prerequisites
- Node.js v18+
- Docker Desktop (optional — only needed for persistent data between restarts)

### 2. Start the Backend

```bash
cd backend
npm install
npm start
```

> The backend will try to connect to `mongodb://localhost:27017`. If MongoDB is not running, it **automatically falls back to an in-memory database** (data resets on each server restart).

The API will be available at `http://localhost:5000`.

### 3. Start the Dashboard

```bash
cd dashboard
npm install
npm run dev
```

Dashboard available at `http://localhost:3000`.

### 4. Open the Demo Page

Open `demo/index.html` in your browser (double-click or use Live Server).

> **Important**: The tracker sends events to `http://localhost:5000`. The demo page and backend must both be running.

### 5. (Optional) Persistent MongoDB via Docker

```bash
docker compose up -d
```

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/events` | Store a new event |
| `GET` | `/api/sessions` | List all sessions with event counts |
| `GET` | `/api/sessions/:sessionId` | Get ordered events for a session |
| `GET` | `/api/heatmap?pageUrl=<url>` | Get click coordinates for a URL |
| `GET` | `/health` | Server + DB health check |

## Assumptions & Trade-offs

- **Session ID in `localStorage`**: Simple and cross-tab persistent. Cookies with `HttpOnly` would be more secure in production but require a server-side component for issuance.
- **In-memory DB fallback**: `mongodb-memory-server` is used as a zero-config fallback so the app runs without any infrastructure setup. Data is lost on server restart — use Docker for persistence.
- **Viewport-relative coordinates**: Click `x/y` are `clientX/clientY` (viewport-relative). They are scaled proportionally to the canvas in the heatmap. For a more precise heatmap, `pageX/pageY` (scroll-aware) or element-relative coordinates could be used.

