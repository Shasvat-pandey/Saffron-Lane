const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs'); // Encrypts passwords
const jwt = require('jsonwebtoken'); // Creates login sessions
require('dotenv').config();

// Models
const MenuItem = require('./models/MenuItem'); 
const Reservation = require('./models/Reservation'); 
const User = require('./models/User'); // <-- ADD YOUR NEW USER MODEL

const app = express();

app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✦ Successfully connected to MongoDB'))
  .catch((error) => console.log('Database connection error:', error));

// ----------------------------------------------------
// AUTHENTICATION ROUTES (Admin & Users)
// ----------------------------------------------------

// 1. REGISTER NEW USER
app.post('/api/auth/register', async (req, res) => {
    const { name, email, password } = req.body;

    try {
        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "An account with this email already exists." });
        }

        // Hash the password securely
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Save the new user to the database
        const newUser = new User({
            name,
            email,
            password: hashedPassword
        });
        await newUser.save();

        // Create a secure token
        const token = jwt.sign({ id: newUser._id, role: 'user' }, process.env.JWT_SECRET, { expiresIn: '7d' });

        // Send back the data exactly as your React Auth.jsx expects it
        res.status(201).json({
            message: "Account created successfully",
            token,
            user: { id: newUser._id, name: newUser.name, email: newUser.email, role: 'user' }
        });
    } catch (error) {
        res.status(500).json({ message: "Server error during registration", error });
    }
});

// 2. LOGIN (Handles BOTH Admin and Standard Users)
app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        // SCENARIO A: Is the Admin trying to log in?
        if (email === process.env.ADMIN_USER) {
            if (password === process.env.ADMIN_PASS) {
                // Issue an Admin Token
                const token = jwt.sign({ role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '12h' });
                return res.json({
                    message: "Admin login successful",
                    token,
                    user: { name: "Saffron Admin", email: process.env.ADMIN_USER, role: 'admin' }
                });
            } else {
                return res.status(401).json({ message: "Invalid Admin Credentials." });
            }
        }

        // SCENARIO B: Is a standard Guest trying to log in?
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "No account found with this email." });
        }

        // Check if the typed password matches the encrypted database password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Incorrect password." });
        }

        // Issue a Guest Token
        const token = jwt.sign({ id: user._id, role: 'user' }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.json({
            message: "Login successful",
            token,
            user: { id: user._id, name: user.name, email: user.email, role: 'user' }
        });

    } catch (error) {
        res.status(500).json({ message: "Server error during login", error });
    }
});

// ----------------------------------------------------
// (Keep your existing Menu and Reservation routes down here!)
// ----------------------------------------------------

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`✦ Server is successfully running on port ${PORT}`);
});