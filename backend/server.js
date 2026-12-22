const dns = require("dns");
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

if (process.env.USE_GOOGLE_DNS === 'true' || process.env.NODE_ENV !== 'production') {
    dns.setServers(["8.8.8.8", "8.8.4.4"]);
}

// Models
const MenuItem = require('./models/MenuItem');
const Reservation = require('./models/Reservation');
const User = require('./models/User');
const Settings = require('./models/Settings');
const Message = require('./models/Message');

const app = express();

const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

const defaultDevOrigins = ['http://localhost:5173', 'http://127.0.0.1:5173'];

app.use(cors({
    origin: (origin, callback) => {
        // Allow non-browser tools (curl, server-to-server health checks)
        if (!origin) return callback(null, true);

        const whitelist = allowedOrigins.length > 0
            ? (process.env.NODE_ENV === 'production' ? allowedOrigins : [...allowedOrigins, ...defaultDevOrigins])
            : (process.env.NODE_ENV === 'production' ? [] : true);

        if (whitelist === true || whitelist.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error(`Origin ${origin} not allowed by CORS`));
    }
}));
app.use(express.json());


// ----------------------------------------------------
// HELPERS
// ----------------------------------------------------
const getOrCreateSettings = async (includePassword = false) => {
    let query = Settings.findOne({ key: 'default' });
    if (includePassword) {
        query = query.select('+adminPasswordHash');
    }
    let settings = await query;
    if (!settings) {
        settings = await Settings.create({ key: 'default' });
    }
    return settings;
};

const verifyAdminPassword = async (plainPassword) => {
    const settings = await getOrCreateSettings(true);
    if (settings.adminPasswordHash) {
        return bcrypt.compare(plainPassword, settings.adminPasswordHash);
    }
    return plainPassword === process.env.ADMIN_PASS;
};

const escapeRegex = (str = '') => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');


// ----------------------------------------------------
// SECURITY MIDDLEWARE
// ----------------------------------------------------
const verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(403).json({ message: "Access denied. No token provided." });

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) return res.status(401).json({ message: "Invalid or expired token." });
        req.user = decoded;
        next();
    });
};

const verifyAdmin = (req, res, next) => {
    verifyToken(req, res, () => {
        if (!req.user || req.user.role !== 'admin') {
            return res.status(403).json({ message: "Access denied. Admin privileges required." });
        }
        next();
    });
};


// ----------------------------------------------------
// AUTHENTICATION ROUTES
// ----------------------------------------------------
app.post('/api/auth/register', async (req, res) => {
    const { name, email, phone, password } = req.body;
    try {
        const normalizedEmail = (email || '').trim().toLowerCase();
        const existingUser = await User.findOne({
            email: { $regex: `^${escapeRegex(normalizedEmail)}$`, $options: 'i' }
        });
        if (existingUser) return res.status(400).json({ message: "Email already exists." });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({
            name: (name || '').trim(),
            email: normalizedEmail,
            phone: (phone || '').trim(),
            password: hashedPassword
        });
        await newUser.save();

        const token = jwt.sign({ id: newUser._id, role: 'user' }, process.env.JWT_SECRET, { expiresIn: '7d' });
        res.status(201).json({
            message: "Account created",
            token,
            user: { id: newUser._id, name: newUser.name, email: newUser.email, phone: newUser.phone, role: 'user' }
        });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        // ADMIN LOGIN (checks MongoDB hash first if updated via Settings, falls back to .env)
        if (email === process.env.ADMIN_USER) {
            const isAdminMatch = await verifyAdminPassword(password);
            if (!isAdminMatch) {
                return res.status(401).json({ message: "Incorrect password." });
            }
            const token = jwt.sign({ role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '12h' });
            return res.json({ message: "Admin login successful", token, user: { name: "Saffron Admin", email, role: 'admin' } });
        }

        // GUEST LOGIN
        const user = await User.findOne({
            email: { $regex: `^${escapeRegex((email || '').trim())}$`, $options: 'i' }
        });
        if (!user) return res.status(404).json({ message: "No account found." });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: "Incorrect password." });

        const token = jwt.sign({ id: user._id, role: 'user' }, process.env.JWT_SECRET, { expiresIn: '7d' });
        res.json({
            message: "Login successful",
            token,
            user: { id: user._id, name: user.name, email: user.email, phone: user.phone || '', role: 'user' }
        });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// ----------------------------------------------------
// USER PROFILE ROUTES
// ----------------------------------------------------
app.get('/api/user/profile', verifyToken, async (req, res) => {
    try {
        if (req.user.role === 'admin') {
            return res.json({
                name: 'Saffron Admin',
                email: process.env.ADMIN_USER,
                phone: '',
                role: 'admin'
            });
        }

        const user = await User.findById(req.user.id).select('-password');
        if (!user) return res.status(404).json({ message: "User not found." });

        res.json({
            id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone || '',
            role: 'user'
        });
    } catch (error) {
        console.error('Error fetching profile:', error);
        res.status(500).json({ message: "Error fetching profile.", error: error.message });
    }
});

app.put('/api/user/profile', verifyToken, async (req, res) => {
    try {
        if (req.user.role === 'admin') {
            return res.status(400).json({ message: "Update admin settings from the House Console." });
        }

        const { name, email, phone } = req.body;
        const trimmedName = (name || '').trim();
        const trimmedEmail = (email || '').trim().toLowerCase();
        const trimmedPhone = (phone || '').trim();

        if (!trimmedName || !trimmedEmail) {
            return res.status(400).json({ message: "Name and email are required." });
        }

        const existingWithEmail = await User.findOne({
            _id: { $ne: req.user.id },
            email: { $regex: `^${escapeRegex(trimmedEmail)}$`, $options: 'i' }
        });
        if (existingWithEmail) {
            return res.status(400).json({ message: "That email is already registered to another account." });
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            { name: trimmedName, email: trimmedEmail, phone: trimmedPhone },
            { new: true, runValidators: true }
        ).select('-password');

        if (!updatedUser) return res.status(404).json({ message: "User not found." });

        res.json({
            message: "Profile updated successfully.",
            user: {
                id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                phone: updatedUser.phone || '',
                role: 'user'
            }
        });
    } catch (error) {
        console.error('Error updating profile:', error);
        res.status(500).json({ message: "Error updating profile.", error: error.message });
    }
});

app.put('/api/user/password', verifyToken, async (req, res) => {
    try {
        if (req.user.role === 'admin') {
            return res.status(400).json({ message: "Change the admin password from Admin Settings → Security." });
        }

        const { newPassword } = req.body;
        if (!newPassword || newPassword.length < 8) {
            return res.status(400).json({ message: "Password must be at least 8 characters." });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            { password: hashedPassword },
            { new: true }
        );
        if (!updatedUser) return res.status(404).json({ message: "User not found." });

        res.json({ message: "Password updated successfully." });
    } catch (error) {
        console.error('Error updating password:', error);
        res.status(500).json({ message: "Error updating password.", error: error.message });
    }
});

app.get('/api/user/reservations', verifyToken, async (req, res) => {
    try {
        let userEmail = '';
        if (req.user.role === 'admin') {
            userEmail = process.env.ADMIN_USER || '';
        } else {
            const user = await User.findById(req.user.id).select('email');
            if (!user) return res.status(404).json({ message: "User not found." });
            userEmail = user.email;
        }

        const reservations = await Reservation.find({
            email: { $regex: `^${escapeRegex(userEmail)}$`, $options: 'i' }
        }).sort({ date: -1, time: -1 });

        res.json(reservations);
    } catch (error) {
        console.error('Error fetching user reservations:', error);
        res.status(500).json({ message: "Error fetching reservation history.", error: error.message });
    }
});

app.put('/api/user/reservations/:id/cancel', verifyToken, async (req, res) => {
    try {
        if (req.user.role === 'admin') {
            return res.status(400).json({ message: "Manage reservations from the Admin Console." });
        }

        const user = await User.findById(req.user.id).select('email');
        if (!user) return res.status(404).json({ message: "User not found." });

        const reservation = await Reservation.findById(req.params.id);
        if (!reservation) return res.status(404).json({ message: "Reservation not found." });

        if ((reservation.email || '').toLowerCase() !== user.email.toLowerCase()) {
            return res.status(403).json({ message: "You can only cancel your own reservations." });
        }

        if (reservation.status === 'Completed' || reservation.status === 'Cancelled') {
            return res.status(400).json({ message: `This reservation is already ${reservation.status.toLowerCase()}.` });
        }

        reservation.status = 'Cancelled';
        await reservation.save();

        res.json(reservation);
    } catch (error) {
        console.error('Error cancelling reservation:', error);
        res.status(500).json({ message: "Error cancelling reservation.", error: error.message });
    }
});

app.put('/api/admin/password', verifyAdmin, async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: "Current and new passwords are required." });
    }
    if (newPassword.length < 8) {
        return res.status(400).json({ message: "New password must be at least 8 characters." });
    }

    try {
        const isValid = await verifyAdminPassword(currentPassword);
        if (!isValid) {
            return res.status(401).json({ message: "Current password is incorrect." });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        await Settings.findOneAndUpdate(
            { key: 'default' },
            { adminPasswordHash: hashedPassword },
            { upsert: true, new: true }
        );

        res.json({ message: "Password updated successfully." });
    } catch (error) {
        res.status(500).json({ message: "Error updating password.", error });
    }
});


// ----------------------------------------------------
// MENU ROUTES
// ----------------------------------------------------
app.get('/api/menu', async (req, res) => {
    try {
        const menuItems = await MenuItem.find().sort({ order: 1 });
        res.json(menuItems);
    } catch (error) {
        res.status(500).json({ message: "Error fetching menu", error });
    }
});

app.post('/api/menu', verifyAdmin, async (req, res) => {
    try {
        const newDish = new MenuItem(req.body);
        const savedDish = await newDish.save();
        res.status(201).json(savedDish);
    } catch (error) {
        res.status(400).json({ message: "Error adding dish", error });
    }
});

app.put('/api/menu/:id', verifyAdmin, async (req, res) => {
    try {
        const updatedDish = await MenuItem.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!updatedDish) return res.status(404).json({ message: "Dish not found." });
        res.json(updatedDish);
    } catch (error) {
        res.status(400).json({ message: "Error updating dish", error });
    }
});

app.delete('/api/menu/:id', verifyAdmin, async (req, res) => {
    try {
        const deletedDish = await MenuItem.findByIdAndDelete(req.params.id);
        if (!deletedDish) return res.status(404).json({ message: "Dish not found." });
        res.json({ message: "Dish deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting dish", error });
    }
});


// ----------------------------------------------------
// RESERVATION ROUTES
// ----------------------------------------------------
app.get('/api/reservations/availability', async (req, res) => {
    const date = req.query.date;
    if (!date) {
        return res.status(400).json({ message: "Query parameter 'date' is required." });
    }

    try {
        const [settings, activeBookings] = await Promise.all([
            getOrCreateSettings(false),
            Reservation.find({ date, status: { $ne: 'Cancelled' } }).select('guests')
        ]);

        const bookedSeats = activeBookings.reduce((sum, booking) => sum + (Number(booking.guests) || 0), 0);
        const capacity = Number(settings.nightlyCapacity) || 24;
        const seatsLeft = Math.max(capacity - bookedSeats, 0);

        res.json({ date, capacity, bookedSeats, seatsLeft });
    } catch (error) {
        res.status(500).json({ message: "Error checking availability", error });
    }
});

app.get('/api/reservations', verifyAdmin, async (req, res) => {
    try {
        const reservations = await Reservation.find().sort({ date: 1, time: 1 });
        res.json(reservations);
    } catch (error) {
        console.error('Error fetching reservations:', error);
        res.status(500).json({ message: "Error fetching reservations", error: error.message });
    }
});

app.post('/api/reservations', async (req, res) => {
    try {
        const guestsNum = Number(req.body.guests);
        const date = (req.body.date || '').trim();

        if (!date || !Number.isFinite(guestsNum) || guestsNum < 1) {
            return res.status(400).json({ message: "A valid date and at least 1 guest are required." });
        }

        const [settings, activeBookings] = await Promise.all([
            getOrCreateSettings(false),
            Reservation.find({ date, status: { $ne: 'Cancelled' } }).select('guests')
        ]);

        const bookedSeats = activeBookings.reduce((sum, booking) => sum + (Number(booking.guests) || 0), 0);
        const capacity = Number(settings.nightlyCapacity) || 24;
        const seatsLeft = Math.max(capacity - bookedSeats, 0);

        if (guestsNum > seatsLeft) {
            return res.status(409).json({
                message: seatsLeft === 0
                    ? `No seats left for ${date}. Please choose another date.`
                    : `Only ${seatsLeft} seat${seatsLeft === 1 ? '' : 's'} left for ${date}.`
            });
        }

        const newReservation = new Reservation({
            ...req.body,
            date,
            guests: guestsNum
        });
        const savedReservation = await newReservation.save();
        res.status(201).json(savedReservation);
    } catch (error) {
        res.status(400).json({ message: "Error creating reservation", error: error.message });
    }
});

app.put('/api/reservations/:id/status', verifyAdmin, async (req, res) => {
    try {
        const updatedReservation = await Reservation.findByIdAndUpdate(
            req.params.id,
            { status: req.body.status },
            { new: true, runValidators: true }
        );
        if (!updatedReservation) return res.status(404).json({ message: "Reservation not found." });
        res.json(updatedReservation);
    } catch (error) {
        res.status(400).json({ message: "Error updating status", error });
    }
});

app.delete('/api/reservations/:id', verifyAdmin, async (req, res) => {
    try {
        const deleted = await Reservation.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ message: "Reservation not found." });
        res.json({ message: "Reservation deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting reservation", error });
    }
});


// ----------------------------------------------------
// SETTINGS ROUTES
// ----------------------------------------------------
app.get('/api/settings', async (req, res) => {
    try {
        const settings = await getOrCreateSettings(false);
        res.json({
            nightlyCapacity: settings.nightlyCapacity,
            firstSeating: settings.firstSeating,
            closingNote: settings.closingNote,
            announcement: settings.announcement,
            updatedAt: settings.updatedAt
        });
    } catch (error) {
        res.status(500).json({ message: "Error fetching settings", error });
    }
});

app.put('/api/settings', verifyAdmin, async (req, res) => {
    const { nightlyCapacity, firstSeating, closingNote, announcement } = req.body;
    const capacityNum = Number(nightlyCapacity);

    if (!Number.isFinite(capacityNum) || capacityNum < 1) {
        return res.status(400).json({ message: "Nightly seat capacity must be at least 1." });
    }

    try {
        const updated = await Settings.findOneAndUpdate(
            { key: 'default' },
            {
                nightlyCapacity: capacityNum,
                firstSeating: firstSeating || '18:00',
                closingNote: closingNote || '',
                announcement: announcement || ''
            },
            { upsert: true, new: true, runValidators: true }
        );

        res.json({
            nightlyCapacity: updated.nightlyCapacity,
            firstSeating: updated.firstSeating,
            closingNote: updated.closingNote,
            announcement: updated.announcement,
            updatedAt: updated.updatedAt
        });
    } catch (error) {
        res.status(400).json({ message: "Error updating settings", error });
    }
});


// ----------------------------------------------------
// MESSAGES ("WRITE TO US") ROUTES
// ----------------------------------------------------
app.post('/api/messages', async (req, res) => {
    const { name, phone, message } = req.body;
    if (!name || !phone || !message) {
        return res.status(400).json({ message: "Name, phone, and message are required." });
    }

    try {
        const newMessage = await Message.create({ name, phone, message });
        res.status(201).json(newMessage);
    } catch (error) {
        res.status(400).json({ message: "Error saving message", error });
    }
});

app.get('/api/messages', verifyAdmin, async (req, res) => {
    try {
        const messages = await Message.find().sort({ createdAt: -1 });
        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: "Error fetching messages", error });
    }
});

app.put('/api/messages/:id/read', verifyAdmin, async (req, res) => {
    try {
        const isRead = typeof req.body.isRead === 'boolean' ? req.body.isRead : true;
        const updated = await Message.findByIdAndUpdate(
            req.params.id,
            { isRead },
            { new: true }
        );
        if (!updated) return res.status(404).json({ message: "Message not found." });
        res.json(updated);
    } catch (error) {
        res.status(400).json({ message: "Error updating message", error });
    }
});

app.delete('/api/messages/:id', verifyAdmin, async (req, res) => {
    try {
        const deleted = await Message.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ message: "Message not found." });
        res.json({ message: "Message deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting message", error });
    }
});


// ----------------------------------------------------
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('✦ Successfully connected to MongoDB');
        app.listen(PORT, () => {
            console.log(`✦ Server is successfully running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error('Database connection error:', error);
        process.exit(1);
    });
