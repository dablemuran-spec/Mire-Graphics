const express = require('express');
const bodyParser = require('body-parser');
const { createClient } = require('@libsql/client');
const path = require('path');
const { sendEmail } = require('./emailService');

const app = express();
const PORT = process.env.PORT || 8000;
const ADMIN_PASSWORD = 'mire2024';

// Database configuration
const DB_URL = process.env.TEAM_DB_URL || 'libsql://agent-team-51d61c8b-cto.aws-us-west-2.turso.io';
const DB_AUTH_TOKEN = process.env.TEAM_DB_AUTH_TOKEN || 'eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3Nzg3NjgzNzQsImlkIjoiMDE5ZTI2ZGItNjYwMS03NDgzLWIzMTUtY2YxMzdhYjcwYjYyIiwicmlkIjoiNjk4ZDQ1N2ItMTExMC00ZThkLTkyOWUtNmQzNDViN2ExZjQ5In0.JiAvHU0SB_XNfPErXJbXWWMiWzvYkA99GLkGMXj8ZcwldvdlGome8Ld-DJWN2mEGLIb6WE3Xo7RGio49_trBDg';

const client = createClient({
    url: DB_URL,
    authToken: DB_AUTH_TOKEN,
});

app.use(bodyParser.json());
app.use(express.static(__dirname));

// Helper to interact with Turso
async function getWebContent() {
    try {
        const rs = await client.execute("SELECT content FROM web_content WHERE id = 'landing_page'");
        if (rs.rows && rs.rows.length > 0) {
            return JSON.parse(rs.rows[0].content);
        }
    } catch (err) {
        console.error('Error reading from Turso:', err);
    }
    return null;
}

async function updateWebContent(content) {
    try {
        const contentStr = JSON.stringify(content);
        await client.execute({
            sql: "INSERT OR REPLACE INTO web_content (id, content) VALUES ('landing_page', ?)",
            args: [contentStr]
        });
        return true;
    } catch (err) {
        console.error('Error writing to Turso:', err);
        return false;
    }
}

// API to get content
app.get('/api/content', async (req, res) => {
    const content = await getWebContent();
    if (content) {
        res.json(content);
    } else {
        res.status(500).send('Error reading content from database');
    }
});

// API to update content (password protected)
app.post('/api/content', async (req, res) => {
    const { password, content } = req.body;

    if (password !== ADMIN_PASSWORD) {
        return res.status(401).send('Unauthorized');
    }

    if (await updateWebContent(content)) {
        res.send('Content updated successfully');
    } else {
        res.status(500).send('Error writing content to database');
    }
});

// API to save inquiry
app.post('/api/inquiry', async (req, res) => {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
        return res.status(400).send('Missing required fields');
    }
    try {
        await client.execute({
            sql: "INSERT INTO web_inquiries (name, email, message) VALUES (?, ?, ?)",
            args: [name, email, message]
        });
        res.send('Inquiry sent successfully');
    } catch (err) {
        console.error('Error saving inquiry:', err);
        res.status(500).send('Error saving inquiry');
    }
});

// API to get inquiries (protected)
app.get('/api/inquiries', async (req, res) => {
    const { password } = req.query;
    if (password !== ADMIN_PASSWORD) {
        return res.status(401).send('Unauthorized');
    }
    try {
        const rs = await client.execute("SELECT * FROM web_inquiries ORDER BY timestamp DESC");
        res.json(rs.rows);
    } catch (err) {
        console.error('Error fetching inquiries:', err);
        res.status(500).send('Error fetching inquiries');
    }
});

// API to reply to inquiry
app.post('/api/reply', async (req, res) => {
    const { password, to, subject, message } = req.body;
    if (password !== ADMIN_PASSWORD) {
        return res.status(401).send('Unauthorized');
    }
    if (!to || !subject || !message) {
        return res.status(400).send('Missing required fields');
    }

    try {
        await sendEmail({
            to,
            subject,
            text: message,
            html: message.replace(/\n/g, '<br>') // Simple conversion
        });
        res.send('Reply sent successfully');
    } catch (err) {
        console.error('Error sending reply:', err);
        res.status(500).send('Error sending reply');
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
});
