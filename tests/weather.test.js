// tests/weather.test.js
const request = require("supertest");
const app = require("../src/server");

describe("Weather API", () => {
  test("GET /api/weather/forecast returns default order", async () => {
    const response = await request(app).get("/api/weather/forecast");
    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(5);
    expect(response.body[0].day).toBe("Monday");
  });

  test("GET /api/weather/forecast?sort=temp returns sorted array", async () => {
    const response = await request(app).get("/api/weather/forecast?sort=temp");
    
    // Will pass because CI is now using Node 20
    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(5);
    expect(response.body[0].day).toBe("Thursday");
    expect(response.body[0].tempC).toBe(25);
  });
});
