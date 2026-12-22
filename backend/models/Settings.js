const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
    key: {
        type: String,
        default: 'default',
        unique: true
    },
    nightlyCapacity: {
        type: Number,
        default: 24,
        min: 1
    },
    firstSeating: {
        type: String,
        default: '18:00'
    },
    closingNote: {
        type: String,
        default: 'Last seating at 22:00'
    },
    announcement: {
        type: String,
        default: ''
    },
    adminPasswordHash: {
        type: String,
        default: null,
        select: false
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Settings', settingsSchema);
