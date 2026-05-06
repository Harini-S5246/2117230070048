const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const logger = require('../logging_middleware/logger');

const app = express();

// 🔴 Connect to MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/notificationDB', {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log('MongoDB Connected'))
.catch(err => console.log(err));

// 🔴 Middleware (logger MUST be first)
app.use(logger);
app.use(cors());
app.use(express.json());

// 🔴 Schema & Model
const notificationSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    userId: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        default: 'unread'
    }
}, { timestamps: true });

const Notification = mongoose.model('Notification', notificationSchema);


// ================= ROUTES =================

// ✅ 1. Create Notification
app.post('/api/notifications', async (req, res) => {
    try {
        const { title, message, userId } = req.body;

        if (!title || !message || !userId) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields'
            });
        }

        const newNotification = await Notification.create({
            title,
            message,
            userId
        });

        res.status(201).json({
            success: true,
            data: newNotification
        });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});


// ✅ 2. Get All Notifications
app.get('/api/notifications', async (req, res) => {
    try {
        const notifications = await Notification.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: notifications.length,
            data: notifications
        });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});


// ✅ 3. Get Notifications by User
app.get('/api/notifications/user/:userId', async (req, res) => {
    try {
        const notifications = await Notification.find({
            userId: req.params.userId
        });

        res.status(200).json({
            success: true,
            data: notifications
        });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});


// ✅ 4. Mark as Read
app.put('/api/notifications/:id/read', async (req, res) => {
    try {
        const notification = await Notification.findByIdAndUpdate(
            req.params.id,
            { status: 'read' },
            { new: true }
        );

        if (!notification) {
            return res.status(404).json({
                success: false,
                error: 'Notification not found'
            });
        }

        res.status(200).json({
            success: true,
            data: notification
        });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});


// ✅ 5. Delete Notification
app.delete('/api/notifications/:id', async (req, res) => {
    try {
        const notification = await Notification.findByIdAndDelete(req.params.id);

        if (!notification) {
            return res.status(404).json({
                success: false,
                error: 'Notification not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Notification deleted'
        });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});


// ================= SERVER =================
app.listen(3000, () => {
    console.log('Server running on port 3000');
});