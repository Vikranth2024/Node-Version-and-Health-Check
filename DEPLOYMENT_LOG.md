# DEPLOYMENT_LOG.md

> Deployment debugging log for WeatherDash — Node Version & Health Check.

---

## 1. What Failed?

### Error 1: Node Version Mismatch (GitHub Actions)
```text
TypeError: mockForecast.toSorted is not a function
    at /home/runner/work/weatherdash/weatherdash/src/routes/weather.js:21:40
```

### Error 2: Health Check Timeout (Render)
```text
Your service deployment was cancelled because it never became healthy.
The health check path '/' returned 404 Not Found.
```

---

## 2. Root Cause Analysis

Explain the root cause for each issue:

| Issue | Why it fails |
|---|---|
| **Node.js Feature Support** | The app uses `Array.prototype.toSorted()`, which was introduced in Node.js v20.0.0. GitHub Actions was hardcoded to use Node 18, and Render defaults to older Node versions if not explicitly told otherwise. |
| **Missing Check** | The application did not have a dedicated `/health` route, and Render was not configured to look for one. Without a valid 200 OK response from a health check path, Render assumes the container failed to boot properly. |

---

## 3. Fixes Applied

### Fix 1 — Environment Configurations:
- How did you pin the Node version locally (package.json)?: Added `"engines": { "node": ">=20.0.0" }`.
- How did you pin the Node version in CI (GitHub Actions)?: Changed `node-version: '18'` to `node-version: '20'` in `.github/workflows/ci.yml`.
- How did you pin the Node version on Render (render.yaml)?: Added `NODE_VERSION: '20'` under the `envVars` section.

### Fix 2 — Health Check Implementation:
- What route did you add to the Express app?: Added `app.get("/health", ...)` returning a 200 status and a JSON payload with `status: "ok"`.
- How did you configure Render to ping this route?: Added `healthCheckPath: /health` to `render.yaml`.

---

## 4. Verification

- **GitHub Actions**: (Screenshot of green CI run on Node 20)
- **Render Dashboard**: (Screenshot of deployed service with "Healthy" status)

---

## 5. Key Takeaways

"Works on my machine" bugs are often caused by dependency and language version mismatches across environments. Always explicitly declare the required Node version in `package.json` (`engines`), CI/CD workflows, and hosting platforms. Additionally, always implement a dedicated health check endpoint so infrastructure knows your application is ready to serve traffic.
