# Subly

A subscription management dashboard: track recurring payments, see what is due next, analyze spending and keep to a budget. Frontend only, with sample data and `localStorage`.

**Live demo:** https://subly-dashboard-chi.vercel.app

![Subly dashboard on desktop and phone](docs/screenshots/subly-1-cover.png)

**Stack:** React 19, TypeScript, Tailwind CSS 4, Framer Motion, Recharts, Lucide icons, React Router, Vite.

## Run it

Needs Node.js 22.12 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
```

| Command           | What it does                      |
| ----------------- | --------------------------------- |
| `npm run dev`     | Development server                |
| `npm run build`   | Type-check, then build to `dist/` |
| `npm run preview` | Serve the production build        |
| `npm test`        | Billing and analytics tests       |
| `npm run format`  | Format the code with Prettier     |

To deploy, publish `dist/` to any static host. `vercel.json` and `public/_redirects` already send every route to `index.html` on Vercel and Netlify.

## Pages

| Route                                     | Page                                                                               |
| ----------------------------------------- | ---------------------------------------------------------------------------------- |
| `/`                                       | Landing page                                                                       |
| `/login`, `/register`, `/forgot-password` | Sign-in pages                                                                      |
| `/app/dashboard`                          | Totals, 30-day payment runway, comparison, categories, transactions, mini calendar |
| `/app/subscriptions`                      | Add, edit, pause, cancel, delete, search, filter, sort, grid and list views        |
| `/app/analytics`                          | Five interactive charts, each with a table view                                    |
| `/app/calendar`                           | Payments by day, with keyboard navigation                                          |
| `/app/budget`                             | Monthly budget, category limits, alerts, forecast                                  |
| `/app/settings`                           | Profile, account, preferences, notifications, security                             |
| `/app/help`                               | Searchable help topics and a contact form                                          |

Press Ctrl K (or ⌘K) anywhere in the app to search.

## Project structure

```
src/
  components/   Shared building blocks
    brand/      Subly logo and service logos
    charts/     Chart card, tooltip, donut, sparkline, shared chart styles
    layout/     Sidebar, top bar, page header
    ui/         Buttons, fields, dialogs, menus, toasts, empty states
  features/     One folder per area: dashboard, subscriptions, analytics, budget...
  pages/        One component per route
  store/        App state: context, reducer, saving
  lib/          Pure logic: billing dates, analytics, money, notifications
  data/         Service catalog, categories, currencies, sample data, landing copy
  i18n/         English, Spanish and French text
  hooks/        Theme, overlays, popovers, media queries
  styles/       Design tokens and base styles
```

### How the numbers work

Payments are never stored. `lib/billing.ts` derives every past and future payment from one billing date plus the cycle, and `lib/analytics.ts` builds each total and chart from those. Change a subscription and every page follows.

- **Monthly spending** averages all plans to one month, so a $120 yearly plan counts as $10.
- **Calendar and budget** use the real charge on its real date.
- **Price changes** are kept in a history, so past payments keep the old price.

## Make it yours

| To change                      | Edit                                                                            |
| ------------------------------ | ------------------------------------------------------------------------------- |
| Colors, light and dark         | The variables at the top of `src/styles/index.css`                              |
| Landing page text, plans, FAQ  | `src/data/marketing.ts`                                                         |
| Services offered in the picker | `src/data/services.ts`, plus a logo in `src/assets/logos/` named after the `id` |
| Sample subscriptions           | `src/data/demo.ts`                                                              |
| App text or a new language     | `src/i18n/`. TypeScript reports any missing text                                |

## Before you launch

These parts are placeholders and need real ones:

- **Sign-in.** Any email with an 8-character password works. Passwords are checked for length and never stored. Replace the marked timeouts in `LoginPage`, `RegisterPage` and `ForgotPasswordPage` with calls to your backend, and connect the social buttons to an OAuth provider.
- **Two-factor sign-in, device list and contact form.** Interface only.
- **Exchange rates.** Fixed sample rates in `src/data/currencies.ts`.
- **Testimonials.** Sample quotes, labeled as such on the page. Replace them with real reviews and remove the label.
- **Pricing.** Example plans and prices.
- **Service prices.** Typical US prices used to pre-fill the form. They may be out of date.

## Logos and font

Service logos come from [Dashboard Icons](https://github.com/homarr-labs/dashboard-icons) (Apache 2.0). They are trademarks of their owners and are used here only to identify each service. If you add a service that has no bundled logo but has a website, the app loads its icon from Google's favicon service, then falls back to the first letter of the name.

The typeface is [Onest](https://fontsource.org/fonts/onest) (SIL Open Font License), served from the app itself.
