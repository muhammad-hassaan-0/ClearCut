# Clear Cut Frontend

This is the web client for Clear Cut, built with Next.js and TypeScript.

It provides a clean image upload workflow, mode selection (`quality` or `speed`), responsive previews, and one-click PNG download.

## Stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- CSS Modules
- ESLint

## Run Locally

```bash
npm install
npm run dev
```

Frontend runs at http://localhost:3000

Set backend URL in `.env.local`:

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

## Scripts

- `npm run dev`: start development server
- `npm run build`: create production build
- `npm run start`: run production server
- `npm run lint`: run ESLint

## UX Notes

- Mobile responsive upload and preview layout.
- Small original preview and larger output preview.
- Download action is intentionally placed outside the output preview box for layout stability.

## Key Files

- `src/app/layout.tsx`: app metadata and root layout
- `src/app/page.tsx`: upload, mode switch, API integration, preview/download flow
- `src/app/page.module.css`: component styling and responsive behavior
