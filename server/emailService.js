const nodemailer = require('nodemailer');

// Use environment variables for credentials
// Using a transporter with a dummy configuration as a placeholder
// Users should set these in their .env file
const createTransporter = () => {
    return nodemailer.createTransport({
        service: process.env.EMAIL_SERVICE || 'gmail',
        auth: {
            user: process.env.EMAIL_USER || 'your-email@gmail.com',
            pass: process.env.EMAIL_PASS || 'your-app-password'
        }
    });
};

/**
 * Sends a structured budget alert email.
 * @param {string} email - Recipient email
 * @param {string} fullName - User's name
 * @param {object} budgetInfo - Object containing usage percentage, total spent, remaining, etc.
 * @param {string} riskLevel - 'Medium' or 'High'
 */
const sendBudgetAlert = async (email, fullName, budgetInfo, riskLevel) => {
    const transporter = createTransporter();

    let subject = '';
    let htmlContent = '';

    if (riskLevel === 'Medium') {
        subject = 'Budget Alert: Medium Risk Warning';
        htmlContent = `
            <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <h2 style="color: #f39c12;">Budget Alert: Medium Risk Warning</h2>
                <p>Hello ${fullName},</p>
                <p>We've noticed that your current budget usage has reached <strong>${budgetInfo.usagePercentage}%</strong>.</p>
                <div style="background: #fdf2e9; padding: 15px; border-radius: 8px; border-left: 5px solid #f39c12;">
                    <p><strong>Summary:</strong></p>
                    <ul>
                        <li>Total Spent: ₹${budgetInfo.totalSpent}</li>
                        <li>Remaining Budget: ₹${budgetInfo.remainingBudget}</li>
                        <li>Remaining Days this Month: ${budgetInfo.daysLeft}</li>
                        <li>Suggested Daily Spending Limit: ₹${budgetInfo.dailyLimit}</li>
                    </ul>
                </div>
                <p><strong>Advice:</strong> Consider reducing discretionary spending like Shopping and Entertainment to stay within your limits.</p>
                <p>Stay financialy healthy!</p>
                <p>Best Regards,<br>Budget Tracking Team</p>
            </div>
        `;
    } else if (riskLevel === 'High') {
        subject = 'Urgent Budget Alert: High Risk of Overrun';
        htmlContent = `
            <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <h2 style="color: #e74c3c;">Urgent Budget Alert: High Risk of Overrun</h2>
                <p>Hello ${fullName},</p>
                <p>Your current budget usage is extremely high at <strong style="color: #e74c3c; font-size: 1.2em;">${budgetInfo.usagePercentage}%</strong>.</p>
                <div style="background: #fdeaea; padding: 15px; border-radius: 8px; border-left: 5px solid #e74c3c;">
                    <p><strong>Current Status:</strong></p>
                    <ul>
                        <li>Total Spent: ₹${budgetInfo.totalSpent}</li>
                        <li>Remaining Balance: ₹${budgetInfo.remainingBudget}</li>
                        <li>Strict Recommended Daily Limit: ₹${budgetInfo.dailyLimit}</li>
                    </ul>
                </div>
                <div style="margin-top: 20px;">
                    <p><strong>"Survival Plan" Advice:</strong></p>
                    <ul>
                        <li>Pause all non-essential expenses immediately.</li>
                        <li>Prioritize bills and essential groceries.</li>
                        <li>Reduce discretionary spending to zero for the rest of the month.</li>
                    </ul>
                </div>
                <p style="font-weight: bold;">Take action now to avoid overrunning your budget!</p>
                <p>Best Regards,<br>Budget Tracking Team</p>
            </div>
        `;
    }

    if (!email || email === 'N/A') {
        console.log(`[SKIPPED] No valid email for user. Skipping ${riskLevel} Risk alert.`);
        return false;
    }

    try {
        const emailUser = (process.env.EMAIL_USER || '').trim();
        const emailPass = (process.env.EMAIL_PASS || '').trim();

        // Only go into mock mode if the password is missing or is the default placeholder text
        const isPlaceHolder = !emailPass || emailPass === 'your-app-password' || !emailUser || emailUser === 'your-email@gmail.com';

        if (isPlaceHolder) {
            console.log('--- MOCK EMAIL ALERT (Real credentials not set in .env) ---');
            console.log(`To: ${email}`);
            console.log(`Subject: ${subject}`);
            console.log('Content Details:');
            console.log(` - Usage: ${budgetInfo.usagePercentage}%`);
            console.log(` - Spent: ${budgetInfo.totalSpent}`);
            console.log(` - Limit Advice: ${budgetInfo.dailyLimit}/day`);
            console.log('------------------------------------------------------');
            return true;
        }

        const info = await transporter.sendMail({
            from: `"Budget App" <${emailUser}>`,
            to: email,
            subject: subject,
            html: htmlContent
        });
        console.log(`[SUCCESS] Email sent to ${email}: ${info.messageId} (${riskLevel} Risk)`);
        return true;
    } catch (error) {
        console.error(`[ERROR] Failed to send email to ${email}:`, error.message);
        return false;
    }
};

module.exports = {
    sendBudgetAlert
};
