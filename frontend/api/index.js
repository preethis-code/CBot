const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();
app.use(express.json());

// Database path
const dbPath = path.join(__dirname, "users.db");
const db = new sqlite3.Database(dbPath);

// LOGIN API
app.post("/login", (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Missing credentials" });
    }

    db.get(
        "SELECT * FROM users WHERE email = ? AND password = ?",
        [email, password],
        (err, row) => {
            if (err) {
                return res.status(500).json({ message: "Database error" });
            }

            if (!row) {
                return res.status(401).json({ message: "Invalid credentials" });
            }

            res.json({ success: true });
        }
    );
});

// CHAT API
app.post("/chat", (req, res) => {
    const { message } = req.body;
    const text = message.toLowerCase();

    let reply = "Sorry, I don't understand that.";

    if (text.includes("admission")) reply = "Admissions are open now.";
    if (text.includes("exam")) reply = "Exams are conducted every semester.";
    if (text.includes("fee")) reply = "Fees depend on the course.";
    if (text.includes("contact")) reply = "Contact college office during working hours.";

    res.json({ reply });
});

module.exports = app;
