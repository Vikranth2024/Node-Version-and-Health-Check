// src/server.js
// WeatherDash API — Express Server Entry Point

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const weatherRoutes = require("./routes/weather");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Routes
app.use("/api/weather", weatherRoutes);

// ============================================================
// FIX #4: Added Health Check Endpoint
// Render will ping this URL to verify the service is alive.
// ============================================================
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

app.get("/", (req, res) => {
  res.json({
    name: "WeatherDash API",
    version: "1.0.0",
    docs: "/api/weather/forecast",
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error." });
});

// Start the server (but only if run directly, not when required by Jest tests)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🌤️  WeatherDash API running on port ${PORT}`);
  });
}

// Export for tests
module.exports = app;
