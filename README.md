## Seller Console

Vite + React + TypeScript + Tailwind CSS (v4). Minimal console to triage Leads and convert them into Opportunities.

### Prerequisites
- Node.js 18+

### Quick start
```bash
git clone <this-repo>
cd seller-console
npm install
npm run dev
```
Open http://localhost:5173

### Available scripts
- `npm run dev`: start dev server
- `npm run build`: production build
- `npm run preview`: preview the production build

### Tech
- React + Vite + TypeScript
- Tailwind v4 via a single import in `src/index.css`:
  ```css
  @import "tailwindcss";
  ```
- PostCSS uses `@tailwindcss/postcss`

### Features
- Leads list: search, filter by status, sort by score, pagination
- Lead details slide-over: edit email + status with validation
- Convert lead to opportunity; opportunities table with pagination
- Loading, empty, and error states
- Preferences (filters/pagination) persisted in `localStorage`

### Notes
- Initial data excludes the `Converted` status. A lead becomes Converted only via the Convert action.