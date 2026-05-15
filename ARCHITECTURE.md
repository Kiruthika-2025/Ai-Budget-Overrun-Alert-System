# System Architecture - ProActive Budget AI 🏗️

This document describes the high-level architecture and data flow of the ProActive Budget AI system.

---

## 1. High-Level Diagram

```mermaid
graph TD
    subgraph "Frontend Layer (React/Vite)"
        UI["User Interface (Components)"]
        Viz["Data Visualization (Recharts)"]
        State["State Management"]
    end

    subgraph "API Layer (Express.js)"
        Auth["Auth Service (JWT)"]
        ExpenseRT["Expense Routes"]
        AdminRT["Admin Insights Routes"]
    end

    subgraph "Business Logic Layer"
        PE["Proactive Engine (prediction.js)"]
        ML["Clustering Engine (ml.js)"]
        Email["Email Service (Nodemailer)"]
    end

    subgraph "Data Layer (SQLite)"
        DB[("budget.db")]
    end

    %% Flow
    UI <--> Auth
    UI <--> ExpenseRT
    UI <--> AdminRT

    ExpenseRT <--> DB
    ExpenseRT --> PE
    PE --> Email

    AdminRT <--> DB
    AdminRT --> ML
    ML --> AdminRT
```

---

## 2. Component Breakdown

### A. Frontend Layer (Modern UI)
- **Vite/React**: Modern, fast build tooling and reactive component architecture.
- **Recharts**: Provides a layer for visualizing the complex financial trends and categorical distributions.
- **Vanilla CSS Design System**: A custom-built design system using CSS variables for a premium, glassmorphic look.

### B. API Layer (Communication)
- **RESTful API**: Stateless communication between the client and server.
- **JWT Auth**: Secure access control for User and Admin domains.

### C. Business Logic Layer (The Intelligence)
- **Proactive Engine (`prediction.js`)**:
    - Calculates the **Daily Allowed Spend (DAS)**.
    - Monitors **Risk Velocity** (how fast budget is being consumed).
    - Triggers rule-based alerts.
- **Clustering Engine (`ml.js`)**:
    - Implements **Unsupervised K-Means Clustering**.
    - Extracts behavioral features from raw transaction data.
    - Classifies users relative to the current population metrics.
- **Email Service (`emailService.js`)**:
    - Asynchronous mailing system for threshold-based alerts (Medium/High Risk).

### D. Data Layer (Persistence)
- **SQLite3**: A lightweight, file-based SQL database ideal for local development and rapid prototyping while maintaining transactional integrity.

---

## 3. Core Data Flows

### Transaction Execution Flow
1. User submits an expense via the Dashboard.
2. API validates and persists the transaction to `budget.db`.
3. **Proactive Engine** immediately recalculates budget proximity and DAS.
4. If risk thresholds (50% or 85%) are breached, the **Email Service** is queued.
5. Frontend state updates to reflect the new visual trend.

### Admin Intelligence Flow
1. Administrator accesses the System Overview.
2. API triggers the **Clustering Engine**.
3. Engine fetches feature vectors (Usage, Frequency, Ratios) for all system users.
4. K-Means runs globally to redefine the boundaries of "Conservative", "Balanced", and "High-Risk".
5. Results are aggregated and returned to the Admin Visualizer.
