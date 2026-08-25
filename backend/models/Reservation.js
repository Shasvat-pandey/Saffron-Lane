// backend/models/Reservation.js
const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
    name: { 
        type: String, 
        required: true 
    },
    email: { 
        type: String, 
        required: true 
    },
    phone: { 
        type: String, 
        required: true 
    },
    date: { 
        type: String, 
        required: true 
    },
    time: { 
        type: String, 
        required: true 
    },
    guests: { 
        type: Number, 
        required: true,
        min: 1
    },
    specialRequests: { 
        type: String, 
        default: '' 
    },
    status: {
        type: String,
        // We restrict the status to only these four options
        enum: ['Pending', 'Confirmed', 'Cancelled', 'Completed'],
        default: 'Pending'
    }
}, { 
    timestamps: true 
});

module.exports = mongoose.model('Reservation', reservationSchema);