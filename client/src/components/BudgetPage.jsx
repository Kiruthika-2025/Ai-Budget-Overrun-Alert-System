import { useState, useEffect } from 'react';
import BudgetForm from './BudgetForm';
import { formatCurrency } from '../utils';
import { AlertTriangle } from 'lucide-react';
import Navbar from './Navbar';
import CategoryBudgetForm from './CategoryBudgetForm';

const BudgetPage = ({ user, onLogout }) => {
    const [budget, setBudget] = useState(0);
    const [spent, setSpent] = useState(0);
    const [risk, setRisk] = useState('Low');
    const [daysLeft, setDaysLeft] = useState(0);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        setLoading(true);
        const timestamp = Date.now();
        try {
            const budgetRes = await fetch(`http://localhost:5000/api/budget/${user.id || user.lastID}?t=${timestamp}`);
            const budgetData = await budgetRes.json();
            setBudget(budgetData.amount || 0);

            const expenseRes = await fetch(`http://localhost:5000/api/expenses/${user.id || user.lastID}?t=${timestamp}`);
            const expenseData = await expenseRes.json();
            const total = expenseData.reduce((sum, e) => sum + e.amount, 0);
            setSpent(total);

            const predRes = await fetch(`http://localhost:5000/api/prediction/${user.id || user.lastID}?t=${timestamp}`);
            const predData = await predRes.json();
            setRisk(predData.risk || 'Low');
            setDaysLeft(predData.daysLeft || 0);
        } catch (err) {
            console.error('Error fetching budget data:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [user]);

    const progress = budget > 0 ? (spent / budget) * 100 : 0;

    let riskColor = '#22c55e';
    if (risk === 'Medium') riskColor = '#f59e0b';
    if (risk === 'High') riskColor = '#ef4444';

    return (
        <div className="app-container">
            <div className="fade-in" style={{ paddingBottom: '1rem' }}>
                <Navbar user={user} onLogout={onLogout} />

                <div className="page-header">
                    <div className="user-badge">USER DASHBOARD</div>
                    <h1>Budget Management</h1>
                    <p>Plan and track your monthly spending limits</p>
                </div>

                <div className="grid grid-2">
                    <div className="fade-in">
                        <BudgetForm user={user} currentBudget={budget} onUpdate={fetchData} />
                    </div>

                    <div className="glass-card fade-in" style={{ animationDelay: '0.1s' }}>
                        <div className="flex-between" style={{ marginBottom: '1.25rem' }}>
                            <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Budget Status</h3>
                            {daysLeft > 0 && (
                                <div className="user-badge" style={{ margin: 0, padding: '0.2rem 0.6rem', fontSize: '0.65rem' }}>
                                    {daysLeft} days left
                                </div>
                            )}
                        </div>

                        <div className="flex-between" style={{ marginBottom: '1rem' }}>
                            <div>
                                <span className="text-secondary" style={{ fontSize: 'var(--text-xs)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                    Current Spending
                                </span>
                                <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                                    {formatCurrency(spent)}
                                    <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: '500' }}> / {formatCurrency(budget)}</span>
                                </div>
                            </div>
                            <div className={`badge badge-risk-${risk.toLowerCase()}`} style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                <AlertTriangle size={14} />
                                {risk} Risk
                            </div>
                        </div>

                        <div className="progress-container" style={{ height: '10px', marginTop: '1.5rem' }}>
                            <div
                                className="progress-bar"
                                style={{
                                    width: `${Math.min(progress, 100)}%`,
                                    background: progress > 100 ? 'var(--danger)' : progress > 85 ? 'var(--warning)' : 'var(--primary)'
                                }}
                            />
                        </div>

                        <div className="flex-between" style={{ marginTop: '0.75rem' }}>
                            <span style={{ fontSize: 'var(--text-sm)', fontWeight: '700', color: progress > 85 ? 'var(--warning)' : 'var(--primary)' }}>
                                {progress.toFixed(1)}% <span style={{ fontWeight: '500', color: 'var(--text-secondary)' }}>utilized</span>
                            </span>
                            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                                {formatCurrency(Math.max(0, budget - spent))} remaining
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <CategoryBudgetForm user={user} onUpdate={fetchData} />
        </div>
    );
};

export default BudgetPage;
