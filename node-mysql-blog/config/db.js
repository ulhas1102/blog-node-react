// config/db.js
const mysql = require('mysql2/promise');
require('dotenv').config();

// Create a connection pool for raw SQL queries
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    waitForConnections: true,
    connectionLimit: 10, // Max concurrent connections
    queueLimit: 0
});

// Test the connection
const testConnection = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('MySQL Pool connected successfully.');
        connection.release(); // Always release the connection back to the pool
    } catch (error) {
        console.error('Database connection failed:', error.message);
        process.exit(1);
    }
};

module.exports = { pool, testConnection };