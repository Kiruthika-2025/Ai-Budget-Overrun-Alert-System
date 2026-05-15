import { useState } from 'react';
import { PlusCircle } from 'lucide-react';

const ExpenseForm = ({ user, onUpdate }) => {
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState('Food');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:5000/api/expenses', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: user.id || user.lastID,
                    amount: parseFloat(amount),
                    category,
                    date
                })
            });

            if (response.ok) {
                setAmount('');
                onUpdate();
            }
        } catch (err) {
            console.error('Failed to add expense', err);
        }
    };

    return (
        <div className="glass-card fade-in" style={{ animationDelay: '0.1s' }}>
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem' }}>Log Transaction</h3>
            <form onSubmit={handleSubmit} className="grid grid-2" style={{ gap: '1.25rem' }}>
                <div className="col-span-2">
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--primary)', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Transaction Amount (₹)</label>
                    <input
                        type="number"
                        className="input-premium"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="0.00"
                        style={{ margin: 0 }}
                        required
                    />
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--primary)', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Category</label>
                    <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="input-premium"
                        style={{ margin: 0 }}
                    >
                        <option value="Food">Food</option>
                        <option value="Transport">Transport</option>
                        <option value="Shopping">Shopping</option>
                        <option value="Bills">Bills</option>
                        <option value="Entertainment">Entertainment</option>
                        <option value="Others">Others</option>
                    </select>
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--primary)', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Deployment Date</label>
                    <input
                        type="date"
                        className="input-premium"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        style={{ margin: 0 }}
                        required
                    />
                </div>

                <button type="submit" className="btn-primary col-span-2" style={{ marginTop: '0.5rem', padding: '1rem' }}>
                    <PlusCircle size={20} /> Authorize Transaction
                </button>
            </form>
        </div>
    );
};

export default ExpenseForm;
