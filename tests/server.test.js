
const request = require("supertest");
const app = require("../backend/server");
const pool = require("../backend/db");

describe("Sweety Blood Glucose Tracker API", () => {
    test("GET / should return a successful API response", async () => {
        const response = await request(app).get("/");

        expect(response.statusCode).toBe(200);
        expect(response.text).toContain("API is running");
    });

    test("GET /api/readings should reject requests without authentication", async () => {
        const response = await request(app).get("/api/readings");

        expect(response.statusCode).toBe(401);
        expect(response.body.message).toBe(
            "Access denied. Please log in."
        );
    });
});

afterAll(async () => {
    await pool.end();
});
