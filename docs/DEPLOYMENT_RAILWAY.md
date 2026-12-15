# Deploying EcoBel on Railway (all four services)

The whole system runs as **one Railway project with four services**, all in
**EU West (Amsterdam)** — the closest Railway region to the Supabase database
(AWS eu-west-1, Ireland). The database and product photos stay on Supabase.

| Service name (use exactly) | Repository | Root directory | What it is |
|---|---|---|---|
| `website-api` | ecobel-website | `/backend` | Storefront API (FastAPI) |
| `storefront` | ecobel-website | `/frontend` | The shop (Next.js) |
| `accounting-api` | ecobel-accounting-system | `/backend` | Admin/accounting API (FastAPI) |
| `admin` | ecobel-accounting-system | `/frontend` | Admin dashboard (Vite, static) |

Settings are entered in the dashboard (Railway's `railway.json`/`railway.toml`
config files are deprecated and new services can't use them).

## 0. Before you start

- Merge the UI-audit pull requests first (ecobel-website #18,
  ecobel-accounting-system #18): they sync the storefront's lock file
  (`npm ci` fails without it) and add `httpx` to the accounting API's
  requirements (it doesn't start without it).
- Plan: **Hobby** ($5/month, includes $5 of usage).
- Workspace → Usage → set an **email alert at $10** and a **hard limit at
  $15**. The hard limit stops every service when reached, so keep it above
  the alert.
- Turn on two-factor sign-in for Railway, GitHub and Supabase.
- Supabase → Connect → copy the **Session pooler** connection string
  (port 5432). Not the direct `db.<ref>.supabase.co` host, not the
  transaction pooler (6543).
- Generate **two different** secret keys (one per API), each on its own:
  `python -c "import secrets; print(secrets.token_urlsafe(48))"`.
  Never reuse the old development key: production refuses to start with it.

## 1. Create the services

New Project → Deploy from GitHub repo → pick the repo; then for each
service: **Settings**

- **Source → Root Directory**: from the table above.
- **Source → Watch Paths**: `/backend/**` or `/frontend/**` to match, so a
  change to one part doesn't redeploy the other.
- **Deploy → Regions**: EU West (Amsterdam). A service's region is chosen
  here; set it before the first real deploy.
- **Networking → Generate Domain** (later replaced by your own domain, §3).

Add the second repo's services to the same project with **+ Create → GitHub Repo**.

## 2. Per-service settings and variables

`${{website-api.RAILWAY_PRIVATE_DOMAIN}}` is a Railway *reference variable*:
type it as shown and Railway fills in the value.

### `website-api`

- Deploy → **Custom Start Command**:
  `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
  (no `--proxy-headers`: on Railway the visitor's address comes from
  X-Real-IP, see `app/client_ip.py`)
- Deploy → **Healthcheck Path**: `/`

| Variable | Value |
|---|---|
| `ENVIRONMENT` | `production` |
| `DATABASE_URL` | Supabase Session pooler URL |
| `SECRET_KEY` | new random key #1 |
| `FRONTEND_ORIGINS` | `https://ecobel-eg.com,https://www.ecobel-eg.com` |
| `SUPABASE_URL` | `https://<project-ref>.supabase.co` |
| `TRUST_X_REAL_IP` | `true` |
| `PORT` | `8080` (fixed, so the storefront can reach it privately) |

### `storefront`

No start command: Railway detects Next.js and runs `npm run start`.
`NEXT_PUBLIC_*` values are built into the pages, so **redeploy after changing
any of them**.

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://ecobel-eg.com` |
| `NEXT_PUBLIC_API_BASE` | `https://api.ecobel-eg.com` (until §3: the website-api's generated domain) |
| `NEXT_PUBLIC_PRODUCT_IMAGE_BASE_URL` | `https://<project-ref>.supabase.co/storage/v1/object/public/product-images` |
| `API_INTERNAL_BASE` | `http://${{website-api.RAILWAY_PRIVATE_DOMAIN}}:8080` |
| `NEXT_PUBLIC_META_PIXEL_ID` | leave unset (Pixel stays off) |

`API_INTERNAL_BASE` lets the shop's server reach the API inside Railway's
private network instead of over the internet. If server-rendered pages show
no products after deploy, delete this variable: the shop then uses
`NEXT_PUBLIC_API_BASE` (slower, but works) — and report it.

### `accounting-api`

- Custom Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Healthcheck Path: `/`

| Variable | Value |
|---|---|
| `ENVIRONMENT` | `production` |
| `DATABASE_URL` | the **same** Session pooler URL |
| `SECRET_KEY` | new random key #2 (different from #1) |
| `FRONTEND_ORIGINS` | `https://admin.ecobel-eg.com` (until §3: the admin's generated domain) |
| `SUPABASE_URL` | `https://<project-ref>.supabase.co` |
| `SUPABASE_SECRET_KEY` | Supabase → Project Settings → API Keys → secret key |
| `STOREFRONT_URL` | `https://ecobel-eg.com` |
| `TRUST_X_REAL_IP` | `true` |

### `admin`

No start command: Railway detects Vite and serves the built files with Caddy
(unknown paths fall back to `index.html`).

| Variable | Value |
|---|---|
| `VITE_API_BASE` | the accounting-api's public `https://…` domain |

Built into the bundle: redeploy after changing it.

## 3. Your domain (DNS at Namecheap)

Railway → service → Settings → Networking → **Custom Domain**, then copy the
record Railway shows into Namecheap → Advanced DNS.

| Domain | Service |
|---|---|
| `ecobel-eg.com`, `www.ecobel-eg.com` | `storefront` |
| `api.ecobel-eg.com` | `website-api` |
| `admin.ecobel-eg.com` | `admin` |
| (Railway's generated domain is fine) | `accounting-api` |

Change only the records for these names. **Don't touch MX records** or any
email on the domain stops working. After the domains work, update
`NEXT_PUBLIC_API_BASE`, `FRONTEND_ORIGINS` (both APIs) and `VITE_API_BASE`
to the final addresses, then redeploy `storefront` and `admin`.

## 4. Check after deploy

1. Each API's domain shows `{"status": "ok", …}`; `/docs` gives 404
   (production mode is on).
2. The shop's home page shows products and photos; view-source contains
   product names (server rendering reached the API).
3. Admin login works; upload a test photo, then delete it.
4. Place one test order from a phone on mobile data; cancel it in the admin.
5. Each service's logs: no "TRUST_X_REAL_IP" warning, no errors.
6. Workspace → Usage after a week: actual monthly cost.

## Notes

- Keep each API at **one replica**: per-minute rate limits are kept in each
  process's memory.
- `render.yaml` stays in the repo for a later move to Render; it isn't used
  on Railway.
- Backups: the weekly encrypted `pg_dump` workflow (every Sunday) lives in
  ecobel-accounting-system: `.github/workflows/weekly-backup.yml`, with
  setup and restore in `ops/backup/BACKUP.md`. It is unchanged by this move.
