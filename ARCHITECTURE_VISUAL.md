# System Flow Chart - ProActive Budget AI 📉

This vertical flowchart describes the high-level operational logic of the ProActive Budget AI system, styled for research paper inclusion.

---

## 1. High-Level Operational Flow

```mermaid
graph TD
    A([Start]) --> B[Monitor Daily Transaction Signals]
    B --> C[Recalculate Budget Proximity & Velocity]
    C --> D[Execute K-Means Clustering for Behavioral Analysis]
    D --> E[Generate Predictive Spending Forecast]
    E --> F[Apply Deterministic Risk Rules & Thresholds]
    F --> G[Trigger Real-Time Multi-Tier Alerts]
    G --> H[Synthesize Actionable Smart Advice]
    H --> I[Update Interactive Visual Dashboard]
    I --> J([End])

    %% Styling to match the requested high-impact look
    style A fill:#38bdf8,stroke:#0284c7,color:white,font-weight:bold
    style J fill:#38bdf8,stroke:#0284c7,color:white,font-weight:bold
    style B fill:#f0f9ff,stroke:#38bdf8
    style C fill:#f0f9ff,stroke:#38bdf8
    style D fill:#f0f9ff,stroke:#38bdf8
    style E fill:#f0f9ff,stroke:#38bdf8
    style F fill:#f0f9ff,stroke:#38bdf8
    style G fill:#f0f9ff,stroke:#38bdf8
    style H fill:#f0f9ff,stroke:#38bdf8
    style I fill:#f0f9ff,stroke:#38bdf8
```

---

## 2. Formal Description for Research Paper

### SECTION IV. FLOW CHART
The operational architecture of **ProActive Budget AI** follows a sequential data-processing pipeline designed to minimize late-month financial deficits. The process begins with the continuous monitoring of **transaction signals** (input vectors). 

Upon data ingestion, the system recalculates the **Budget Velocity**—a measure of spending intensity relative to the remaining time in the billing cycle. Unlike traditional systems, our pipeline incorporates an **Unsupervised K-Means Clustering** stage, which labels the user's behavior based on global system centroids. 

Finally, the **Deterministic Risk Rules** evaluate whether the spending velocity exceeds critical thresholds (50% or 85%). If a violation is detected, a **Multi-Tier Alert** is dispatched, accompanied by context-aware advice synthesized from the behavioral clusters, before updating the user's **Visual Dashboard**.
