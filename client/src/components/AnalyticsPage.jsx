import { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { PieChart as PieIcon, LineChart as LineIcon } from 'lucide-react';
import { formatCurrency } from '../utils';
import Navbar from './Navbar';

const COLORS = ['#38bdf8', '#22c55e', '#f59e0b', '#ef4444', '#a855f7', '#ec4899'];

const AnalyticsPage = ({ user, onLogout }) => {
    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchExpenses = async () => {
            setLoading(true);
            try {
                const response = await fetch(`http://localhost:5000/api/expenses/${user.id || user.lastID}?t=${Date.now()}`);
                const data = await response.json();
                setExpenses(data);
            } catch (err) {
                console.error('Error fetching expenses for analytics:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchExpenses();
    }, [user]);

    const categoryData = expenses.reduce((acc, curr) => {
        const existing = acc.find(item => item.name === curr.category);
        if (existing) {
            existing.value += curr.amount;
        } else {
            acc.push({ name: curr.category, value: curr.amount });
        }
        return acc;
    }, []);

    const trendData = expenses.slice().reverse().map(e => ({
        date: new Date(e.date).toLocaleDateString(),
        amount: e.amount
    }));

    return (
        <div className="app-container">
            <div className="fade-in" style={{ paddingBottom: '2rem' }}>
                <Navbar user={user} onLogout={onLogout} />

                <div className="page-header">
                    <div className="user-badge">USER DASHBOARD</div>
                    <h1>Visual Insights</h1>
                    <p>Comprehensive analytics of your spending habits</p>
                </div>

                <div className="grid grid-2">
                    <div className="glass-card fade-in" style={{ minHeight: '400px' }}>
                        <div className="flex" style={{ alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
                            <div style={{ background: 'var(--primary-ultra-light)', padding: '0.6rem', borderRadius: '12px', color: 'var(--primary)' }}>
                                <PieIcon size={20} />
                            </div>
                            <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Spending Distribution</h3>
                        </div>
                        {loading ? (
                            <div className="loading" style={{ marginTop: '5rem' }}>Analyzing records...</div>
                        ) : categoryData.length > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie data={categoryData} cx="50%" cy="50%" innerRadius={70} outerRadius={100} paddingAngle={8} dataKey="value">
                                        {categoryData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{ background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(4px)', border: '1px solid var(--primary-light)', borderRadius: '12px', boxShadow: 'var(--shadow-lg)' }}
                                        itemStyle={{ color: 'var(--text-primary)', fontSize: '0.8rem', fontWeight: '600' }}
                                    />
                                    <Legend iconType="circle" verticalAlign="bottom" height={36} wrapperStyle={{ paddingTop: '2rem', fontSize: '0.75rem', fontWeight: '500' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <p className="text-center text-secondary" style={{ marginTop: '6rem' }}>No spending data found for this month.</p>
                        )}
                    </div>

                    <div className="glass-card fade-in" style={{ minHeight: '400px', animationDelay: '0.1s' }}>
                        <div className="flex" style={{ alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
                            <div style={{ background: 'var(--info-bg)', padding: '0.6rem', borderRadius: '12px', color: 'var(--info)' }}>
                                <LineIcon size={20} />
                            </div>
                            <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Daily Spending Trend</h3>
                        </div>
                        {loading ? (
                            <div className="loading" style={{ marginTop: '5rem' }}>Generating insights...</div>
                        ) : trendData.length > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <LineChart data={trendData}>
                                    <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={10} tickLine={false} axisLine={false} dy={10} />
                                    <YAxis stroke="var(--text-muted)" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value}`} dx={-10} />
                                    <Tooltip
                                        contentStyle={{ background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(4px)', border: '1px solid var(--info)', borderRadius: '12px', boxShadow: 'var(--shadow-lg)' }}
                                        formatter={(value) => [formatCurrency(value), 'Amount']}
                                    />
                                    <Line type="monotone" dataKey="amount" stroke="var(--info)" strokeWidth={4} dot={{ fill: 'var(--info)', strokeWidth: 2, r: 4, stroke: '#fff' }} activeDot={{ r: 6, strokeWidth: 0 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        ) : (
                            <p className="text-center text-secondary" style={{ marginTop: '6rem' }}>Start tracking expenses to see your trends.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AnalyticsPage;
