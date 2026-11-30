
jest.mock("../backend/db", () => ({
    query: jest.fn().mockResolvedValue({ rows: [] })
}));

process.env.JWT_SECRET =
    process.env.JWT_SECRET || "test-secret-for-automated-tests";

const request = require("supertest");
const jwt = require("jsonwebtoken");
const pool = require("../backend/db");
const app = require("../backend/server");

const token = jwt.sign(
    { id: 123 },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
);

describe("Glucose readings API validation", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("should reject glucose values below 40", async () => {
        const response = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send({
                reading_date: new Date().toISOString().slice(0, 10),
                reading_type: "Morning",
                glucose_level: 30
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toContain("between 40 and 600");
    });

    test("should reject future reading dates", async () => {
        const tomorrow = new Date();
        tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);

        const futureDate = tomorrow.toISOString().slice(0, 10);

        const response = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send({
                reading_date: futureDate,
                reading_type: "Morning",
                glucose_level: 100
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(
            "Future dates are not allowed"
        );
    });

    test("should reject a fifth reading in one day", async () => {
        pool.query.mockResolvedValueOnce({
            rows: [{ count: "4" }]
        });

        const response = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send({
                reading_date: new Date().toISOString().slice(0, 10),
                reading_type: "Morning",
                glucose_level: 120
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(
            "Maximum four readings allowed per day"
        );
    });

    test("should reject duplicate reading slots", async () => {
        pool.query
            .mockResolvedValueOnce({ rows: [{ count: "0" }] })
            .mockRejectedValueOnce({ code: "23505" });

        const response = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send({
                reading_date: new Date().toISOString().slice(0, 10),
                reading_type: "Morning",
                glucose_level: 120
            });

        expect(response.statusCode).toBe(409);
        expect(response.body.message).toContain("already exists");
    });
});
