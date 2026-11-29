const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const authRoutes = require("./routes/auth");
const readingRoutes = require("./routes/readings");
const reportRoutes = require("./routes/reports");
const pool = require("./db");

pool.query("SELECT NOW()")
    .then(() => console.log("PostgreSQL connected successfully!"))
    .catch((err) => console.error("Database connection failed:", err.message));

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/readings", readingRoutes);
app.use("/api/reports", reportRoutes);

app.get("/test-server", (req, res) => {
    res.send("Server test successful!");
});
app.get("/", (req, res) => {
    res.send("Sweety Blood Glucose Tracker API is running!");
});

const PORT = 5000;

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}

module.exports = app;