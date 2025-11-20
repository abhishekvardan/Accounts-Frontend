# AccountFlow Frontend

React + TypeScript dashboard UI powered by Vite, Tailwind CSS, React Query, and Recharts. It consumes the AccountFlow FastAPI backend to visualise account, project, and contact insights.

## Tech Stack

- React 19 with TypeScript
- Vite build tooling
- Tailwind CSS 3.4 for styling
- React Router 7 for routing
- TanStack Query 5 for data fetching/caching
- Axios for HTTP requests
- Recharts for data visualisation

## Project Structure

```
client/
├── public/                 # Static assets
├── src/
│   ├── api/axios.ts        # Axios instance & endpoint map
│   ├── components/ui/      # Reusable UI primitives (Card, DataTable, StatCard)
│   ├── hooks/              # React Query hooks (dashboard, accounts, projects, contacts)
│   ├── layouts/            # App shell with sidebar/top navigation
│   ├── pages/              # Top-level route components (Dashboard, Accounts, etc.)
│   ├── types/              # Shared TypeScript interfaces matching backend schemas
│   ├── utils/              # Helpers (classNames merge, formatting, debounce)
│   └── main.tsx            # Application entry point
├── index.html
├── package.json
└── tailwind.config.js
```

## Environment Variables

Copy `.env.example` (if present) or create `.env` in the `client` folder:

```
VITE_API_URL=http://localhost:8000/api
```

Ensure the backend is running at the specified URL.

## Installation

From the `client` directory:

```powershell
npm install
```

Tailwind CSS post-processing requires `autoprefixer` (already listed in dependencies).

## Development Server

Start the Vite dev server with hot module replacement:

```powershell
npm run dev
```

The app is available at `http://localhost:5173`. API requests proxy directly to `VITE_API_URL`.

## Available Scripts

| Script          | Description                                 |
|-----------------|---------------------------------------------|
| `npm run dev`   | Start development server with HMR           |
| `npm run build` | Create production build in `dist/`          |
| `npm run lint`  | Run ESLint over TS/TSX files                |
| `npm run preview` | Preview the production build locally      |

## Styling Conventions

- Tailwind utility classes are preferred for layout and design.
- Shared styling primitives exist in `src/components/ui/`.
- Use `cn()` from `src/utils/cn.ts` when composing dynamic class names.

## Data Fetching & State

- TanStack Query handles caching, loading, and error states.
- API calls are centralised in `src/hooks/` and backed by `src/api/axios.ts`.
- Shared domain interfaces reside in `src/types/index.ts` for type safety across pages.

## Building for Production

```powershell
npm run build
```

The compiled assets land in `client/dist`. Serve the static output with any SPA-friendly server (e.g., Netlify, Vercel, or `npm run preview`).

## Troubleshooting

- Blank page? Ensure `src/main.tsx` is the entry point and that Vite isn't accidentally loading a stray `main.jsx`.
- API failures? Verify the backend is reachable at `VITE_API_URL` and CORS is configured (FastAPI enables `*` by default in this project).
- Tailwind warnings in editors are expected; run `npm run dev` once to ensure PostCSS plugins compile the styles.

## Deployment Notes

- Provide environment-specific `.env` files (`.env.production`, `.env.development`) as needed.
- Configure caching/CDN for the `dist` bundle when deploying to production.
