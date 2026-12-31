
const Database = require("better-sqlite3");

// Create or open the SQLite database
const db = new Database("chat.db");

// Create messages table if it does not exist
db.exec(`
    CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        room TEXT NOT NULL,
        name TEXT NOT NULL,
        text TEXT NOT NULL,
        created_at TEXT NOT NULL
    )
`);

console.log("SQLite database connected successfully!");

module.exports = db;
