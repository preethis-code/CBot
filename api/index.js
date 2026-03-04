const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
app.use(express.json());
app.use(cors());

// Database path (relative to this file, but Vercel's FS is tricky)
const dbPath = path.join(process.cwd(), 'users.db');
const db = new sqlite3.Database(dbPath);

// temporary knowledge base with human-like responses
const KNOWLEDGE_BASE = {
    hi: "Hey there! 👋 I'm your College Helpdesk Assistant. How's your day going? How can I help you today?",
    bye: "Goodbye! It was a pleasure chatting with you. Have a fantastic day! 😊",
    ok: "Perfect! I'm glad we've got that sorted. Is there anything else you're curious about?",
    thanks: "You're very welcome! I'm always here if you need more help. Don't hesitate to ask! ✨",
    admission: "Admissions for the upcoming session are open! 📝 You can complete the process online via our portal. You'll just need your transcripts and ID proof ready.",
    exam: "The sem-end exams are approaching. ✍️ You can download the full schedule from the 'Notice' section of the student portal. Good luck with your prep!",
    fees: "Semester fees can be settled through the online payment gateway or at the finance office. 💳 The structure depends on your course and any waivers you might have.",
    timetable: "Class schedules are out! ⏳ You can check your specific timetable on the ERP system. It's updated regularly to show any room changes.",
    contact: "You can reach the main office at +91-1234567890 or drop an email to support@college.edu. 📞 We're here 9 AM - 5 PM, Mon-Fri!",
    result: "Semester results are usually published within 30 days of the last exam. 📊 You can view your scorecard on the student dashboard using your roll number.",
    scholarship: "We offer several merit and need-based scholarships! 🎓 Applications are open until the 15th of next month. Check the 'Financial Aid' tab for details.",
    placement: "The placement cell is busy coordinating with top firms! 💼 Last year, over 90% of students were placed in MNCs. Make sure to keep your profile updated on the portal.",
    status: "I'm doing great, thank you so much for asking! I'm feeling ready to help you with whatever you need. How about you?",
    capabilities: "I can help you with anything from admission info and exam schedules to fees, results, and placements! 🚀 Just ask me anything about the college."
};

// CHAT API
app.post('/api/chat', (req, res) => {
    const { message, email } = req.body;
    const userMessage = (message || "").toLowerCase().trim();

    const matches = (keyword) => new RegExp(`\\b${keyword}\\b`, 'i').test(userMessage);

    let reply = "";

    if (userMessage.includes('admission')) reply = KNOWLEDGE_BASE.admission;
    else if (userMessage.includes('exam')) reply = KNOWLEDGE_BASE.exam;
    else if (userMessage.includes('fee')) reply = KNOWLEDGE_BASE.fees;
    else if (userMessage.includes('timetable') || userMessage.includes('schedule')) reply = KNOWLEDGE_BASE.timetable;
    else if (userMessage.includes('contact')) reply = KNOWLEDGE_BASE.contact;
    else if (userMessage.includes('result') || userMessage.includes('score')) reply = KNOWLEDGE_BASE.result;
    else if (userMessage.includes('scholarship')) reply = KNOWLEDGE_BASE.scholarship;
    else if (userMessage.includes('placement') || userMessage.includes('job')) reply = KNOWLEDGE_BASE.placement;

    else if (matches('hi') || matches('hello') || matches('hey') || matches('hii')) reply = KNOWLEDGE_BASE.hi;
    else if (userMessage.includes('how are you')) reply = KNOWLEDGE_BASE.status;
    else if (userMessage.includes('what can you do') || userMessage.includes('help')) reply = KNOWLEDGE_BASE.capabilities;
    else if (matches('ok') || matches('okay') || matches('kk')) reply = KNOWLEDGE_BASE.ok;
    else if (matches('thanks') || matches('thank you') || matches('ty')) reply = KNOWLEDGE_BASE.thanks;
    else if (matches('bye') || matches('goodbye') || matches('exit')) reply = KNOWLEDGE_BASE.bye;

    else reply = "I'm not quite sure about that one, but I'd love to find out! Maybe you could try rephrasing, or just contact the college office directly? 🏢";

    if (email) {
        db.run(`INSERT INTO messages (user_email, message, reply) VALUES (?, ?, ?)`, [email, message, reply], (err) => {
            if (err) console.error('Error saving message:', err.message);
        });
    }

    res.json({ reply });
});

// History API
app.get('/api/history/:email', (req, res) => {
    const { email } = req.params;
    db.all(`SELECT message, reply, timestamp FROM messages WHERE user_email = ? ORDER BY timestamp ASC`, [email], (err, rows) => {
        if (err) return res.status(500).json({ success: false, message: 'DB Error' });
        res.json({ success: true, history: rows });
    });
});

// Auth Routes
app.post('/api/register', (req, res) => {
    const { email, password, role } = req.body;

    if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Email and password required' });
    }

    console.log(`[Auth] Vercel Registration attempt: ${email}`);

    const query = `INSERT INTO users (email, password, role) VALUES (?, ?, ?)`;
    const userRole = role || 'student';

    db.run(query, [email, password, userRole], function (err) {
        if (err) {
            console.error('[Auth] Vercel Registration Error:', err.message);
            if (err.message.includes('UNIQUE constraint failed')) {
                return res.status(400).json({ success: false, message: 'Email already exists.' });
            }
            return res.status(400).json({ success: false, message: 'Registration failed.' });
        }
        res.json({ success: true, message: 'User registered successfully!' });
    });
});

app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Email and password required' });
    }

    const query = `SELECT * FROM users WHERE email = ? AND password = ?`;

    db.get(query, [email, password], (err, user) => {
        if (err) {
            return res.status(500).json({ success: false, message: 'Server error' });
        }

        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        res.json({
            success: true,
            message: 'Login successful',
            user: { id: user.id, email: user.email, role: user.role }
        });
    });
});

// Database Initialization (for first run)
db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE,
        password TEXT,
        role TEXT DEFAULT 'student'
      )
    `);
    db.run(`
      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_email TEXT,
        message TEXT,
        reply TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
});

module.exports = app;
