---
gse:
  id: TST-025
  type: test
  level: e2e
  sprint: 2
  branch: gse/sprint-02/test/http-smoke
  status: draft
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    validates: [REQ-102]
    derives_from: [TASK-011]
---

# TST-025 — http-build manual smoke check (REQ-102 AC2)

**Goal:** the production build, served over plain http, lets a user add an expense with no thrown error end-to-end.

**Procedure (prepared 2026-12-04):**

1. Build the production bundle: `npm run build` — output in `dist/`, assets at `/assets/…`.
2. Serve it over http: `PORT=3000 npm start` (Vite preview) → <http://localhost:3000>.
   - On this machine it is already running: **<http://localhost:3000>** returns HTTP 200 (`<title>CalcApp</title>`).
3. In a browser: open <http://localhost:3000>, click **Add Expense**, enter an amount / category / date, click **Add**.
4. **Expect:** you land on the dashboard with the new expense listed — no error page, no console error.

**Result:** `pending` — steps prepared and the server is running; awaiting a browser run by the user.

**Honesty note (P15):** `http://localhost` is treated as a *secure context* by modern browsers, so this run exercises the **served production build end-to-end**, not the id-fallback branch specifically. The fallback branch (add works when `crypto.randomUUID` is unavailable) is covered by the automated **TST-016**, which passes. To exercise the fallback in a browser, serve from a **non-localhost http origin** (e.g. the Docker image on a LAN address) or use a browser without `crypto.randomUUID`.
