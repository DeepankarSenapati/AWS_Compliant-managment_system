// Load modules
const express = require('express');
const AWS = require('aws-sdk');
const path = require('path');
const bcrypt = require('bcrypt');
const session = require('express-session');
const cors = require('cors');
require('dotenv').config(); // Load environment variables

const app = express();
const port = 1337;

// Configure AWS region from environment (credentials are read from env by AWS SDK)
AWS.config.update({ region: process.env.AWS_REGION || 'ap-south-1' });
// DynamoDB instance
const dynamodb = new AWS.DynamoDB.DocumentClient();

// SNS instance
const sns = new AWS.SNS();

// Set resource names from environment with sane defaults
const COMPLAINT_TABLE = process.env.DDB_COMPLAINTS_TABLE || 'Complaints';
const USER_TABLE = process.env.DDB_USERS_TABLE || 'Users';
const SNS_TOPIC_ARN = process.env.SNS_TOPIC_ARN;
const S3_BUCKET = process.env.S3_BUCKET || 'complaint1';

// Basic startup diagnostics
console.log('[Startup]', {
    awsRegion: AWS.config.region,
    userTable: USER_TABLE,
    complaintTable: COMPLAINT_TABLE,
    hasAwsKey: Boolean(process.env.AWS_ACCESS_KEY_ID),
    hasAwsSecret: Boolean(process.env.AWS_SECRET_ACCESS_KEY),
});

// Middleware to parse request bodies
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// CORS middleware
app.use(cors());

// Session setup for user authentication
app.use(session({
    secret: process.env.SESSION_SECRET || 'yourFallbackSecretKey',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false } // Set to true if using HTTPS in production
}));

// Serve static files
app.use(express.static(__dirname, {
    complaint: false // Disable automatic serving of complaint.html as default
}));

// Route to serve index.html by default
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Route to serve the signup page
app.get('/signup', (req, res) => {
    res.sendFile(path.join(__dirname, 'signup.html'));
});

// --- Real-time dashboard support (SSE) ---
// Keep track of connected Server-Sent Events clients
const sseClients = new Set();

function broadcastSSE(data) {
    const payload = `data: ${JSON.stringify(data)}\n\n`;
    for (const res of sseClients) {
        try {
            res.write(payload);
        } catch (_) {
            // On any write error, drop the client
            sseClients.delete(res);
        }
    }
}

async function getComplaintTypeCounts() {
    // Scan the Complaints table and aggregate counts by type
    // For small datasets this is fine; for larger ones prefer a pre-aggregated store
    let lastEvaluatedKey = undefined;
    const counts = Object.create(null);
    do {
        const params = {
            TableName: COMPLAINT_TABLE,
            ProjectionExpression: '#t',
            ExclusiveStartKey: lastEvaluatedKey,
            ExpressionAttributeNames: { '#t': 'type' }
        };
        const resp = await dynamodb.scan(params).promise();
        for (const item of resp.Items || []) {
            const t = item.type || 'Unknown';
            counts[t] = (counts[t] || 0) + 1;
        }
        lastEvaluatedKey = resp.LastEvaluatedKey;
    } while (lastEvaluatedKey);
    return counts;
}

// Expose current counts as a JSON endpoint
app.get('/stats/complaints-by-type', isAuthenticated, async (req, res) => {
    try {
        const counts = await getComplaintTypeCounts();
        res.json({ counts });
    } catch (err) {
        console.error('Error computing complaint stats:', err && err.stack ? err.stack : err);
        res.status(500).json({ error: 'Failed to compute stats' });
    }
});

// Server-Sent Events stream for real-time updates
app.get('/events', isAuthenticated, async (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    // Send an initial comment to establish the stream
    res.write(': connected\n\n');
    sseClients.add(res);

    req.on('close', () => {
        sseClients.delete(res);
        try { res.end(); } catch (_) { /* ignore */ }
    });
});

// Route to serve the dashboard page
app.get('/dashboard', isAuthenticated, (req, res) => {
    res.sendFile(path.join(__dirname, 'dashboard.html'));
});

// Handle signup form submission
app.post('/signup', async (req, res) => {
    try {
        const { username, password } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);

        // Store user in DynamoDB
        const params = {
            TableName: USER_TABLE,
            Item: {
                username: username,
                password: hashedPassword
            }
        };

        await dynamodb.put(params).promise();
        res.redirect('/');
    } catch (err) {
        console.error('Error during signup:', err && err.stack ? err.stack : err);
        res.status(500).send(`Error during signup: ${err && err.message ? err.message : 'Unknown error'}`);
    }
});

// Handle login form submission
app.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        // Retrieve user from DynamoDB
        const params = {
            TableName: USER_TABLE,
            Key: {
                username: username
            }
        };

        const data = await dynamodb.get(params).promise();
        const user = data.Item;

        if (user && await bcrypt.compare(password, user.password)) {
            req.session.userId = user.username;
            res.redirect('/main');
        } else {
            res.redirect('/?error=1');
        }
    } catch (err) {
        console.error('Error during login:', err && err.stack ? err.stack : err);
        res.status(500).send(`Error during login: ${err && err.message ? err.message : 'Unknown error'}`);
    }
});

function isAuthenticated(req, res, next) {
    if (req.session.userId) {
        next();
    } else {
        res.redirect('/');
    }
}

// Protect the main page route
app.get('/main', isAuthenticated, (req, res) => {
    res.sendFile(path.join(__dirname, 'complaint.html'));
});

// Send notification via SNS
async function sendSNSNotification(message) {
    const params = {
        Message: message,  // The message to send
        TopicArn: SNS_TOPIC_ARN // Provide via environment
    };

    try {
        const result = await sns.publish(params).promise();
        console.log('SNS Notification sent successfully:', result);
    } catch (err) {
        console.error('Error sending SNS notification:', err);
    }
}

// Submit complaint
app.post('/submit-complaint', isAuthenticated, async (req, res) => {
    try {
        const { registrationId, type, complaintText } = req.body;
        const complaintNumber = `C-${Date.now()}`;

        // Create a new complaint in DynamoDB
        const params = {
            TableName: COMPLAINT_TABLE,
            Item: {
                registrationId,
                type,
                complaintText,
                complaintNumber,
                createdAt: new Date().toISOString()
            }
        };

        // Save complaint to DynamoDB
        console.log('[DDB Put] Params:', params);
        const ddbResult = await dynamodb.put(params).promise();
        console.log('[DDB Put] Success:', ddbResult);

        // Send SNS Notification
        const message = `A new complaint has been submitted. Complaint Number: ${complaintNumber}. Type: ${type}.`;
        await sendSNSNotification(message);

        // After saving, recompute counts and broadcast to dashboard listeners
        try {
            const counts = await getComplaintTypeCounts();
            broadcastSSE({ type: 'complaint_counts', counts });
        } catch (e) {
            console.error('Failed to broadcast updated counts:', e);
        }

        // Respond with the complaint number
        res.status(201).json({ success: true, complaintNumber });
    } catch (err) {
        console.error('Error saving complaint:', err && err.stack ? err.stack : err);
        res.status(500).send(`Failed to submit complaint: ${err && err.message ? err.message : 'Unknown error'}`);
    }
});

// Example route to handle file upload to S3
app.post('/upload', isAuthenticated, async (req, res) => {
    try {
        const fileContent = req.body.fileContent; // Adjust based on your frontend file handling
        const fileName = `uploads/${Date.now()}-file.txt`;

        const s3 = new AWS.S3();
        const uploadParams = {
            Bucket: S3_BUCKET, // Bucket name
            Key: fileName, // File name you want to save as in S3
            Body: fileContent
        };

        const data = await s3.upload(uploadParams).promise();
        res.status(200).json({ success: true, fileUrl: data.Location });
    } catch (err) {
        console.error('Error uploading file to S3:', err);
        res.status(500).send('Failed to upload file');
    }
});

// Start the server
app.listen(port, () => {
    console.log(`Server is active on port ${port}`);
});
