# Deploying the AI Study Hub NestJS Backend

This `backend/` folder is a reverse-engineered **NestJS 12 + Prisma 6 + PostgreSQL** API matching all frontend endpoints in `src/api/endpoints/` (Auth, Users, Categories, Courses/CMS, Modules/Lessons/Quizzes/Practice, Carts, Orders, Manual/Webhook Payment Confirmation, Enrollments, Student/Instructor Dashboards, Wishlists, and File Uploads).

---

## Option A — Railway (Fastest Managed Deploy)

1. Go to [railway.app](https://railway.app) → **New Project → Deploy from GitHub repo** → select **`ChthonicCream/AI-web`**.
2. In the service **Settings → Source → Root Directory**, set:
   ```text
   backend
   ```
3. In the same Railway project, click **+ New → Database → Add PostgreSQL**.
4. Open your Backend service **Variables** and set:
   - `PORT` = `3002`
   - `DATABASE_URL` = `${{Postgres.DATABASE_URL}}` (reference the Postgres service)
   - `JWT_SECRET` = *(generate a 32+ char random string)*
   - `JWT_EXPIRES_IN` = `7d`
   - `ADMIN_API_TOKEN` = *(generate a 32+ char random string — you will reuse this in Vercel as `NEST_ADMIN_TOKEN`)*
   - `GOOGLE_CLIENT_ID` = `512693792354-2ohcffmpfjgp37monmgmi45sqvb64upu.apps.googleusercontent.com`
   - `CORS_ORIGINS` = `https://ai-web-eight-swart.vercel.app,http://localhost:3000` *(add your custom domain later, e.g. `https://ai-hub.ap.vn`)*
   - `PUBLIC_API_URL` = `https://<your-railway-domain>.up.railway.app`
   - *(Optional, recommended for persistent uploads)* `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_FOLDER=ai-study-hub`
5. Railway will build from `backend/Dockerfile` (`prisma db push --skip-generate && node dist/main.js`).
6. *(Optional)* Seed sample categories, courses, and demo accounts (`admin@ai-study-hub.local` / `Admin123!`, `student@ai-study-hub.local` / `Student123!`):
   - Using Railway CLI or one-off shell in the `backend` service:
     ```bash
     npm run prisma:seed
     ```
7. *(Optional)* Add your own custom API subdomain (e.g., `api.ai-hub.vn`) under **Service → Settings → Networking → Custom Domain**, and update `PUBLIC_API_URL` to `https://api.ai-hub.vn`.

---

## Option B — Render

1. Create a **PostgreSQL** database on [render.com](https://render.com) and copy its **Internal Database URL**.
2. Create a **Web Service** connected to `ChthonicCream/AI-web` with:
   - **Root Directory:** `backend`
   - **Runtime:** `Docker` (uses `backend/Dockerfile`) or `Node` (`npm install && npx prisma generate && npm run build`, start `npm run start:prod`).
3. Add the same environment variables listed in Option A (`DATABASE_URL`, `JWT_SECRET`, `ADMIN_API_TOKEN`, `GOOGLE_CLIENT_ID`, `CORS_ORIGINS`, `PUBLIC_API_URL`), then run `npm run prisma:seed` in the Render Shell.

---

## Option C — Self-Hosted Ubuntu VPS (Docker Compose + Caddy HTTPS)

1. SSH into your VPS, clone `ChthonicCream/AI-web`, and enter `backend/`:
   ```bash
   git clone https://github.com/ChthonicCream/AI-web.git
   cd AI-web/backend
   cp .env.example .env
   ```
2. Edit `.env` with strong `JWT_SECRET`, `ADMIN_API_TOKEN`, `CORS_ORIGINS`, and `PUBLIC_API_URL=https://api.ai-hub.vn`.
3. Start PostgreSQL + NestJS API:
   ```bash
   docker compose up -d --build
   docker compose exec api npm run prisma:seed
   ```
4. Point `api.ai-hub.vn` `A` record to your VPS IP and put Caddy in front (`/etc/caddy/Caddyfile`):
   ```caddy
   api.ai-hub.vn {
     reverse_proxy localhost:3002
   }
   ```
   Reload Caddy (`sudo systemctl reload caddy`) for automatic HTTPS.

---

## Final Step: Point Your Vercel Frontend to Your New Backend

1. Open [Vercel Environment Variables](https://vercel.com/chthonic-cream/ai-web/settings/environment-variables).
2. Update:
   - `NEXT_PUBLIC_API_URL` = `https://<your-new-backend-domain>`
   - `NEST_API_BASE_URL` = `https://<your-new-backend-domain>`
   - `NEST_ADMIN_TOKEN` = *(the exact `ADMIN_API_TOKEN` value you set on your backend)*
3. Trigger a **Redeploy** on Vercel so `NEXT_PUBLIC_API_URL` is baked into the client bundle.
4. Test `GET https://<your-new-backend-domain>/health` → should return `{"ok":true}`.
