import { useState, useEffect } from 'react';

const BudgetForm = ({ user, currentBudget, onUpdate }) => {
    const [amount, setAmount] = useState(currentBudget || '');

    useEffect(() => {
        setAmount(currentBudget || '');
    }, [currentBudget]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:5000/api/budget', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: user.id || user.lastID, amount: parseFloat(amount) || 0 })
            });
            const data = await response.json();
            if (data.success) {
                onUpdate();
            }
        } catch (err) {
            console.error('Failed to update budget', err);
        }
    };

    const handleReset = async () => {
        if (!window.confirm('Are you sure you want to reset your budget and expenses for this month?')) return;

        try {
            const response = await fetch(`http://localhost:5000/api/reset/${user.id || user.lastID}`, {
                method: 'POST'
            });
            const data = await response.json();
            if (data.success) {
                setAmount('');
                onUpdate();
            }
        } catch (err) {
            console.error('Failed to reset budget', err);
        }
    };

    return (
        <div className="glass-card fade-in">
            <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Monthly Budget</h3>
                <button
                    onClick={handleReset}
                    className="btn-premium"
                    style={{ background: 'var(--danger-bg)', color: 'var(--danger)', padding: '0.4rem 0.8rem', fontSize: '0.7rem', borderRadius: '8px' }}
                >
                    Reset System
                </button>
            </div>
            <form onSubmit={handleSubmit} className="flex" style={{ alignItems: 'flex-end', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--primary)', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Capital Limit (₹)</label>
                    <input
                        type="number"
                        className="input-premium"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="e.g. 25,000"
                        style={{ margin: 0 }}
                        required
                    />
                </div>
                <button type="submit" className="btn-primary" style={{ padding: '0.8rem 1.5rem' }}>Update</button>
            </form>
        </div>
    );
};

export default BudgetForm;
