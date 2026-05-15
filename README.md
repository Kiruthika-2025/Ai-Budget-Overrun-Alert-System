# ProActive Budget AI 🚀
### *Real-Time Budget Overrun Detection & AI-Based Predictive System*

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-v18+-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18.0-blue.svg)](https://reactjs.org/)

**ProActive Budget AI** is a state-of-the-art financial management platform designed to shift users from reactive tracking to proactive spending. By combining **Euclidean behavioral analytics** with **real-time proactive models**, the system doesn't just record where your money went—it predicts your financial survival and warns you before you overspend.

> [!TIP]
> **Developer & Architect Resources**: 
> - 🧩 [System Architecture](file:///a:/budget%20project%20dummy/ARCHITECTURE.md): Component breakdown and diagrams.
> - 🔄 [Architecture Flow "Code"](file:///a:/budget%20project%20dummy/ARCHITECTURE_FLOW.md): Sequence diagrams and step-by-step logic.
> - 📉 [System Flow Chart](file:///a:/budget%20project%20dummy/ARCHITECTURE_VISUAL.md): High-level operational logic for research.
> - 🧪 [Research Overview](file:///a:/budget%20project%20dummy/RESEARCH_OVERVIEW.md): Academic positioning and methodology.
> - 🧠 [Theory of Operation](file:///a:/budget%20project%20dummy/THEORY.md): Mathematical deep-dive (K-Means & DAS).

---

## ✨ Core Pillars

### 🧠 AI-Powered Intelligence
- **Linear Regression Prediction**: Analyzes daily spending velocity to forecast end-of-month totals with high precision.
- **Dynamic Risk Classification**: Categorizes user financial health into *Conservative*, *Balanced*, or *High-Risk* based on budget proximity.
- **Smart Advice Engine**: Generates context-aware, actionable advice (e.g., "Survival Mode" vs. "Target Tracking") to help users stay within limits.

### 📊 Professional Analytics
- **Visual Insights**: Interactive distribution charts and daily trend lines powered by Recharts.
- **Granular Category Tracking**: Monitor spending across custom categories with real-time variance analysis.
- **Behavioral Clustering**: (Admin) View system-wide spending trends and identify behavioral clusters for better financial oversight.

### 🛡️ Admin & Control
- **Dual-Dashboard Architecture**: Separate, high-performance interfaces for standard Users and System Administrators.
- **Real-Time Risk Monitoring**: Admins can monitor system-wide risk levels and manage user accounts securely.
- **Secure Persistence**: Robust data handling with SQLite for lightweight yet reliable data management.

---

## 🛠️ Technical Stack

- **Frontend**: React 18, Vite (HMR), Recharts (Visualizations), Lucide-React (Iconography), Vanilla CSS (Custom Design System).
- **Backend**: Node.js, Express, SQLite3.
- **AI/Math**: `simple-statistics` for Linear Regression and trend analysis.
- **Security**: JWT-based authentication for both User and Admin tiers.

---

## 🚦 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (Recommended: v18 or later)

### Installation & Setup

1. **Clone the repository**
   ```bash
   git clone [your-repo-url]
   cd budget-project-dummy
   ```

2. **Backend Configuration**
   ```bash
   cd server
   npm install
   npm run dev
   ```
   *The server runs on `http://localhost:5000`*

3. **Frontend Configuration**
   ```bash
   cd ../client
   npm install
   npm run dev
   ```
   *The dashboard launches on `http://localhost:5173`*

---

## 🎨 UI/UX Philosophy
The application features a **Glassmorphic Design System** with a focus on:
- **Clarity**: High-contrast typography and intuitive spacing.
- **Responsiveness**: Seamlessly transitions from desktop to tablet views.
- **Micro-interactions**: Subtle animations and transitions that provide immediate user feedback.

---

## 📄 License
Distributed under the MIT License. See `LICENSE` for more information.
