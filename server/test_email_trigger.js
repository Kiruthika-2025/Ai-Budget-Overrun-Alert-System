const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Mock current month to verify reset
const mockMonth = '2026-02';

const db = new sqlite3.Database(':memory:');

async function runTest() {
    console.log("--- Starting Budget Alert Logic Verification ---");

    // 1. Setup Tables
    await new Promise((resolve) => {
        db.serialize(() => {
            db.run(`CREATE TABLE users (id INTEGER PRIMARY KEY, full_name TEXT, email TEXT, role TEXT)`);
            db.run(`CREATE TABLE budgets (user_id INTEGER, month TEXT, amount REAL)`);
            db.run(`CREATE TABLE expenses (user_id INTEGER, amount REAL, date TEXT)`);
            db.run(`CREATE TABLE email_sent_status (user_id INTEGER, month TEXT, medium_risk_sent BOOLEAN DEFAULT 0, high_risk_sent BOOLEAN DEFAULT 0)`);

            // Seed User
            db.run(`INSERT INTO users (id, full_name, email, role) VALUES (1, 'Test User', 'test@example.com', 'user')`);
            db.run(`INSERT INTO budgets (user_id, month, amount) VALUES (1, '${mockMonth}', 1000)`);
            resolve();
        });
    });

    console.log("✓ Initialized mock database");

    // 2. Logic to test (Simplified version of checkAndTriggerBudgetAlerts)
    async function testCheckTrigger(userId, currentMonth, totalSpent) {
        const budget = 1000;
        const usagePercentage = (totalSpent / budget) * 100;

        let alertStatus = await new Promise((resolve) => {
            db.get(`SELECT * FROM email_sent_status WHERE user_id = ? AND month = ?`, [userId, currentMonth], (err, row) => resolve(row));
        });

        if (!alertStatus) {
            await new Promise((resolve) => {
                db.run(`INSERT INTO email_sent_status (user_id, month) VALUES (?, ?)`, [userId, currentMonth], () => resolve());
            });
            alertStatus = { medium_risk_sent: 0, high_risk_sent: 0 };
        }

        let emailSent = null;

        if (usagePercentage >= 85 && !alertStatus.high_risk_sent) {
            emailSent = 'High';
            await new Promise((resolve) => {
                db.run(`UPDATE email_sent_status SET high_risk_sent = 1 WHERE user_id = ? AND month = ?`, [userId, currentMonth], () => resolve());
            });
        } else if (usagePercentage >= 60 && usagePercentage < 85 && !alertStatus.medium_risk_sent) {
            emailSent = 'Medium';
            await new Promise((resolve) => {
                db.run(`UPDATE email_sent_status SET medium_risk_sent = 1 WHERE user_id = ? AND month = ?`, [userId, currentMonth], () => resolve());
            });
        }

        return emailSent;
    }

    // Test cases
    console.log("\nScenario 1: User reaches 65% (Medium Risk)");
    let result = await testCheckTrigger(1, mockMonth, 650);
    console.log(`Expected: Medium, Result: ${result}`);

    console.log("\nScenario 2: User adds more expense (75%) - Should NOT send another Medium alert");
    result = await testCheckTrigger(1, mockMonth, 750);
    console.log(`Expected: null, Result: ${result}`);

    console.log("\nScenario 3: User reaches 90% (High Risk)");
    result = await testCheckTrigger(1, mockMonth, 900);
    console.log(`Expected: High, Result: ${result}`);

    console.log("\nScenario 4: User adds more expense (95%) - Should NOT send another High alert");
    result = await testCheckTrigger(1, mockMonth, 950);
    console.log(`Expected: null, Result: ${result}`);

    console.log("\nScenario 5: New Month (2026-03)");
    result = await testCheckTrigger(1, '2026-03', 650);
    console.log(`Expected: Medium, Result: ${result}`);

    console.log("\n--- Verification Complete ---");
    db.close();
}

runTest().catch(console.error);
