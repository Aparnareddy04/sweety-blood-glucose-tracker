const express = require("express");
const pool = require("../db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authMiddleware);
router.get("/test", (req, res) => {
    res.send("Readings route is working!");
});

// Add a glucose reading
router.post("/", async (req, res) => {
    try {
        const {
    reading_date,
    reading_type,
    glucose_level
} = req.body;

        if (!reading_date || !reading_type || glucose_level === undefined) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }
        const datePattern = /^\d{4}-\d{2}-\d{2}$/;

if (!datePattern.test(reading_date)) {
    return res.status(400).json({
        message: "Date must be in YYYY-MM-DD format"
    });
}

const parsedDate = new Date(reading_date + "T00:00:00Z");

if (parsedDate.toISOString().slice(0, 10) !== reading_date) {
    return res.status(400).json({
        message: "Invalid date"
    });
}

const today = new Date().toISOString().slice(0, 10);

if (reading_date > today) {
    return res.status(400).json({
        message: "Future dates are not allowed"
    });
}

        if (!Number.isInteger(glucose_level) || glucose_level < 40 || glucose_level > 600) {
            return res.status(400).json({
                message: "Glucose level must be an integer between 40 and 600"
            });
        }

        const validTypes = [
            "Morning",
            "After Breakfast",
            "After Lunch",
            "After Dinner"
        ];

        if (!validTypes.includes(reading_type)) {
            return res.status(400).json({
                message: "Invalid reading type"
            });
        }
        const countResult = await pool.query(
    `SELECT COUNT(*) 
     FROM glucose_readings
     WHERE user_id = $1 AND reading_date = $2`,
    [req.user.id, reading_date]
);

if (Number(countResult.rows[0].count) >= 4) {
    return res.status(400).json({
        message: "Maximum four readings allowed per day"
    });
}

        const result = await pool.query(
            `INSERT INTO glucose_readings
            (user_id, reading_date, reading_type, glucose_level)
            VALUES ($1, $2, $3, $4)
            RETURNING *`,
            [req.user.id, reading_date, reading_type, glucose_level]
        );

        res.status(201).json({
            message: "Reading added successfully",
            reading: result.rows[0]
        });

    } catch (error) {
        console.error("Add reading error:", error.message);

        if (error.code === "23505") {
            return res.status(409).json({
                message: "A reading already exists for this type and date"
            });
        }

        res.status(500).json({
            message: "Server error while adding reading"
        });
    }
});
// Get all readings for the logged-in user

// Get all readings for the logged-in user
router.get("/", async (req, res) => {
    console.log("GET READINGS ROUTE CALLED");

    try {
        const result = await pool.query(
            `SELECT
                id,
                user_id,
                TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date,
                reading_type,
                glucose_level,
                created_at
             FROM glucose_readings
             WHERE user_id = $1
             ORDER BY reading_date DESC, created_at DESC`,
            [req.user.id]
        );

        console.log("Readings returned from database:", result.rows);

        res.status(200).json({
            message: "Readings fetched successfully",
            readings: result.rows
        });

    } catch (error) {
        console.error("Fetch readings error:", error.message);

        res.status(500).json({
            message: "Server error while fetching readings"
        });
    }
});


// Update a glucose reading
router.put("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { reading_date, reading_type, glucose_level } = req.body;

        if (!reading_date || !reading_type || glucose_level === undefined) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }
        const datePattern = /^\d{4}-\d{2}-\d{2}$/;

if (!datePattern.test(reading_date)) {
    return res.status(400).json({
        message: "Date must be in YYYY-MM-DD format"
    });
}

const parsedDate = new Date(reading_date + "T00:00:00Z");

if (
    isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== reading_date
) {
    return res.status(400).json({
        message: "Invalid date"
    });
}

const today = new Date().toISOString().slice(0, 10);

if (reading_date > today) {
    return res.status(400).json({
        message: "Future dates are not allowed"
    });
}

        if (!Number.isInteger(glucose_level) || glucose_level < 40 || glucose_level > 600) {
            return res.status(400).json({
                message: "Glucose level must be between 40 and 600"
            });
        }

        const validTypes = [
            "Morning",
            "After Breakfast",
            "After Lunch",
            "After Dinner"
        ];

        if (!validTypes.includes(reading_type)) {
            return res.status(400).json({
                message: "Invalid reading type"
            });
        }
        const countResult = await pool.query(
    `SELECT COUNT(*)
     FROM glucose_readings
     WHERE user_id = $1
       AND reading_date = $2
       AND id != $3`,
    [req.user.id, reading_date, id]
);

if (Number(countResult.rows[0].count) >= 4) {
    return res.status(400).json({
        message: "Maximum four readings allowed per day"
    });
}

        const result = await pool.query(
            `UPDATE glucose_readings
             SET reading_date = $1,
                 reading_type = $2,
                 glucose_level = $3
             WHERE id = $4 AND user_id = $5
             RETURNING *`,
            [reading_date, reading_type, glucose_level, id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found"
            });
        }

        res.status(200).json({
            message: "Reading updated successfully",
            reading: result.rows[0]
        });

    } catch (error) {
        console.error("Update reading error:", error.message);

        if (error.code === "23505") {
            return res.status(409).json({
                message: "A reading already exists for this type and date"
            });
        }

        res.status(500).json({
            message: "Server error while updating reading"
        });
    }
});
// Delete a glucose reading
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `DELETE FROM glucose_readings
             WHERE id = $1 AND user_id = $2
             RETURNING *`,
            [id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found"
            });
        }

        res.status(200).json({
            message: "Reading deleted successfully"
        });

    } catch (error) {
        console.error("Delete reading error:", error.message);

        res.status(500).json({
            message: "Server error while deleting reading"
        });
    }
});
module.exports = router;
