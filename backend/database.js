const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    
    // Create Users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      mobile TEXT UNIQUE NOT NULL,
      name TEXT,
      email TEXT,
      role TEXT DEFAULT 'customer'
    )`);

    // Safely attempt to add role column to existing tables
    db.run(`ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'customer'`, (err) => {
      // Ignore error if column already exists
    });

    // Create Addresses table
    db.run(`CREATE TABLE IF NOT EXISTS addresses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      type TEXT NOT NULL,
      street TEXT NOT NULL,
      city TEXT NOT NULL,
      pincode TEXT NOT NULL,
      lat REAL,
      lng REAL,
      FOREIGN KEY(user_id) REFERENCES users(id)
    )`);
  }
});

module.exports = db;
