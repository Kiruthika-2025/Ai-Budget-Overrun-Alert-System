/**
 * Rule-Based Spending Pattern Analysis Algorithm
 * Evaluates current spending against healthy thresholds and provides advice.
 */

const CATEGORY_THRESHOLDS = {
    'Food': 0.20,
    'Transport': 0.10,
    'Shopping': 0.15,
    'Bills': 0.30,
    'Entertainment': 0.10,
    'Others': 0.15
};

const analyzeSpending = (expenses, budget) => {
    const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
    const categoryTotals = {};
    const categoryFrequency = {};

    expenses.forEach(e => {
        categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
        categoryFrequency[e.category] = (categoryFrequency[e.category] || 0) + 1;
    });

    const categories = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Others'];
    const breakdown = categories.map(cat => {
        const amount = categoryTotals[cat] || 0;
        const frequency = categoryFrequency[cat] || 0;
        const percentageValue = budget > 0 ? (amount / budget) * 100 : 0;

        // Priority Score = (PercentageValue * 0.5) + (Frequency * 1)
        const score = (percentageValue * 0.5) + (frequency * 1);

        let priority = 'Well-Managed';
        if (score >= 20) {
            priority = 'High Priority';
        } else if (score >= 10) {
            priority = 'Medium Priority';
        }

        return {
            category: cat,
            amount,
            frequency,
            percentage: percentageValue.toFixed(1),
            score: score.toFixed(1),
            status: priority
        };
    });

    return {
        totalSpent,
        budget,
        breakdown
    };
};

const getMLFeatures = (expenses, budget) => {
    const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
    const categoryTotals = { 'Food': 0, 'Shopping': 0, 'Bills': 0, 'Entertainment': 0, 'Others': 0 };

    expenses.forEach(e => {
        if (categoryTotals.hasOwnProperty(e.category)) {
            categoryTotals[e.category] += e.amount;
        }
    });

    return {
        budget_usage_ratio: budget > 0 ? totalSpent / budget : 0,
        food_ratio: totalSpent > 0 ? (categoryTotals['Food'] / totalSpent) : 0,
        shopping_ratio: totalSpent > 0 ? (categoryTotals['Shopping'] / totalSpent) : 0,
        bills_ratio: totalSpent > 0 ? (categoryTotals['Bills'] / totalSpent) : 0,
        expense_frequency: expenses.length
    };
};

/**
 * Category-Wise Budget Control Algorithm (Rule-Based)
 * Compares spending against user-defined category limits
 * Generates warnings and over-budget alerts
 */
const analyzeCategoryLimits = (breakdown, categoryLimits) => {
    const categoryWarnings = [];

    const enhancedBreakdown = breakdown.map(cat => {
        const limit = categoryLimits[cat.category];

        if (!limit || limit <= 0) {
            // No limit set for this category
            return { ...cat, limitStatus: 'No-Limit', limitUsage: 0, limit: 0 };
        }

        const limitUsage = (cat.amount / limit) * 100;
        let limitStatus = 'Under-Limit';
        let advice = '';

        if (limitUsage >= 100) {
            limitStatus = 'Over-Budget';
            const overage = cat.amount - limit;
            advice = `${cat.category} expenses have exceeded the set limit by ${formatCurrency(overage)}. `;

            // Category-specific advice
            if (cat.category === 'Shopping' || cat.category === 'Entertainment') {
                advice += 'Consider reducing non-essential purchases.';
            } else if (cat.category === 'Food') {
                advice += 'Try home-cooked meals and avoid dining out.';
            } else if (cat.category === 'Transport') {
                advice += 'Consider carpooling or public transport.';
            } else if (cat.category === 'Bills') {
                advice += 'Review subscriptions and utilities for potential savings.';
            } else {
                advice += 'Review and cut back on discretionary spending.';
            }

            categoryWarnings.push(advice);
        } else if (limitUsage >= 50) {
            limitStatus = 'Warning';
            advice = `${cat.category} spending is at ${limitUsage.toFixed(0)}% of your limit. Monitor closely to avoid overspending.`;
            categoryWarnings.push(advice);
        }

        return {
            ...cat,
            limitStatus,
            limitUsage: limitUsage.toFixed(1),
            limit,
            advice
        };
    });

    return {
        breakdown: enhancedBreakdown,
        categoryWarnings
    };
};

// Helper function for currency formatting in advice
const formatCurrency = (amount) => {
    return `₹${Math.round(amount).toLocaleString('en-IN')}`;
};

const getDynamicAdvice = (analysis, budget, cluster = 'Balanced') => {
    const now = new Date();
    const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const currentDay = now.getDate();
    const daysLeft = Math.max(1, lastDayOfMonth - currentDay + 1);

    const remainingBudget = Math.max(0, budget - analysis.totalSpent);
    const dailyAllowedSpend = remainingBudget / daysLeft;

    const advice = [];
    const usageRatio = budget > 0 ? analysis.totalSpent / budget : 0;

    // Actionable Tip Library
    const TIPS = {
        'Food': [
            "Swap 3 restaurant meals for home-cooked ones this week.",
            "Meal prep for the next 3 days to avoid impulsive ordering.",
            "Use a grocery list to avoid 'hidden cost' snacks."
        ],
        'Shopping': [
            "Wait 48 hours before purchasing any non-essential item.",
            "Unsubscribe from promotional emails to reduce temptation.",
            "Check for second-hand alternatives before buying new."
        ],
        'Entertainment': [
            "Plan a 'zero-cost' weekend with local parks or movie nights.",
            "Review unused digital subscriptions and cancel one.",
            "Host a potluck instead of going out for dinner."
        ],
        'Transport': [
            "Consider public transport or cycling twice this week.",
            "Consolidate multiple errands into a single trip.",
            "Check tire pressure to improve fuel efficiency."
        ]
    };

    // 1. Cluster-Based Goal Setting
    if (cluster === 'High-Risk') {
        advice.push(`🎯 GOAL: Reduce daily spending by 15% to move toward the "Balanced" group.`);
    } else if (cluster === 'Balanced') {
        advice.push(`⭐ STATUS: You're a Balanced spender! Maintain an average of ₹${dailyAllowedSpend.toFixed(0)} to stay here.`);
    } else {
        advice.push(`✅ STATUS: Conservative spender. You have a healthy buffer of ₹${remainingBudget.toFixed(0)}.`);
    }

    // 2. Risk-based survival plan
    if (usageRatio >= 0.85) {
        advice.push("🚨 HIGH RISK: Freeze all non-essential spending immediately. Focus only on Bills & Groceries.");
    } else if (daysLeft <= 10 && usageRatio > 0.70) {
        advice.push(`📅 MONTH-END PLAN: Your "Survival Limit" is ₹${dailyAllowedSpend.toFixed(0)} per day for ${daysLeft} days.`);
    }

    // 3. Personalized Category Tips
    const healthyThresholds = {
        'Food': 0.20,
        'Shopping': 0.15,
        'Entertainment': 0.10
    };

    analysis.breakdown && analysis.breakdown.forEach(cat => {
        const threshold = healthyThresholds[cat.category];
        if (threshold && (cat.amount / budget) > threshold) {
            const categoryTips = TIPS[cat.category] || [];
            const randomTip = categoryTips[Math.floor(Math.random() * categoryTips.length)];
            if (randomTip) {
                advice.push(`💡 TIP: ${randomTip} (${cat.category} is currently ${((cat.amount / budget) * 100).toFixed(0)}% of budget)`);
            }
        }
    });

    // 4. Balanced Spending Tip (if everything is fine)
    if (advice.length <= 1 && usageRatio < 0.5) {
        advice.push("💡 Use your surplus to boost your savings or pay down debt early this month.");
    }

    return {
        daysLeft,
        dailyAllowedSpend,
        advice
    };
};

const generateAdvice = (breakdown, cluster = 'Balanced') => {
    const adviceList = [];

    // Base specific advice
    breakdown.forEach(item => {
        if (item.status === 'High Priority') {
            adviceList.push(`${item.category} expenses are high. This group usually saves by finding cheaper alternatives.`);
        } else if (item.status === 'Medium Priority') {
            adviceList.push(`Monitor your ${item.category} spending. It's slightly above your group average.`);
        }
    });

    // Cluster-specific guidance
    if (cluster === 'High-Risk') {
        adviceList.push("Your spending pattern is classified as High-Risk. Consider reducing Shopping by 10-15% to reach a Balanced level.");
    } else if (cluster === 'Conservative') {
        adviceList.push("Excellent work! You are a Conservative Spender. Your habits are a great model for others.");
    } else {
        adviceList.push("You are a Balanced Spender. Keep maintaining this stability in your core categories.");
    }

    if (adviceList.length === 0) {
        adviceList.push("No spending data available yet. Start adding expenses to receive personalized group-based guidance.");
    }

    return adviceList;
};

const calculateRisk = (currentTotal, budget) => {
    if (budget === 0) return 'Low';
    const usage = currentTotal / budget;
    if (usage >= 0.85) return 'High';
    if (usage >= 0.50) return 'Medium';
    return 'Low';
};

const getCurrentMonth = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

module.exports = {
    analyzeSpending,
    generateAdvice,
    calculateRisk,
    getMLFeatures,
    getDynamicAdvice,
    analyzeCategoryLimits,
    getCurrentMonth
};
