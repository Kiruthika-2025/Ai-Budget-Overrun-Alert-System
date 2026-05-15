const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, 'budget.db');
const db = new sqlite3.Database(dbPath);

console.log("Checking Users Table:");
db.all("SELECT id, username, full_name, email FROM users", (err, rows) => {
    console.log(JSON.stringify(rows, null, 2));

    console.log("\nChecking associated data for deleted user ID 5 (if any):");
    db.get("SELECT count(*) as count FROM budgets WHERE user_id = 5", (err, row) => {
        console.log("Budgets count for ID 5: " + row.count);
    });
    db.get("SELECT count(*) as count FROM expenses WHERE user_id = 5", (err, row) => {
        console.log("Expenses count for ID 5: " + row.count);
    });
    db.get("SELECT count(*) as count FROM category_budgets WHERE user_id = 5", (err, row) => {
        console.log("Category Budgets count for ID 5: " + row.count);
    });
});

setTimeout(() => db.close(), 1000);
