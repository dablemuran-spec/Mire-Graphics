const express = require('express');
const bodyParser = require('body-parser');
const { execSync } = require('child_process');
const path = require('path');

const app = express();
const PORT = 8000;
const ADMIN_PASSWORD = 'mire2024';

app.use(bodyParser.json());
app.use(express.static(__dirname));

// Helper to interact with team-db
function getWebContent() {
    try {
        const output = execSync(`team-db "SELECT content FROM web_content WHERE id = 'landing_page'"`).toString();
        const data = JSON.parse(output);
        if (data && data.length > 0) {
            return JSON.parse(data[0].content);
        }
    } catch (err) {
        console.error('Error reading from team-db:', err);
    }
    return null;
}

function updateWebContent(content) {
    try {
        const contentStr = JSON.stringify(content).replace(/'/g, "''"); // Escape single quotes for SQL
        execSync(`team-db "INSERT OR REPLACE INTO web_content (id, content) VALUES ('landing_page', '${contentStr}')"`);
        return true;
    } catch (err) {
        console.error('Error writing to team-db:', err);
        return false;
    }
}

// API to get content
app.get('/api/content', (req, res) => {
    const content = getWebContent();
    if (content) {
        res.json(content);
    } else {
        res.status(500).send('Error reading content from database');
    }
});

// API to update content (password protected)
app.post('/api/content', (req, res) => {
    const { password, content } = req.body;

    if (password !== ADMIN_PASSWORD) {
        return res.status(401).send('Unauthorized');
    }

    if (updateWebContent(content)) {
        res.send('Content updated successfully');
    } else {
        res.status(500).send('Error writing content to database');
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
});
