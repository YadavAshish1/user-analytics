require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const Event = require('./models/Event');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/user_analytics';

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Connect to MongoDB — fallback to in-memory if real DB unavailable
async function connectDB() {
    try {
        await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 3000 });
        console.log('✅ Connected to MongoDB at', MONGO_URI);
    } catch (err) {
        console.warn('⚠️  Real MongoDB unavailable. Falling back to in-memory MongoDB...');
        const { MongoMemoryServer } = require('mongodb-memory-server');
        const mongod = await MongoMemoryServer.create();
        const uri = mongod.getUri();
        await mongoose.connect(uri);
        console.log('✅ Connected to in-memory MongoDB at', uri);
    }
}

connectDB();

// --- API Endpoints ---

// 1. Receive and store events
app.post('/api/events', async (req, res) => {
    try {
        const event = new Event(req.body);
        await event.save();
        res.status(201).json({ success: true });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// 2. Fetch a list of sessions with event counts
app.get('/api/sessions', async (req, res) => {
    try {
        const sessions = await Event.aggregate([
            {
                $group: {
                    _id: "$session_id",
                    total_events: { $sum: 1 },
                    last_activity: { $max: "$timestamp" },
                    pages_visited: { $addToSet: "$page_url" }
                }
            },
            { $sort: { last_activity: -1 } }
        ]);
        res.json(sessions);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. Fetch all events for a specific session (user journey)
app.get('/api/sessions/:sessionId', async (req, res) => {
    try {
        const events = await Event.find({ session_id: req.params.sessionId })
                                 .sort({ timestamp: 1 });
        res.json(events);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 4. Fetch click data for a page (for heatmap)
app.get('/api/heatmap', async (req, res) => {
    try {
        const { pageUrl } = req.query;
        if (!pageUrl) return res.status(400).json({ error: 'pageUrl is required' });

        const clicks = await Event.find(
            { page_url: pageUrl, event_type: 'click' },
            'x y screen_width screen_height'
        );

        res.json(clicks);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok', db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' }));

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
