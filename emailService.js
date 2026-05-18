const nodemailer = require('nodemailer');

// Configuration should be provided via environment variables
const emailUser = process.env.EMAIL_USER || 'dablemuran@gmail.com';
const gmailClientId = process.env.GMAIL_CLIENT_ID;
const gmailClientSecret = process.env.GMAIL_CLIENT_SECRET;
const gmailRefreshToken = process.env.GMAIL_REFRESH_TOKEN;
const gmailAppPassword = process.env.GMAIL_APP_PASSWORD;

let transporter;

if (gmailClientId && gmailClientSecret && gmailRefreshToken) {
    // OAuth2 Configuration
    transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            type: 'OAuth2',
            user: emailUser,
            clientId: gmailClientId,
            clientSecret: gmailClientSecret,
            refreshToken: gmailRefreshToken,
        },
    });
    console.log('Email Service initialized with OAuth2');
} else if (gmailAppPassword) {
    // App Password Configuration
    transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 465,
        secure: true, // use SSL
        auth: {
            user: emailUser,
            pass: gmailAppPassword,
        },
        // Force IPv4 if needed by setting family to 4
        // tls: { family: 4 } is not standard but some versions use it
    });
    console.log('Email Service initialized with App Password (Direct SMTP)');
} else {
    // Mock or Log-only Transporter for development
    transporter = {
        sendMail: async (options) => {
            console.log('--- MOCK EMAIL SENT ---');
            console.log('To:', options.to);
            console.log('Subject:', options.subject);
            console.log('Text:', options.text);
            console.log('-----------------------');
            return { messageId: 'mock-id' };
        }
    };
    console.warn('Email Service initialized in MOCK mode. Please provide credentials.');
}

async function sendEmail({ to, subject, text, html }) {
    const mailOptions = {
        from: `"Mire Graphics" <${emailUser}>`,
        to,
        subject,
        text,
        html,
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent: ' + info.messageId);
        return info;
    } catch (error) {
        console.error('Error sending email:', error);
        throw error;
    }
}

module.exports = { sendEmail };
