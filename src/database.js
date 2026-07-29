// src/database.js
const mysql = require('mysql2/promise');

const dbName = process.env.DB_NAME || 'my_app_db';

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'admin',
    password: process.env.DB_PASSWORD || '',
    database: dbName,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
};

const pool = mysql.createPool(dbConfig);

async function setupDatabase(maxRetries = 5, delayMs = 3000) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            // First ensure the database exists using a direct connection
            const rootConnection = await mysql.createConnection({
                host: dbConfig.host,
                user: dbConfig.user,
                password: dbConfig.password,
            });

            await rootConnection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
            console.log(`Database "${dbName}" is ready.`);
            await rootConnection.end();

            // Get a connection from the pool
            const connection = await pool.getConnection();
            console.log(`Using database "${dbName}"`);

            const createTableQuery = `
                CREATE TABLE IF NOT EXISTS notes (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    title VARCHAR(255) NOT NULL,
                    content TEXT NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            `;
            await connection.query(createTableQuery);
            console.log('Table "notes" is ready.');
            connection.release();
            return;
        } catch (err) {
            console.error(`Database setup attempt ${attempt}/${maxRetries} failed: ${err.message}`);
            if (attempt === maxRetries) {
                console.error('Max database connection retries reached. Service will proceed, but DB calls may fail until MySQL is available.');
            } else {
                console.log(`Retrying in ${delayMs / 1000}s...`);
                await new Promise(resolve => setTimeout(resolve, delayMs));
            }
        }
    }
}

// Trigger setup with retries
setupDatabase();

module.exports = pool;


