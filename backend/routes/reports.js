const express = require("express");
const pool = require("../db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authMiddleware);

// Daily glucose report
router.get("/daily", async (req, res) => {
    try {
        const { date } = req.query;

        if (!date) {
            return res.status(400).json({
                message: "Please provide a date"
            });
        }

        const datePattern = /^\d{4}-\d{2}-\d{2}$/;

        if (!datePattern.test(date)) {
            return res.status(400).json({
                message: "Date must be in YYYY-MM-DD format"
            });
        }
        const parsedDate = new Date(date + "T00:00:00Z");

if (
    isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== date
) {
    return res.status(400).json({
        message: "Invalid date"
    });
}

        const result = await pool.query(
            `SELECT
                COUNT(*) AS total_readings,
                ROUND(AVG(glucose_level), 1) AS average,
                MIN(glucose_level) AS lowest,
                MAX(glucose_level) AS highest
             FROM glucose_readings
             WHERE user_id = $1
             AND reading_date = $2`,
            [req.user.id, date]
        );

        res.status(200).json({
            message: "Daily report fetched successfully",
            report: result.rows[0]
        });

    } catch (error) {
        console.error("Daily report error:", error.message);

        res.status(500).json({
            message: "Server error while fetching daily report"
        });
    }
});
// Current month glucose report
router.get("/month-to-date", async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                COUNT(*) AS total_readings,
                ROUND(AVG(glucose_level), 1) AS average,
                MIN(glucose_level) AS lowest,
                MAX(glucose_level) AS highest
             FROM glucose_readings
             WHERE user_id = $1
             AND reading_date >= DATE_TRUNC('month', CURRENT_DATE)::DATE
             AND reading_date <= CURRENT_DATE`,
            [req.user.id]
        );

        res.status(200).json({
            message: "Current month report fetched successfully",
            report: result.rows[0]
        });

    } catch (error) {
        console.error("Monthly report error:", error.message);

        res.status(500).json({
            message: "Server error while fetching monthly report"
        });
    }
});
// Previous month glucose report
router.get("/previous-month", async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                COUNT(*) AS total_readings,
                ROUND(AVG(glucose_level), 1) AS average,
                MIN(glucose_level) AS lowest,
                MAX(glucose_level) AS highest
             FROM glucose_readings
             WHERE user_id = $1
             AND reading_date >=
                 (DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '1 month')::DATE
             AND reading_date <
                 DATE_TRUNC('month', CURRENT_DATE)::DATE`,
            [req.user.id]
        );

        res.status(200).json({
            message: "Previous month report fetched successfully",
            report: result.rows[0]
        });

    } catch (error) {
        console.error("Previous month report error:", error.message);

        res.status(500).json({
            message: "Server error while fetching previous month report"
        });
    }
});
module.exports = router;