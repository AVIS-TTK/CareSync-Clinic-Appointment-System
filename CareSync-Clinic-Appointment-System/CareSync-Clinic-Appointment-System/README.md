# CareSync Medical Clinic — Outpatient Appointment & Schedule Portal

A React web application for managing outpatient clinic appointments, physician schedules, and consultation workflows.

## Tech Stack
- **React 18** (with React Hooks: `useState`, `useEffect`)
- **React Router DOM v6** (`BrowserRouter`, `Routes`, `Route`, `Navigate`, `Link`, `useNavigate`, `useLocation`)
- **Zustand** (Global state management across Patient, Staff, and Physician portals)
- **Axios** (HTTP client with request interceptors and persistent local storage adapter)
- **Tailwind CSS** (Responsive clinical interface)

## Local Development
```bash
npm install
npm run dev
```

## Production Build & Vercel Deployment
1. Rename the root project folder to your **Group Name** before submitting or pushing to GitHub.
2. Push the repository to GitHub and import it into [Vercel](https://vercel.com).
3. Vercel automatically detects **Vite** (`npm run build`, output folder `dist`).
4. `vercel.json` is preconfigured to rewrite all routes to `/index.html` so direct links and refreshes never return a 404 error.
