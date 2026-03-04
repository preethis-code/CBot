const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./users.db', (err) => {
    if (err) {
        console.error('Database connection error:', err.message);
    } else {
        console.log('Connected to SQLite database');
    }
});



const app = express();
const PORT = 3000;
const path = require('path');

// allow JSON body
app.use(express.json());
app.use(cors());

// Serve static files from the project root
app.use(express.static(path.join(__dirname, '../')));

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
    console.log(`[Chatbot] Received from ${email || 'guest'}: "${userMessage}"`);

    const matches = (keyword) => new RegExp(`\\b${keyword}\\b`, 'i').test(userMessage);

    let reply = "";

    // 1. TOPIC-SPECIFIC RESPONSES
    if (userMessage.includes('admission')) reply = KNOWLEDGE_BASE.admission;
    else if (userMessage.includes('exam')) reply = KNOWLEDGE_BASE.exam;
    else if (userMessage.includes('fee')) reply = KNOWLEDGE_BASE.fees;
    else if (userMessage.includes('timetable') || userMessage.includes('schedule')) reply = KNOWLEDGE_BASE.timetable;
    else if (userMessage.includes('contact')) reply = KNOWLEDGE_BASE.contact;
    else if (userMessage.includes('result') || userMessage.includes('score')) reply = KNOWLEDGE_BASE.result;
    else if (userMessage.includes('scholarship')) reply = KNOWLEDGE_BASE.scholarship;
    else if (userMessage.includes('placement') || userMessage.includes('job')) reply = KNOWLEDGE_BASE.placement;

    // 2. GREETINGS & SMALL TALK
    else if (matches('hi') || matches('hello') || matches('hey') || matches('hii')) reply = KNOWLEDGE_BASE.hi;
    else if (userMessage.includes('how are you')) reply = KNOWLEDGE_BASE.status;
    else if (userMessage.includes('what can you do') || userMessage.includes('help')) reply = KNOWLEDGE_BASE.capabilities;
    else if (matches('ok') || matches('okay') || matches('kk')) reply = KNOWLEDGE_BASE.ok;
    else if (matches('thanks') || matches('thank you') || matches('ty')) reply = KNOWLEDGE_BASE.thanks;
    else if (matches('bye') || matches('goodbye') || matches('exit')) reply = KNOWLEDGE_BASE.bye;

    // 3. FALLBACK
    else reply = "I'm not quite sure about that one, but I'd love to find out! Maybe you could try rephrasing, or just contact the college office directly? 🏢";

    // Save to History in background if user is logged in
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

    console.log(`[Auth] Registration attempt: ${email} as ${role || 'student'}`);

    const query = `INSERT INTO users (email, password, role) VALUES (?, ?, ?)`;
    const userRole = role || 'student';

    db.run(query, [email, password, userRole], function (err) {
        if (err) {
            console.error('[Auth] Registration error:', err.message);
            if (err.message.includes('UNIQUE constraint failed')) {
                return res.status(400).json({ success: false, message: 'This email is already registered.' });
            }
            return res.status(500).json({ success: false, message: 'Database error. Please try again later.' });
        }
        console.log(`[Auth] User registered successfully: ${email}`);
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


app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Frontend accessible at http://localhost:${PORT}`);
});

// Database Initialization
db.serialize(() => {
    // 1. Ensure users table exists
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE,
        password TEXT,
        role TEXT DEFAULT 'student'
      )
    `);

    // 2. Migration: Add 'role' column to existing table if missing
    db.all("PRAGMA table_info(users)", (err, rows) => {
        if (err) return console.error('Error checking schema:', err.message);
        const hasRole = rows.some(row => row.name === 'role');
        if (!hasRole) {
            db.run("ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'student'", (err) => {
                if (err) console.error('Migration failed:', err.message);
                else console.log('Successfully added role column to users table');
            });
        }
    });

    // 3. Ensure messages table exists
    db.run(`
      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_email TEXT,
        message TEXT,
        reply TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Database tables ready');
});
