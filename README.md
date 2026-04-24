# 🌤️ WeatherDash — Solution (Fix the Broken Deploy #4)

> ⚠️ **This is the SOLUTION repo.** For the broken starter, see `lu-8.9-Node-Version-and-Health-Check`.

---

## Summary of Fixes

| Fix # | What Changed | Files Modified |
|-------|---|---|
| 1 | Added `engines` field for Node 20+ | `package.json` |
| 2 | Added Server `GET /health` route | `src/server.js` |
| 3 | Added `NODE_VERSION` and `healthCheckPath` | `render.yaml` |
| 4 | Updated `node-version` to `20` | `.github/workflows/ci.yml` |

---

## Detailed Fix Breakdown

### Problem 1: The Code Relies on Node 20
The `src/routes/weather.js` file uses this line:
```javascript
const sortedForecast = mockForecast.toSorted((a, b) => b.tempC - a.tempC);
```
`Array.prototype.toSorted()` is a fantastic addition to Javascript that returns a *new* sorted array without mutating the original. **However, it was only introduced in Node.js v20.0.0.** If the code runs on Node 18 (which many CI agents and PaaS providers default to), it crashes with `TypeError: mockForecast.toSorted is not a function`.

### Fix 1 — Local Enforcement (`package.json`)
```diff
   "main": "src/server.js",
+  "engines": {
+    "node": ">=20.0.0"
+  },
   "scripts": {
```
This tells local developers and some automated tools that they MUST use Node 20 or higher.

### Fix 2 — CI Enforcement (`.github/workflows/ci.yml`)
```diff
       - name: Setup Node.js
         uses: actions/setup-node@v4
         with:
-          node-version: '18'
+          node-version: '20'
```
This fixes the GitHub Actions build so it tests your code using the correct platform version.

### Fix 3 — Production Enforcement (`render.yaml`)
```diff
     envVars:
       - key: NODE_ENV
         value: production
+      - key: NODE_VERSION
+        value: '20'
```
Render looks for the `NODE_VERSION` environment variable to determine which Node runtime to build and deploy your container with.

---

### Problem 2: Missing Health Check
Even with the Node version fixed, Render might mark the deployment as failed because it doesn't know how to confirm the app actually started successfully. 

### Fix 4 — Application Endpoint (`src/server.js`)
```javascript
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});
```
We provide a lightweight endpoint that requires no database connections — it just proves the Express server is up and listening.

### Fix 5 — Render Configuration (`render.yaml`)
```diff
     plan: free
     buildCommand: npm install
     startCommand: npm start
+    healthCheckPath: /health
```
This tells Render's load balancers to ping `http://your-app/health`. Until you get a 200 OK from that path, Render will not route real internet traffic to the deployment.

---

## Rubric Mapping

| Points | Criteria | How Satisfied |
|--------|----------|---------------|
| 3 | `engines`, `NODE_VERSION`, and GitHub action updated to Node 20 | ✅ All 3 layers synchronized |
| 3 | `GET /health` added and `healthCheckPath` configured | ✅ Express route + `render.yaml` property |
| 2 | Screenshots provided showing green statuses | ✅ Test locally or via forks |
| 2 | `DEPLOYMENT_LOG.md` is filled out | ✅ Root cause analysis documented |
| **10** | **Total** | |
