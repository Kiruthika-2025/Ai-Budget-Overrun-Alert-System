# Theory of Operation - ProActive Budget AI 🧠

This document outlines the mathematical and algorithmic foundations of the ProActive Budget AI system. The platform employs a hybrid approach, combining **Machine Learning (Clustering)** with **Deterministic Proactive Models** to provide financial guidance.

---

## 1. Behavioral Clustering (Unsupervised ML)
The system uses **K-Means Clustering** to analyze the "financial DNA" of users. Unlike simple thresholding, clustering identifies relative spending patterns across the entire user base.

### The Feature Vector
For every user $U$, a feature vector $F_u$ is calculated:
$$F_u = [R_{usage}, R_{food}, R_{shopping}, R_{bills}, N_{freq}]$$
Where:
- $R_{usage}$: Total Spent / Total Budget
- $R_{category}$: Category Spend / Total Spend
- $N_{freq}$: Number of transactions in the current period

### Algorithm: K-Means
1. **Initialization**: 3 centroids are initialized (representing Conservative, Balanced, and High-Risk).
2. **Assignment**: Each user is assigned to the nearest centroid using **Euclidean Distance**:
   $$d(p, q) = \sqrt{\sum_{i=1}^n (p_i - q_i)^2}$$
3. **Update**: Centroids are recalculated as the mean of all points assigned to them.
4. **Labeling**: Clusters are dynamically labeled by sorting centroids by their $R_{usage}$ values.

---

## 2. Proactive Forecasting Model
The system shifts focus from "Historical Tracking" to "Future Survival" using time-aware calculations.

### Daily Survival Limit
To prevent end-of-month budget overruns, the system calculates a **Daily Allowed Spend (DAS)**:
$$DAS = \frac{B_{remaining}}{D_{left}}$$
Where:
- $B_{remaining}$: $Budget_{total} - Spent_{current}$
- $D_{left}$: Days remaining until the 1st of the next month.

### Risk Velocity
Risk is not just about the total amount but the **velocity of spending**. A user spending 80% of their budget on Day 5 is flagged with a higher risk score than a user hits 80% on Day 28.

---

## 3. Intelligent Advice Engine (Rule-Based AI)
The advice engine uses a multi-tier logic gate system to prioritize information:
1. **Tier 1 (Critical)**: Risk-based survival plans (triggered at >85% usage).
2. **Tier 2 (ML-Driven)**: Cluster-specific goals (e.g., "Reduce daily spend by 15% to move to the 'Balanced' group").
3. **Tier 3 (Behavioral)**: Category-specific tips based on the highest variance from "Healthy Thresholds" (e.g., Food > 20% of total budget).

---

## 4. Category-Wise Control
Users define hard limits ($L_c$) for specific categories. The system monitors the **Category Usage Ratio**:
$$R_c = \frac{S_c}{L_c}$$
If $R_c \ge 1.0$, a hard alert is triggered with category-specific mitigation strategies (e.g., "Switch to home-cooked meals" for Food overages).
