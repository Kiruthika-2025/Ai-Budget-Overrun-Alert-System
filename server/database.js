const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'budget.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
    }
});

const init = () => {
    db.serialize(() => {
        // Users Table
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name TEXT,
            email TEXT UNIQUE,
            username TEXT UNIQUE,
            password TEXT,
            role TEXT DEFAULT 'user'
        )`, (err) => {
            // Always try to add columns in case the table existed with old schema
            db.run(`ALTER TABLE users ADD COLUMN full_name TEXT`, (alterErr) => {
                if (!alterErr) console.log("Added full_name column to users table");
            });
            db.run(`ALTER TABLE users ADD COLUMN email TEXT`, (alterErr) => {
                if (!alterErr) {
                    console.log("Added email column to users table");
                    db.run(`CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users (email)`);
                }
            });
            db.run(`ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'user'`, (alterErr) => {
                if (!alterErr) console.log("Added role column to users table");
            });

            // Seed Admin User
            const adminUsername = 'admin';
            const adminPassword = 'admin123';
            const adminRole = 'admin';
            const adminFullName = 'System Admin';
            const adminEmail = 'admin@budgetapp.com';

            db.get(`SELECT * FROM users WHERE username = ?`, [adminUsername], (err, row) => {
                if (!row) {
                    db.run(`INSERT INTO users (full_name, email, username, password, role) VALUES (?, ?, ?, ?, ?)`,
                        [adminFullName, adminEmail, adminUsername, adminPassword, adminRole],
                        (err) => {
                            if (err) console.error("Error creating admin:", err.message);
                            else console.log("Admin user created (admin/admin123)");
                        }
                    );
                }
            });
        });

        // Budgets Table
        db.run(`CREATE TABLE IF NOT EXISTS budgets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            month TEXT,
            amount REAL,
            UNIQUE(user_id, month),
            FOREIGN KEY(user_id) REFERENCES users(id)
        )`);

        // Expenses Table
        db.run(`CREATE TABLE IF NOT EXISTS expenses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            amount REAL,
            category TEXT,
            date TEXT,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )`);

        // Category Budgets Table
        db.run(`CREATE TABLE IF NOT EXISTS category_budgets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            month TEXT,
            category TEXT,
            limit_amount REAL,
            UNIQUE(user_id, month, category),
            FOREIGN KEY(user_id) REFERENCES users(id)
        )`);

        // Email Sent Status Table (NEW)
        db.run(`CREATE TABLE IF NOT EXISTS email_sent_status (
            user_id INTEGER,
            month TEXT,
            medium_risk_sent BOOLEAN DEFAULT 0,
            high_risk_sent BOOLEAN DEFAULT 0,
            PRIMARY KEY(user_id, month),
            FOREIGN KEY(user_id) REFERENCES users(id)
        )`);
    });
};

module.exports = {
    db,
    init
};
