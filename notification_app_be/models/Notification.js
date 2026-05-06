const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    title: String,
    message: String,
    userId: Number,
    status: {
        type: String,
        default: 'unread'
    }
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);