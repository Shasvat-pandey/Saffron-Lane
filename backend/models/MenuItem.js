const mongoose = require('mongoose');

// Define the blueprint for a Menu Item
const menuItemSchema = new mongoose.Schema({
    category: {
        type: String,
        required: true,
        // The enum ensures ONLY these exact categories can be saved
        enum: ['Starters', 'Mains', 'Desserts', 'Tea & Elixirs'] 
    },
    name: {
        type: String,
        required: true,
        trim: true // Removes accidental spaces before/after the name
    },
    note: {
        type: String,
        default: '' // Optional tasting notes
    },
    price: {
        type: Number,
        required: true
    },
    order: {
        type: Number,
        default: 1
    },
    isHidden: {
        type: Boolean,
        default: false
    }
}, { 
    timestamps: true // Automatically adds 'createdAt' and 'updatedAt' dates
});

// Export the model so our server can use it
module.exports = mongoose.model('MenuItem', menuItemSchema);