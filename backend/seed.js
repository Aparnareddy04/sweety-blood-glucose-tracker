
const pool = require("./db");
const bcrypt = require("bcrypt");

async function seedDatabase() {
    try {
        const email = "demo@sweety.com";
        const password = "Demo@123";
        const hashedPassword = await bcrypt.hash(password, 10);

        const userResult = await pool.query(
            `INSERT INTO users (name, email, password_hash)
             VALUES ($1, $2, $3)
             ON CONFLICT (email)
DO UPDATE SET
    name = EXCLUDED.name,
    password_hash = EXCLUDED.password_hash
             RETURNING id`,
            ["Demo User", email, hashedPassword]
        );

        const userId = userResult.rows[0].id;

        const readings = [
            ["2026-11-29", "Morning", 100],
            ["2026-11-29", "After Breakfast", 150],
            ["2026-11-29", "After Lunch", 120],
            ["2026-11-29", "After Dinner", 160]
        ];

        for (const reading of readings) {
            await pool.query(
                `INSERT INTO glucose_readings
                 (user_id, reading_date, reading_type, glucose_level)
                 VALUES ($1, $2, $3, $4)
                 ON CONFLICT (user_id, reading_date, reading_type)
                 DO NOTHING`,
                [userId, ...reading]
            );
        }

        console.log("Demo data inserted successfully!");
        console.log("Demo email:", email);
        console.log("Demo password:", password);

    } catch (error) {
        console.error("Seed error:", error.message);
    } finally {
        await pool.end();
    }
}

seedDatabase();
