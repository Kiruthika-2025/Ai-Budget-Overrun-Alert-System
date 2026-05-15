const express = require('express');
const router = express.Router();
const db = require('./database');
const { analyzeSpending, generateAdvice, calculateRisk, getMLFeatures, getDynamicAdvice, analyzeCategoryLimits, getCurrentMonth } = require('./prediction');
const { kMeans, classifyUser } = require('./ml');
const { sendBudgetAlert } = require('./emailService');


// Signup
router.post('/auth/signup', (req, res) => {
    const { full_name, email, username, password } = req.body;
    db.db.run(`INSERT INTO users (full_name, email, username, password) VALUES (?, ?, ?, ?)`, [full_name, email, username, password], function (err) {
        if (err) {
            let errorMsg = 'Registration failed';
            if (err.message.includes('UNIQUE constraint failed: users.username')) {
                errorMsg = 'Username already exists';
            } else if (err.message.includes('UNIQUE constraint failed: users.email')) {
                errorMsg = 'Email already exists';
            }
            return res.status(400).json({ error: errorMsg });
        }
        res.json({ id: this.lastID, username, full_name, email });
    });
});

// Login
router.post('/auth/login', (req, res) => {
    const { username, password } = req.body;
    db.db.get(`SELECT id, username, role FROM users WHERE username = ? AND password = ?`, [username, password], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) return res.status(401).json({ error: 'Invalid credentials' });
        res.json(row);
    });
});

// Middleware to check if user is admin (Mock)
const checkAdmin = (req, res, next) => {
    const adminId = req.query.adminId || req.body.adminId;
    if (!adminId) return res.status(403).json({ error: 'Unauthorized' });

    db.db.get(`SELECT role FROM users WHERE id = ?`, [adminId], (err, row) => {
        if (err || !row || row.role !== 'admin') {
            console.warn(`Admin access denied for ID: ${adminId}`);
            return res.status(403).json({ error: 'Access denied. Admins only.' });
        }
        next();
    });
};

/* --- ADMIN ROUTES --- */

// Get Admin Stats
router.get('/admin/stats', checkAdmin, (req, res) => {
    const currentMonth = getCurrentMonth();

    db.db.all(`SELECT id FROM users WHERE role != 'admin'`, [], (err, allUsers) => {
        if (err) return res.status(500).json({ error: err.message });

        const featurePromises = allUsers.map(u => {
            return new Promise((resolve) => {
                db.db.get(`SELECT amount FROM budgets WHERE user_id = ? ORDER BY month DESC LIMIT 1`, [u.id], (err, bRow) => {
                    const b = bRow ? bRow.amount : 0;
                    db.db.all(`SELECT amount, category FROM expenses WHERE user_id = ? AND date LIKE ?`, [u.id, `${currentMonth}%`], (err, eRows) => {
                        resolve(getMLFeatures(eRows || [], b));
                    });
                });
            });
        });

        Promise.all(featurePromises).then(allFeatures => {
            const clustering = kMeans(allFeatures, 3);
            const distribution = { 'Conservative': 0, 'Balanced': 0, 'High-Risk': 0 };

            if (clustering) {
                allFeatures.forEach(f => {
                    const label = classifyUser(f, clustering.centroids);
                    distribution[label]++;
                });
            }

            db.db.get(`SELECT SUM(amount) as totalDep FROM expenses WHERE date LIKE ?`, [`${currentMonth}%`], (err, expenseRow) => {
                const totalExpenses = expenseRow ? expenseRow.totalDep : 0;
                res.json({
                    totalUsers: allUsers.length,
                    totalDep: totalExpenses || 0,
                    distribution
                });
            });
        });
    });
});

// Get All Users (Admin only)
router.get('/admin/users', checkAdmin, (req, res) => {
    const currentMonth = getCurrentMonth();
    db.db.all(`SELECT id, full_name, email, username, role FROM users WHERE role != 'admin'`, [], (err, users) => {
        if (err) return res.status(500).json({ error: err.message });
        console.log(`Admin User List: Found ${users.length} users`);

        const promises = users.map(user => {
            return new Promise((resolve) => {
                db.db.get(`SELECT amount FROM budgets WHERE user_id = ? ORDER BY month DESC LIMIT 1`, [user.id], (err, budgetRow) => {
                    const budget = budgetRow ? budgetRow.amount : 0;
                    db.db.all(`SELECT amount FROM expenses WHERE user_id = ? AND date LIKE ?`, [user.id, `${currentMonth}%`], (err, expenses) => {
                        const totalExpenses = expenses ? expenses.reduce((sum, e) => sum + e.amount, 0) : 0;
                        const risk = calculateRisk(totalExpenses, budget);

                        // Fetch email alert status
                        db.db.get(`SELECT medium_risk_sent, high_risk_sent FROM email_sent_status WHERE user_id = ? AND month = ?`, [user.id, currentMonth], (err, alertRow) => {
                            resolve({
                                ...user,
                                budget,
                                totalExpenses,
                                risk,
                                alerts: alertRow || { medium_risk_sent: 0, high_risk_sent: 0 }
                            });
                        });
                    });
                });
            });
        });
        Promise.all(promises).then(data => res.json(data));
    });
});

// Get Risk Insights (Admin only)
router.get('/admin/risk-insights', checkAdmin, (req, res) => {
    const currentMonth = getCurrentMonth();

    db.db.all(`SELECT id, username FROM users WHERE role != 'admin'`, [], (err, users) => {
        if (err) return res.status(500).json({ error: err.message });

        const userPromises = users.map(user => {
            return new Promise((resolve) => {
                // Get budget
                db.db.get(`SELECT amount FROM budgets WHERE user_id = ? ORDER BY month DESC LIMIT 1`, [user.id], (err, budgetRow) => {
                    const budget = budgetRow ? budgetRow.amount : 0;

                    // Get expenses
                    db.db.all(`SELECT amount, category FROM expenses WHERE user_id = ? AND date LIKE ?`, [user.id, `${currentMonth}%`], (err, expenses) => {
                        const totalExpenses = expenses ? expenses.reduce((sum, e) => sum + e.amount, 0) : 0;
                        const risk = calculateRisk(totalExpenses, budget);

                        // Calculate budget usage percentage
                        const budgetUsage = budget > 0 ? (totalExpenses / budget) * 100 : 0;

                        // Determine risk reason
                        let riskReason = '';
                        if (budgetUsage > 100) {
                            riskReason = `Budget exceeded by ${(budgetUsage - 100).toFixed(0)}%`;
                        } else if (budgetUsage > 80) {
                            riskReason = `High budget usage (${budgetUsage.toFixed(0)}%)`;
                        } else if (budgetUsage > 60) {
                            riskReason = `Moderate spending (${budgetUsage.toFixed(0)}%)`;
                        } else {
                            riskReason = `Low spending (${budgetUsage.toFixed(0)}%)`;
                        }

                        // Get category limits
                        db.db.all(`SELECT category, limit_amount FROM category_budgets WHERE user_id = ? AND month = ?`, [user.id, currentMonth], (err, categoryLimits) => {
                            const limits = {};
                            if (!err && categoryLimits) {
                                categoryLimits.forEach(row => {
                                    limits[row.category] = row.limit_amount;
                                });
                            }

                            // Aggregate category spending
                            const categoryTotals = {};
                            if (expenses) {
                                expenses.forEach(e => {
                                    categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
                                });
                            }

                            resolve({
                                userId: user.id,
                                username: user.username,
                                risk,
                                budgetUsage: budgetUsage.toFixed(1),
                                riskReason,
                                budget,
                                totalExpenses,
                                categoryTotals,
                                categoryLimits: limits
                            });
                        });
                    });
                });
            });
        });

        Promise.all(userPromises).then(userData => {
            // Calculate risk distribution
            const riskCounts = { Low: 0, Medium: 0, High: 0 };
            userData.forEach(u => {
                riskCounts[u.risk] = (riskCounts[u.risk] || 0) + 1;
            });

            const totalUsers = userData.length;
            const riskDistribution = {
                Low: {
                    count: riskCounts.Low,
                    percentage: totalUsers > 0 ? ((riskCounts.Low / totalUsers) * 100).toFixed(1) : 0
                },
                Medium: {
                    count: riskCounts.Medium,
                    percentage: totalUsers > 0 ? ((riskCounts.Medium / totalUsers) * 100).toFixed(1) : 0
                },
                High: {
                    count: riskCounts.High,
                    percentage: totalUsers > 0 ? ((riskCounts.High / totalUsers) * 100).toFixed(1) : 0
                }
            };

            // Get high-risk users
            const highRiskUsers = userData
                .filter(u => u.risk === 'High')
                .map(u => ({
                    userId: u.userId,
                    username: u.username,
                    riskReason: u.riskReason,
                    budgetUsage: u.budgetUsage
                }));

            // Aggregate category overspending across all users
            const categoryAggregation = {};
            userData.forEach(u => {
                Object.keys(u.categoryTotals).forEach(category => {
                    if (!categoryAggregation[category]) {
                        categoryAggregation[category] = {
                            totalSpent: 0,
                            usersOverLimit: 0,
                            totalOverage: 0
                        };
                    }

                    const spent = u.categoryTotals[category];
                    const limit = u.categoryLimits[category] || 0;

                    categoryAggregation[category].totalSpent += spent;

                    if (limit > 0 && spent > limit) {
                        categoryAggregation[category].usersOverLimit++;
                        categoryAggregation[category].totalOverage += (spent - limit);
                    }
                });
            });

            // Convert to array and calculate averages
            const categoryOverspending = Object.keys(categoryAggregation)
                .map(category => ({
                    category,
                    totalSpent: categoryAggregation[category].totalSpent,
                    usersOverLimit: categoryAggregation[category].usersOverLimit,
                    avgOverage: categoryAggregation[category].usersOverLimit > 0
                        ? (categoryAggregation[category].totalOverage / categoryAggregation[category].usersOverLimit).toFixed(0)
                        : 0
                }))
                .sort((a, b) => b.usersOverLimit - a.usersOverLimit)
                .slice(0, 5); // Top 5 overspent categories

            res.json({
                riskDistribution,
                highRiskUsers,
                categoryOverspending
            });
        });
    });
});

// Delete User (Admin only)
router.delete('/admin/users/:userId', checkAdmin, (req, res) => {
    const { userId } = req.params;

    db.db.serialize(() => {
        // Cascading delete
        db.db.run(`DELETE FROM expenses WHERE user_id = ?`, [userId]);
        db.db.run(`DELETE FROM budgets WHERE user_id = ?`, [userId]);
        db.db.run(`DELETE FROM category_budgets WHERE user_id = ?`, [userId]);
        db.db.run(`DELETE FROM users WHERE id = ? AND role != 'admin'`, [userId], function (err) {
            if (err) return res.status(500).json({ error: err.message });
            if (this.changes === 0) return res.status(404).json({ error: 'User not found or cannot delete admin' });
            res.json({ success: true, message: 'User deleted successfully' });
        });
    });
});

/* --- USER ROUTES --- */

// Get Budget (Fetches current month or most recent)
router.get('/budget/:userId', (req, res) => {
    const { userId } = req.params;
    const currentMonth = getCurrentMonth();

    // First, try to find budget specifically for this month
    db.db.get(`SELECT * FROM budgets WHERE user_id = ? AND month = ?`, [userId, currentMonth], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (row) {
            return res.json(row);
        }

        // Fallback: most recent budget
        db.db.get(`SELECT * FROM budgets WHERE user_id = ? ORDER BY month DESC LIMIT 1`, [userId], (err, fallbackRow) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(fallbackRow || { amount: 0 });
        });
    });
});

// Set Budget
router.post('/budget', (req, res) => {
    const { userId, amount } = req.body;
    const currentMonth = getCurrentMonth();
    console.log(`Setting budget for ${userId} to ${amount} for ${currentMonth}`);
    db.db.run(`INSERT OR REPLACE INTO budgets (user_id, month, amount) VALUES (?, ?, ?)`, [userId, currentMonth, amount], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true, amount });
    });
});

// Get Expenses (Current Month only)
router.get('/expenses/:userId', (req, res) => {
    const { userId } = req.params;
    const currentMonth = getCurrentMonth();

    db.db.all(`SELECT * FROM expenses WHERE user_id = ? AND date LIKE ? ORDER BY date DESC`, [userId, `${currentMonth}%`], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Add Expense
router.post('/expenses', (req, res) => {
    const { userId, amount, category, date } = req.body;
    db.db.run(`INSERT INTO expenses (user_id, amount, category, date) VALUES (?, ?, ?, ?)`, [userId, amount, category, date], function (err) {
        if (err) return res.status(500).json({ error: err.message });

        const expenseId = this.lastID;
        const currentMonth = getCurrentMonth();

        // Trigger Budget Alert Check (Async, don't block response)
        checkAndTriggerBudgetAlerts(userId, currentMonth).catch(console.error);

        res.json({ id: expenseId, amount, category, date });
    });
});

/**
 * Helper to check budget usage and trigger emails if thresholds are crossed.
 */
async function checkAndTriggerBudgetAlerts(userId, currentMonth, force = false) {
    console.log(`[DEBUG] Checking alerts for User ${userId} for ${currentMonth} (Force: ${force})`);
    // 1. Skip admins
    const user = await new Promise((resolve) => {
        db.db.get(`SELECT full_name, email, role FROM users WHERE id = ?`, [userId], (err, row) => resolve(row));
    });
    if (!user) {
        console.log(`[DEBUG] User ${userId} not found`);
        return;
    }
    // Only check admin skip for automated triggers, manual triggers might be for testing admin accounts too
    if (user.role === 'admin' && !force) {
        console.log(`[DEBUG] User ${userId} is admin, skipping automated alert`);
        return;
    }

    // 2. Get Budget
    const budgetRow = await new Promise((resolve) => {
        db.db.get(`SELECT amount FROM budgets WHERE user_id = ? AND month = ?`, [userId, currentMonth], (err, row) => resolve(row));
    });
    const budget = budgetRow ? budgetRow.amount : 0;
    console.log(`[DEBUG] User ${userId} budget: ${budget}`);
    if (budget <= 0) return;

    // 3. Get Total Spent
    const expenses = await new Promise((resolve) => {
        db.db.all(`SELECT amount FROM expenses WHERE user_id = ? AND date LIKE ?`, [userId, `${currentMonth}%`], (err, rows) => resolve(rows || []));
    });
    const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
    const usagePercentage = (totalSpent / budget) * 100;
    console.log(`[DEBUG] User ${userId} usage: ${usagePercentage.toFixed(2)}% (${totalSpent}/${budget})`);

    // 4. Get Current Monthly Alert Status
    let alertStatus = await new Promise((resolve) => {
        db.db.get(`SELECT * FROM email_sent_status WHERE user_id = ? AND month = ?`, [userId, currentMonth], (err, row) => resolve(row));
    });

    if (!alertStatus) {
        console.log(`[DEBUG] No alert status found for user ${userId}, creating new entry`);
        await new Promise((resolve, reject) => {
            db.db.run(`INSERT INTO email_sent_status (user_id, month) VALUES (?, ?)`, [userId, currentMonth], (err) => err ? reject(err) : resolve());
        });
        alertStatus = { medium_risk_sent: 0, high_risk_sent: 0 };
    }

    // 5. Check Thresholds (Use Balanced as default for automated triggers)
    const dynamic = getDynamicAdvice({ totalSpent }, budget, 'Balanced');
    const budgetInfo = {
        usagePercentage: usagePercentage.toFixed(1),
        totalSpent: totalSpent.toFixed(2),
        remainingBudget: (budget - totalSpent).toFixed(2),
        daysLeft: dynamic.daysLeft,
        dailyLimit: dynamic.dailyAllowedSpend.toFixed(2)
    };

    let highRiskEmailTriggered = false;

    // High Risk Check (>= 85%)
    if (usagePercentage >= 85 && (!alertStatus.high_risk_sent || force)) {
        console.log(`[DEBUG] Attempting to send HIGH RISK alert for user ${userId}`);
        const sent = await sendBudgetAlert(user.email, user.full_name, budgetInfo, 'High');
        if (sent) {
            await new Promise((resolve, reject) => {
                db.db.run(`UPDATE email_sent_status SET high_risk_sent = 1 WHERE user_id = ? AND month = ?`, [userId, currentMonth], (err) => err ? reject(err) : resolve());
            });
            console.log(`[DEBUG] High Risk alert sent and recorded for user ${userId}`);
            highRiskEmailTriggered = true;
        }
    }

    // Medium Risk Check (50% to 85%)
    // Skip if we just sent a High Risk email, or if High Risk flag is already set (it's redundant)
    const shouldSendMedium = usagePercentage >= 50 && usagePercentage < 85;
    const forceMedium = force && usagePercentage >= 50;

    if ((shouldSendMedium && !alertStatus.medium_risk_sent) || forceMedium) {
        // Additionally check that we didn't just trigger high risk to avoid double emails in one go
        if (!highRiskEmailTriggered) {
            console.log(`[DEBUG] Attempting to send MEDIUM RISK alert for user ${userId}`);
            const sent = await sendBudgetAlert(user.email, user.full_name, budgetInfo, 'Medium');
            if (sent) {
                await new Promise((resolve, reject) => {
                    db.db.run(`UPDATE email_sent_status SET medium_risk_sent = 1 WHERE user_id = ? AND month = ?`, [userId, currentMonth], (err) => err ? reject(err) : resolve());
                });
                console.log(`[DEBUG] Medium Risk alert sent and recorded for user ${userId}`);
            }
        } else {
            console.log(`[DEBUG] Skipping Medium Risk alert for user ${userId} as High Risk alert was just sent.`);
        }
    }

    if (usagePercentage < 50 && !force) {
        console.log(`[DEBUG] User ${userId} is under risk thresholds (${usagePercentage.toFixed(1)}%). No alerts needed.`);
    }
}

// Get Category Budgets (Current Month)
router.get('/category-budgets/:userId', (req, res) => {
    const { userId } = req.params;
    const currentMonth = getCurrentMonth();
    db.db.all(`SELECT category, limit_amount FROM category_budgets WHERE user_id = ? AND month = ?`, [userId, currentMonth], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        // Convert array to object for easier frontend consumption
        const limits = {};
        rows.forEach(row => {
            limits[row.category] = row.limit_amount;
        });
        res.json(limits);
    });
});

// Set/Update Category Budgets
router.post('/category-budgets', (req, res) => {
    const { userId, limits } = req.body;
    const currentMonth = getCurrentMonth();

    if (!limits || typeof limits !== 'object') {
        return res.status(400).json({ error: 'Invalid limits format' });
    }

    db.db.serialize(() => {
        const categories = Object.keys(limits);
        let completed = 0;
        let hasError = false;

        categories.forEach(category => {
            const amount = limits[category];
            if (amount > 0) {
                db.db.run(
                    `INSERT OR REPLACE INTO category_budgets (user_id, month, category, limit_amount) VALUES (?, ?, ?, ?)`,
                    [userId, currentMonth, category, amount],
                    (err) => {
                        if (err && !hasError) {
                            hasError = true;
                            return res.status(500).json({ error: err.message });
                        }
                        completed++;
                        if (completed === categories.length && !hasError) {
                            res.json({ success: true, message: 'Category budgets updated successfully' });
                        }
                    }
                );
            } else {
                // Remove limit if amount is 0 or negative
                db.db.run(
                    `DELETE FROM category_budgets WHERE user_id = ? AND month = ? AND category = ?`,
                    [userId, currentMonth, category],
                    (err) => {
                        if (err && !hasError) {
                            hasError = true;
                            return res.status(500).json({ error: err.message });
                        }
                        completed++;
                        if (completed === categories.length && !hasError) {
                            res.json({ success: true, message: 'Category budgets updated successfully' });
                        }
                    }
                );
            }
        });
    });
});

// Spending Analysis & Advice API

router.get('/prediction/:userId', (req, res) => {
    const { userId } = req.params;
    const currentMonth = getCurrentMonth();

    // Prefer current month budget, then fallback
    db.db.get(`SELECT amount FROM budgets WHERE user_id = ? AND month = ?`, [userId, currentMonth], (err, budgetRow) => {
        if (err) return res.status(500).json({ error: err.message });

        let fetchPromise;
        if (budgetRow) {
            fetchPromise = Promise.resolve(budgetRow.amount);
        } else {
            fetchPromise = new Promise((resolve) => {
                db.db.get(`SELECT amount FROM budgets WHERE user_id = ? ORDER BY month DESC LIMIT 1`, [userId], (err, fallback) => {
                    resolve(fallback ? fallback.amount : 0);
                });
            });
        }

        fetchPromise.then(budget => {
            const currentMonth = getCurrentMonth();
            // Fetch ALL users and expenses to run global clustering
            db.db.all(`SELECT id FROM users WHERE role != 'admin'`, [], (err, allUsers) => {
                if (err) return res.status(500).json({ error: err.message });

                const featurePromises = allUsers.map(u => {
                    return new Promise((resolve) => {
                        db.db.get(`SELECT amount FROM budgets WHERE user_id = ? ORDER BY month DESC LIMIT 1`, [u.id], (err, bRow) => {
                            const b = bRow ? bRow.amount : 0;
                            db.db.all(`SELECT amount, category FROM expenses WHERE user_id = ? AND date LIKE ?`, [u.id, `${currentMonth}%`], (err, eRows) => {
                                resolve(getMLFeatures(eRows || [], b));
                            });
                        });
                    });
                });

                Promise.all(featurePromises).then(allFeatures => {
                    // Run K-Means
                    const clustering = kMeans(allFeatures, 3);

                    db.db.all(`SELECT * FROM expenses WHERE user_id = ? AND date LIKE ?`, [userId, `${currentMonth}%`], (err, expenseRows) => {
                        if (err) return res.status(500).json({ error: err.message });

                        const userFeatures = getMLFeatures(expenseRows, budget);
                        const clusterLabel = clustering ? classifyUser(userFeatures, clustering.centroids) : 'Balanced';

                        const analysis = analyzeSpending(expenseRows, budget);
                        const advice = generateAdvice(analysis.breakdown, clusterLabel);
                        const risk = calculateRisk(analysis.totalSpent, budget);
                        const dynamic = getDynamicAdvice(analysis, budget, clusterLabel);

                        // Fetch category budgets and analyze limits
                        db.db.all(`SELECT category, limit_amount FROM category_budgets WHERE user_id = ? AND month = ?`, [userId, currentMonth], (err, categoryRows) => {
                            const categoryLimits = {};
                            if (!err && categoryRows) {
                                categoryRows.forEach(row => {
                                    categoryLimits[row.category] = row.limit_amount;
                                });
                            }

                            // Analyze category limits
                            const limitAnalysis = analyzeCategoryLimits(analysis.breakdown, categoryLimits);

                            res.json({
                                budget,
                                totalSpent: analysis.totalSpent,
                                breakdown: limitAnalysis.breakdown,
                                advice,
                                risk,
                                behavior: clusterLabel,
                                daysLeft: dynamic.daysLeft,
                                dailyAllowedSpend: dynamic.dailyAllowedSpend,
                                dynamicAdvice: dynamic.advice,
                                categoryWarnings: limitAnalysis.categoryWarnings
                            });
                        });
                    });
                });
            });
        });
    });
});

// Reset Budget & Expenses only for current month
router.post('/reset/:userId', (req, res) => {
    const { userId } = req.params;
    const currentMonth = getCurrentMonth();

    db.db.serialize(() => {
        // Set budget to 0 for current month to indicate explicit reset
        db.db.run(`INSERT OR REPLACE INTO budgets (user_id, month, amount) VALUES (?, ?, 0)`, [userId, currentMonth]);
        db.db.run(`DELETE FROM expenses WHERE user_id = ? AND date LIKE ?`, [userId, `${currentMonth}%`], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, message: 'Current month budget and expenses reset successfully.' });
        });
    });
});

// Manual Alert Trigger (Admin only)
router.post('/admin/trigger-alert/:userId', checkAdmin, (req, res) => {
    const { userId } = req.params;
    const currentMonth = getCurrentMonth();

    // Passing 'true' for 'force' so admins can override the "once per month" rule
    checkAndTriggerBudgetAlerts(userId, currentMonth, true)
        .then(() => res.json({ success: true, message: 'Alert check triggered successfully.' }))
        .catch(err => res.status(500).json({ error: err.message }));
});

module.exports = router;
