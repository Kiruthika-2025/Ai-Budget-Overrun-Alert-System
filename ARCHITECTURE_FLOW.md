# Architecture Flow "Code" - ProActive Budget AI 🔄

This document provides a low-level "Flow as Code" representation of the system's two most critical operations using **Mermaid Sequence Diagrams**.

---

## 1. Expense Submission & Proactive Alert Flow
This flow demonstrates how a single transaction triggers the predictive engine and potential email intervention.

```mermaid
sequenceDiagram
    participant U as User (Frontend)
    participant R as Express Router (routes.js)
    participant DB as SQLite (database.js)
    participant PE as Proactive Engine (prediction.js)
    participant ES as Email Service (emailService.js)

    U->>R: POST /api/expenses {amount, category}
    R->>DB: INSERT INTO expenses...
    DB-->>R: success (id)
    
    rect rgb(240, 248, 255)
        Note over R,PE: Proactive Alert Check (Async)
        R->>PE: checkAndTriggerBudgetAlerts(userId, month)
        PE->>DB: SELECT SUM(amount) FROM expenses...
        DB-->>PE: totalSpent
        PE->>PE: calculateRisk(totalSpent, budget)
        PE->>PE: getDynamicAdvice (Calculates DAS)
    end

    alt Risk >= 50% (Medium/High)
        PE->>ES: sendBudgetAlert(userEmail, advice)
        ES-->>PE: Success response
    end

    R-->>U: 200 OK (New Expense Data)
```

### Key Functions Involved:
- `client/src/components/ExpensePage.jsx`: `handleSubmit` calls internal fetch.
- `server/routes.js`: `router.post('/expenses')` orchestrates the flow.
- `server/prediction.js`: `getDynamicAdvice()` calculates the **Daily Allowed Spend (DAS)**.
- `server/routes.js`: `checkAndTriggerBudgetAlerts()` executes the threshold logic.

---

## 2. Admin Behavioral Intelligence Flow
This flow demonstrates how unsupervised learning is applied to the global dataset to generate behavioral clusters.

```mermaid
sequenceDiagram
    participant A as Admin (Frontend)
    participant R as Express Router (routes.js)
    participant DB as SQLite (database.js)
    participant PE as Proactive Engine (prediction.js)
    participant ML as K-Means Engine (ml.js)

    A->>R: GET /api/admin/stats
    R->>DB: SELECT id FROM users WHERE role != 'admin'
    DB-->>R: userList
    
    loop for each User in userList
        R->>PE: getMLFeatures(userExpenses, budget)
        PE-->>R: behaviorVector [Ratio, Frequency, etc.]
    end

    R->>ML: kMeans(allBehaviorVectors, k=3)
    ML->>ML: Euclidean Distance Iterations...
    ML-->>R: centroids (Conservative, Balanced, High-Risk)

    R->>ML: classifyUser(individualVector, centroids)
    ML-->>R: clusterLabel

    R-->>A: 200 OK {totalUsers, distribution, metrics}
```

### Key Functions Involved:
- `client/src/components/AdminSystemOverview.jsx`: `useEffect` triggers the metrics fetch.
- `server/routes.js`: `router.get('/admin/stats')` handles the data aggregation.
- `server/prediction.js`: `getMLFeatures()` boils raw data into behavioral vectors.
- `server/ml.js`: `kMeans()` and `classifyUser()` implement the clustering algorithm.

---

## 3. Data Integrity & Persistence
The system uses a **Serialized Execution** model in SQLite to ensure that budget updates and expense additions do not collide during race conditions:

```javascript
// server/routes.js - Ensuring Serialized Persistence
db.db.serialize(() => {
    // Cascading operations are performed in order
    db.db.run(`DELETE FROM expenses WHERE user_id = ?`, [userId]);
    db.db.run(`DELETE FROM budgets WHERE user_id = ?`, [userId]);
    // etc...
});
```
