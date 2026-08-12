// server.js
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
require('dotenv').config();

// Import our raw MySQL connection pool tester
const { testConnection } = require('./config/db');

// Route Imports
const authRoutes = require('./routes/authRoutes');
const postRoutes = require('./routes/postRoutes');
const commentRoutes = require('./routes/commentRoutes');
const tagRoutes = require('./routes/tagRoutes');

const app = express();

// Middleware
// app.use(cors());
app.use(express.json()); // Parses incoming JSON payloads
app.use(cookieParser()); // Parses HTTP-Only cookies
app.use(cors({
    origin: 'http://localhost:5173', // Your React app's URL
    credentials: true                // MUST be true to accept cookies
}));

// --- THIS IS THE LINE YOU NEEDED FOR IMAGES ---
// It tells Express to make the "uploads" folder publicly accessible via URL
app.use('/uploads', express.static('uploads'));
// ----------------------------------------------

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/tags', tagRoutes);

// Basic Health Check Route
app.get('/', (req, res) => {
    res.json({ message: 'Raw SQL Blog API is running...' });
});

// Boot up Database and Server
const startServer = async () => {
    // Test the raw MySQL connection pool before starting the server
    await testConnection();

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
};

startServer();