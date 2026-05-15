import { useState, useEffect } from 'react';
import { Target } from 'lucide-react';
import { formatCurrency } from '../utils';

const CATEGORIES = ['Food', 'Shopping', 'Entertainment', 'Transport', 'Bills', 'Others'];

const CategoryBudgetForm = ({ user, onUpdate }) => {
    const [limits, setLimits] = useState({
        Food: '',
        Shopping: '',
        Entertainment: '',
        Transport: '',
        Bills: '',
        Others: ''
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchCategoryLimits();
    }, [user]);

    const fetchCategoryLimits = async () => {
        try {
            const response = await fetch(`http://localhost:5000/api/category-budgets/${user.id || user.lastID}?t=${Date.now()}`);
            const data = await response.json();

            // Update state with fetched limits
            const newLimits = { ...limits };
            Object.keys(data).forEach(category => {
                if (newLimits.hasOwnProperty(category)) {
                    newLimits[category] = data[category] || '';
                }
            });
            setLimits(newLimits);
        } catch (err) {
            console.error('Error fetching category limits:', err);
        }
    };

    const handleChange = (category, value) => {
        setLimits(prev => ({
            ...prev,
            [category]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        try {
            // Convert empty strings to 0 and parse numbers
            const limitsToSend = {};
            Object.keys(limits).forEach(category => {
                const value = parseFloat(limits[category]) || 0;
                limitsToSend[category] = value;
            });

            const response = await fetch('http://localhost:5000/api/category-budgets', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: user.id || user.lastID,
                    limits: limitsToSend
                })
            });

            const data = await response.json();

            if (data.success) {
                setMessage('Category budgets updated successfully!');
                setTimeout(() => setMessage(''), 3000);
                if (onUpdate) onUpdate();
            } else {
                setMessage('Failed to update category budgets');
            }
        } catch (err) {
            console.error('Error updating category budgets:', err);
            setMessage('Error updating category budgets');
        } finally {
            setLoading(false);
        }
    };

    const handleReset = async () => {
        if (!window.confirm('Are you sure you want to reset all category budget limits? This will remove all limits.')) {
            return;
        }

        setLoading(true);
        setMessage('');

        try {
            // Send all zeros to remove all limits
            const limitsToSend = {};
            CATEGORIES.forEach(category => {
                limitsToSend[category] = 0;
            });

            const response = await fetch('http://localhost:5000/api/category-budgets', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: user.id || user.lastID,
                    limits: limitsToSend
                })
            });

            const data = await response.json();

            if (data.success) {
                // Clear all input fields
                setLimits({
                    Food: '',
                    Shopping: '',
                    Entertainment: '',
                    Transport: '',
                    Bills: '',
                    Others: ''
                });
                setMessage('All category limits have been reset!');
                setTimeout(() => setMessage(''), 3000);
                if (onUpdate) onUpdate();
            } else {
                setMessage('Failed to reset category budgets');
            }
        } catch (err) {
            console.error('Error resetting category budgets:', err);
            setMessage('Error resetting category budgets');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="glass-card fade-in" style={{ animationDelay: '0.2s' }}>
            <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
                <div className="flex" style={{ alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ background: 'var(--primary-ultra-light)', padding: '0.5rem', borderRadius: '10px', color: 'var(--primary)' }}>
                        <Target size={20} />
                    </div>
                    <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Category Budget Limits</h3>
                </div>
                <button
                    onClick={handleReset}
                    disabled={loading}
                    className="btn-premium"
                    style={{
                        background: 'var(--danger-bg)',
                        color: 'var(--danger)',
                        padding: '0.4rem 0.8rem',
                        fontSize: '0.7rem',
                        borderRadius: '8px',
                        opacity: loading ? 0.6 : 1
                    }}
                >
                    Reset All
                </button>
            </div>

            <p className="text-secondary" style={{ fontSize: '0.85rem', marginBottom: '2rem', fontWeight: '500' }}>
                Define tactical spending limits for core financial sectors to optimize intelligence-driven allocation.
            </p>

            <form onSubmit={handleSubmit}>
                <div className="grid grid-2" style={{ gap: '1.25rem', marginBottom: '2rem' }}>
                    {CATEGORIES.map(category => (
                        <div key={category}>
                            <label style={{
                                display: 'block',
                                fontSize: '0.75rem',
                                fontWeight: '700',
                                marginBottom: '0.5rem',
                                color: 'var(--text-secondary)',
                                textTransform: 'uppercase',
                                letterSpacing: '0.5px'
                            }}>
                                {category}
                                {category === 'Bills' && <span style={{ color: 'var(--warning)', marginLeft: '0.25rem' }}>*</span>}
                            </label>
                            <input
                                type="number"
                                min="0"
                                step="100"
                                value={limits[category]}
                                onChange={(e) => handleChange(category, e.target.value)}
                                placeholder="No limit"
                                className="input-premium"
                                style={{ margin: 0 }}
                            />
                        </div>
                    ))}
                </div>

                {message && (
                    <div className="fade-in" style={{
                        padding: '1rem',
                        borderRadius: '12px',
                        marginBottom: '1.5rem',
                        backgroundColor: message.includes('success') ? 'var(--success-bg)' : 'var(--danger-bg)',
                        color: message.includes('success') ? 'var(--success)' : 'var(--danger)',
                        border: `1px solid ${message.includes('success') ? 'var(--success)' : 'var(--danger)'}`,
                        fontSize: '0.85rem',
                        fontWeight: '600',
                        textAlign: 'center'
                    }}>
                        {message}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary"
                    style={{
                        width: '100%',
                        padding: '1.25rem',
                        opacity: loading ? 0.6 : 1,
                        cursor: loading ? 'not-allowed' : 'pointer'
                    }}
                >
                    {loading ? 'Synchronizing...' : 'Save Category Configuration'}
                </button>

                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '1rem', textAlign: 'center', fontWeight: '600' }}>
                    <span style={{ color: 'var(--warning)' }}>*</span> Infrastructure (Bills) requires prioritized allocation
                </p>
            </form>
        </div>
    );
};

export default CategoryBudgetForm;
