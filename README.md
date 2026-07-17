# Yumi's Cake Shop

Premium public website + Supabase-backed admin dashboard for Yumi's Cake Shop (568 Sampaguita Street, Multinational Village, Parañaque City · 0917-566-4237).

Built with vanilla HTML/CSS/JS (no framework, no build step) so it can be deployed as-is to Vercel and edited directly.

## Stack
- **Frontend**: HTML, CSS, vanilla JS (native ES modules), Chart.js via CDN for admin charts only
- **Backend**: Supabase (Postgres, Auth, Storage, Row Level Security)
- **Hosting**: GitHub + Vercel (static site, no build command needed)

## Getting started
1. Follow [`supabase/README.md`](supabase/README.md) to create your schema, seed sample data, and set your project URL in [`js/config.js`](js/config.js).
2. Serve the folder with any static server (e.g. VS Code "Live Server", or `npx serve`) — opening `index.html` via `file://` will block ES module imports and Supabase requests, so a local HTTP server is required.
3. Visit `/index.html` for the public site and `/admin/login.html` for the dashboard.

## Structure
```
css/            base tokens, layout, components, animations, public-page styles
js/             config, Supabase client, shared utils/components, public-page scripts
admin/          dashboard shell + one HTML page per module, admin/js for auth + CRUD
images/         SVG logo/favicon (no stock photography — see images/README.md)
supabase/       schema.sql, seed.sql, and setup instructions
```

## Deployment
- Push this repo to GitHub, then import it into Vercel as a static project (no build command, no output directory override needed).
- Set the real Supabase URL in `js/config.js` before deploying.
