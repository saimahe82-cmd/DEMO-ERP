# DEMO-ERP — College Leave & Student Management Portal

A full-stack portal for students, faculty, HODs and an administrator. This repository is named **DEMO-ERP**; the app itself is the ERP / College Leave System.

- **Backend:** Node.js + Express API, MongoDB (Mongoose)
- **Frontend:** React (Create React App)
- The frontend talks to the backend over HTTP. The backend stores data in MongoDB.

---

## 1. Project structure

```
backend/    API server, routes, controllers, models, middleware, .env.example
frontend/   React app, pages, services, .env.example
```

Two `.env.example` files are templates. Copy them to `.env` and fill in the values:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

`.env` files are gitignored — they stay on your machine.

---

## 2. Pick a mode

| Mode | When to use | Needs MongoDB? |
|---|---|---|
| **Demo** | Test logins and UI quickly | No |
| **Normal** | Real users and real data | Yes (MongoDB Atlas) |

---

## 3. Run locally — demo mode (no database)

**Terminal 1 — backend**

`backend/.env`:
```
DEMO_MODE=true
FRONTEND_URL=http://localhost:3000
```

```bash
cd backend
npm install
npm start
```

Backend runs at `http://localhost:5000/api`. Health check: `http://localhost:5000/api/health`.

**Terminal 2 — frontend**

`frontend/.env`:
```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_DEMO_MODE=true
```

```bash
cd frontend
npm install
npm start
```

Frontend opens at `http://localhost:3000`.

### Demo accounts (password `Demo@123` for all)

| Role | Email | Login page | Lands on |
|---|---|---|---|
| Student | `student@demo.com` | `/student-login` | `/student-dashboard` |
| Faculty | `faculty@demo.com` | `/faculty-login` | `/faculty-dashboard` |
| HOD | `hod@demo.com` | `/hod-login` | `/hod-dashboard` |

With `REACT_APP_DEMO_MODE=true`, each login page shows a **Fill demo credentials** button.

> Demo mode data is only in memory. Dashboards that read leave requests, users or notifications still need a real database.

---

## 4. Run locally — normal mode (with database)

**Step 1 — MongoDB Atlas**

1. Create a free cluster at https://www.mongodb.com/atlas.
2. Database Access → create a user + password.
3. Network Access → allow your IP (or `0.0.0.0/0` for testing).
4. Connect → copy the `mongodb+srv://...` string.

**Step 2 — `backend/.env`**

| Variable | Meaning |
|---|---|
| `MONGODB_URI` | Atlas connection string |
| `JWT_SECRET` | Long random string; signs user logins |
| `JWT_ADMIN_SECRET` | Different long random string; signs admin logins |
| `JWT_EXPIRES_IN` | User token lifetime, e.g. `7d` |
| `ADMIN_USERNAME` | Admin panel username |
| `ADMIN_PASSWORD` | Admin panel password |
| `FRONTEND_URL` | Exact frontend address (`http://localhost:3000`) |
| `NODE_ENV` | `development` locally, `production` on server |
| `PORT` | `5000` locally; leave unset on Render |
| `TRUST_PROXY` | `1` behind Render/nginx; blank locally |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | Email for password reset (optional) |
| `DEMO_MODE` | `false` |

Generate secrets with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Step 3 — `frontend/.env`**

```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_DEMO_MODE=false
```

**Step 4 — start both apps** (same commands as in section 3, with `DEMO_MODE=false`).

Only the admin can create student, faculty and HOD accounts. Log in at `/admin` with `ADMIN_USERNAME` and `ADMIN_PASSWORD`.

---

## 5. Main pages

| Page | URL | Who |
|---|---|---|
| Welcome | `/` | Everyone |
| Admin login | `/admin` | Admin |
| Student login | `/student-login` | Student |
| Faculty login | `/faculty-login` | Faculty / OD checker |
| HOD login | `/hod-login` | HOD |
| Student dashboard | `/student-dashboard` | Student |
| Faculty dashboard | `/faculty-dashboard` | Faculty |
| HOD dashboard | `/hod-dashboard` | HOD |
| Apply leave / OD | `/apply-leave`, `/apply-od` | Student |

---

## 6. Deploy

### Backend on Render

1. New → **Web Service** → connect the GitHub repo.
2. **Root Directory:** `backend`
3. **Build Command:** `npm install`
4. **Start Command:** `npm start`
5. **Health Check Path:** `/api/health`
6. **Environment:** add every variable from the table in section 4. Set `FRONTEND_URL` to your live frontend URL and `TRUST_PROXY=1`.

> Render does not read your `.env` file — variables must be added in the dashboard.

### Frontend on Vercel (or Render Static Site)

1. Import the repo, **Root Directory:** `frontend`.
2. **Build Command:** `npm install && npm run build`
3. **Output / Publish Directory:** `build`
4. **Environment Variables:**
   ```
   REACT_APP_API_URL=https://your-backend.onrender.com/api
   REACT_APP_DEMO_MODE=false
   CI=false
   ```
   `CI=false` stops Create React App from turning unused-variable warnings into build failures.

5. Redeploy after changing any `REACT_APP_*` variable — they are baked in at build time.

### Check the deployment

Open `https://your-backend.onrender.com/api/health`. You should see:

```json
{"success": true, "database": "connected"}
```

Then open the frontend and log in.

**Note:** Render's free Web Service sleeps when idle; the first request after inactivity can take ~30 seconds. Paid plans stay awake.

---

## 7. Common problems

| Problem | Fix |
|---|---|
| `ERROR: JWT_SECRET not set` | Add `JWT_SECRET` (or `DEMO_MODE=true`) in Render → Environment |
| `Account not found` on login | Create the user from the admin panel first, or use demo accounts |
| CORS error in browser | `FRONTEND_URL` on the backend must exactly match the frontend URL |
| Frontend calls `localhost:5000` after deploy | Set `REACT_APP_API_URL` and rebuild the frontend |
| `"database": "disconnected"` | Check `MONGODB_URI` and Atlas Network Access IP allowlist |
| Atlas cluster paused | Atlas free clusters pause after 30 days of no connections; resume it in the Atlas UI |
| Vercel build fails on ESLint warnings | Set `CI=false` and redeploy |
| Login works but data pages are empty | Demo mode has no stored data; use normal mode with MongoDB |

---

## 8. Commands reference

| Location | Command | What it does |
|---|---|---|
| `backend/` | `npm start` / `npm run dev` | Start API on port 5000 |
| `frontend/` | `npm start` / `npm run dev` | Start React dev server on port 3000 |
| `frontend/` | `npm run build` | Create production files in `build/` |
| `frontend/` | `npm test` | Run tests |

> Never enable `DEMO_MODE` on a public production site — it accepts fixed passwords.
