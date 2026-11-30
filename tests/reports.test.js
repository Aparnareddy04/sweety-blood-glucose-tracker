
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

describe("Glucose reports API", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("should reject daily report when date is missing", async () => {
        const response = await request(app)
            .get("/api/reports/daily")
            .set("Authorization", `Bearer ${token}`);

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe("Please provide a date");
        expect(pool.query).not.toHaveBeenCalled();
    });

    test("should reject an invalid calendar date", async () => {
        const response = await request(app)
            .get("/api/reports/daily?date=2026-02-30")
            .set("Authorization", `Bearer ${token}`);

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe("Invalid date");
    });

    test("should return the daily glucose report", async () => {
        const report = {
            total_readings: "2",
            average: "125.0",
            lowest: 100,
            highest: 150
        };

        pool.query.mockResolvedValueOnce({ rows: [report] });

        const response = await request(app)
            .get("/api/reports/daily?date=2026-11-30")
            .set("Authorization", `Bearer ${token}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.report).toEqual(report);
        expect(pool.query).toHaveBeenCalledWith(
            expect.stringContaining("reading_date = $2"),
            [123, "2026-11-30"]
        );
    });

    test("should return the month-to-date report", async () => {
        const response = await request(app)
            .get("/api/reports/month-to-date")
            .set("Authorization", `Bearer ${token}`);

        expect(response.statusCode).toBe(200);
        expect(pool.query).toHaveBeenCalledWith(
            expect.stringContaining("DATE_TRUNC('month', CURRENT_DATE)"),
            [123]
        );
    });

    test("should return the previous-month report", async () => {
        const response = await request(app)
            .get("/api/reports/previous-month")
            .set("Authorization", `Bearer ${token}`);

        expect(response.statusCode).toBe(200);
        expect(pool.query).toHaveBeenCalledWith(
            expect.stringContaining("INTERVAL '1 month'"),
            [123]
        );
    });

    test("should reject report requests without authentication", async () => {
        const response = await request(app)
            .get("/api/reports/daily?date=2026-11-30");

        expect(response.statusCode).toBe(401);
    });
});
