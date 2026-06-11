const express = require('express');
const http = require('http'); 
const { Server } = require('socket.io'); 
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// Model & Service Imports
const User = require('./models/User'); 
const { initWhatsApp } = require('./services/whatsappService'); 

const app = express();
const server = http.createServer(app); 

// 1. Initialize Socket.io
const io = new Server(server, {
    cors: { origin: "*" } 
});

// 2. MIDDLEWARE (This MUST come before routes)
// English Note: Always put middleware before app.use('/api', ...)
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 3. Root Route
app.get('/', (req, res) => {
    res.send('🚀 Smart Coaching System Backend is Running!');
});

// 4. API Routes Setup (Middleware must be above this)
app.use('/api', require('./routes/api'));

// 5. Database Connection
const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/coaching_erp';

mongoose.connect(mongoURI)
    .then(async () => {
        console.log('✅ MongoDB Connected');
        await createDefaultUsers(); 
        console.log('📡 WhatsApp service is ready.');
    })
    .catch(err => console.error('❌ MongoDB Connection Error:', err));

// Manual WhatsApp Trigger Route
app.get('/api/start-whatsapp', (req, res) => {
    try {
        console.log('📱 Manual WhatsApp initialization triggered...');
        initWhatsApp(io); 
        res.json({ success: true, message: "WhatsApp initialization started." });
    } catch (error) {
        res.status(500).json({ success: false, message: "Failed to start WhatsApp." });
    }
});

// Seed Initial Users
async function createDefaultUsers() {
    try {
        const users = [
            { userId: process.env.ADMIN_ID || 'admin123', password: process.env.ADMIN_PASSWORD || 'admin@pass', role: 'Admin' },
            { userId: process.env.EDITOR_ID || 'editor456', password: process.env.EDITOR_PASSWORD || 'editor@pass', role: 'Editor' }
        ];

        for (let u of users) {
            const exists = await User.findOne({ userId: u.userId });
            if (!exists) {
                await User.create(u);
                console.log(`👤 User Created: ${u.userId}`);
            }
        }
    } catch (error) {
        console.error('❌ Error seeding users:', error);
    }
}

// 6. Start Server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});