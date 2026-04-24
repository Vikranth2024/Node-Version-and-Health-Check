// src/routes/weather.js
const express = require("express");
const router = express.Router();

const mockForecast = [
  { day: "Monday", tempC: 22, condition: "Sunny" },
  { day: "Tuesday", tempC: 18, condition: "Partly Cloudy" },
  { day: "Wednesday", tempC: 15, condition: "Rain" },
  { day: "Thursday", tempC: 25, condition: "Clear" },
  { day: "Friday", tempC: 20, condition: "Windy" }
];

router.get("/forecast", (req, res) => {
  try {
    const { sort } = req.query;

    if (sort === "temp") {
      // Relies on Node 20+ feature
      const sortedForecast = mockForecast.toSorted((a, b) => b.tempC - a.tempC);
      return res.json(sortedForecast);
    }

    res.json(mockForecast);
  } catch (error) {
    console.error("Error processing forecast:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
