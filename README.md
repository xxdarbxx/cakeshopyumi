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
1. Push this repo to GitHub (`git push -u origin master`, assuming `origin` already points at your GitHub repo).
2. In [Vercel](https://vercel.com/new), import the GitHub repo. It's a static site, so:
   - **Framework Preset**: "Other"
   - **Build Command**: leave empty
   - **Output Directory**: leave as root (`.`)
3. Make sure `js/config.js` has your real `SUPABASE_URL` committed before deploying — Vercel serves the file as-is, there's no env-var injection step for a build-less static site.
4. In Supabase, add your Vercel domain (e.g. `https://cakeshopyumi.vercel.app`) under **Authentication → URL Configuration → Redirect URLs** so login works from production.
5. Once live, `/admin/login.html` is reachable at `https://<your-domain>/admin/login.html` — consider it a "hidden" route (no public link to it besides the footer) rather than access-controlled by Vercel itself; all real protection comes from Supabase Auth + RLS.
