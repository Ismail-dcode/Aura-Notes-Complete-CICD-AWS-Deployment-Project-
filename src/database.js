// src/database.js
const mysql = require('mysql2/promise');  // Note: promise-based MySQL library

// Define database name
const dbName = 'my_app_db';

// Define database configuration (only host uses process.env.DB_HOST)
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: 'admin',
    password: 'hash1234',
    database: dbName,
    connectionLimit: 10,  // Number of connections allowed at a time
};

// Create a MySQL connection pool
const pool = mysql.createPool(dbConfig);

async function setupDatabase() {
    try {
        // First ensure the database exists using a direct connection without database pre-selected
        const rootConnection = await mysql.createConnection({
            host: dbConfig.host,
            user: dbConfig.user,
            password: dbConfig.password,
        });

        await rootConnection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
        console.log(`Database "${dbName}" is ready.`);
        await rootConnection.end();

        // Get a connection from the pool (which automatically connects to dbName)
        const connection = await pool.getConnection();
        console.log(`Using database "${dbName}"`);

        // Create the table if it doesn't exist
        const createTableQuery = `
            CREATE TABLE IF NOT EXISTS notes (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                content TEXT NOT NULL,
                category VARCHAR(50) DEFAULT 'General',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `;
        await connection.query(createTableQuery);

        // Ensure category column exists for existing databases
        try {
            await connection.query(`ALTER TABLE notes ADD COLUMN category VARCHAR(50) DEFAULT 'General'`);
        } catch (colErr) {
            // Column already exists or table altered - safe to ignore duplicate column error
        }

        console.log('Table "notes" is ready with category column.');

        // Release the connection back to the pool
        connection.release();
    } catch (err) {
        console.error('Error during database setup:', err.message);
    }
}

// Call the setup function
setupDatabase();

module.exports = pool;

