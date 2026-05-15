import { useState, useEffect, useRef } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { AlertTriangle, TrendingUp, Activity } from 'lucide-react';
import ExpenseForm from './ExpenseForm';
import { formatCurrency } from '../utils';
import Navbar from './Navbar';

const COLORS = ['#38bdf8', '#22c55e', '#f59e0b', '#ef4444', '#a855f7', '#ec4899'];

const ExpensePage = ({ user, onLogout }) => {
    const [expenses, setExpenses] = useState([]);
    const [prediction, setPrediction] = useState(null);
    const [alerts, setAlerts] = useState([]);
    const prevStatusRef = useRef({});
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        setLoading(true);
        const timestamp = Date.now();
        try {
            const expenseRes = await fetch(`http://localhost:5000/api/expenses/${user.id || user.lastID}?t=${timestamp}`);
            const expenseData = await expenseRes.json();
            setExpenses(expenseData);

            const predRes = await fetch(`http://localhost:5000/api/prediction/${user.id || user.lastID}?t=${timestamp}`);
            const predData = await predRes.json();
            setPrediction(predData);

            if (predData.breakdown) {
                const newAlerts = [];
                predData.breakdown.forEach(cat => {
                    const prevStatus = prevStatusRef.current[cat.category];
                    if (prevStatus === 'Well-Managed' && cat.status === 'Medium Priority') {
                        newAlerts.push(`Alert: ${cat.category} has moved to Medium Priority!`);
                    }
                    prevStatusRef.current[cat.category] = cat.status;
                });
                if (newAlerts.length > 0) {
                    setAlerts(prev => [...prev, ...newAlerts]);
                    setTimeout(() => {
                        setAlerts(prev => prev.filter(a => !newAlerts.includes(a)));
                    }, 10000);
                }
            }
        } catch (err) {
            console.error('Error fetching analysis data:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [user]);

    return (
        <div className="app-container">
            <div className="fade-in" style={{ paddingBottom: '1rem' }}>
                <Navbar user={user} onLogout={onLogout} />

                <div className="page-header" style={{ marginBottom: '1.5rem' }}>
                    <div className="user-badge" style={{ marginBottom: '0.5rem' }}>USER DASHBOARD</div>
                    <h1 style={{ fontSize: '1.8rem' }}>Spending Analysis</h1>
                    <p style={{ fontSize: '0.9rem' }}>Track expenses and get AI-powered financial advice</p>
                </div>

                <div className="grid grid-2 mb-4">
                    <div className="fade-in">
                        <ExpenseForm user={user} onUpdate={fetchData} />
                    </div>

                    <div className="glass-card fade-in" style={{ padding: '1.5rem', animationDelay: '0.1s' }}>
                        <div className="flex-between" style={{ marginBottom: '1.25rem' }}>
                            <div className="flex" style={{ alignItems: 'center', gap: '0.75rem' }}>
                                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700' }}>Spending Analysis & Advice</h3>
                                {prediction && prediction.daysLeft > 0 && (
                                    <div className="user-badge" style={{ margin: 0, padding: '0.2rem 0.6rem', fontSize: '0.65rem' }}>
                                        {prediction.daysLeft} days left
                                    </div>
                                )}
                            </div>
                            {prediction && prediction.behavior && (
                                <div className={`badge badge-risk-${prediction.behavior === 'High-Risk' ? 'high' : prediction.behavior === 'Conservative' ? 'low' : 'medium'}`}>
                                    {prediction.behavior}
                                </div>
                            )}
                        </div>

                        {alerts.length > 0 && (
                            <div style={{ marginBottom: '0.75rem' }}>
                                {alerts.map((msg, i) => (
                                    <div key={i} style={{
                                        background: '#fff7ed',
                                        color: '#c2410c',
                                        padding: '0.5rem 0.75rem',
                                        borderRadius: '8px',
                                        border: '1px solid #fdba74',
                                        marginBottom: '0.5rem',
                                        fontSize: '0.8rem',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.5rem'
                                    }}>
                                        <AlertTriangle size={14} />
                                        <span>{msg}</span>
                                        <button
                                            onClick={() => setAlerts(prev => prev.filter((_, idx) => idx !== i))}
                                            style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: '#c2410c', padding: '2px' }}
                                        >✕</button>
                                    </div>
                                ))}
                            </div>
                        )}

                        {prediction && prediction.breakdown && prediction.breakdown.length > 0 ? (
                            <div className="grid" style={{ gap: '1rem' }}>
                                <div>
                                    <div className="text-secondary" style={{ fontSize: '0.75rem', marginBottom: '0.5rem', fontWeight: 'bold' }}>Monthly Spend Analysis</div>
                                    <div className="grid grid-2" style={{ gap: '0.5rem' }}>
                                        {prediction.breakdown.map((item) => {
                                            // Determine color based on limit status
                                            let limitColor = '#22c55e'; // Green - Under limit
                                            let bgColor = '#f8fafc';
                                            let borderColor = '#e2e8f0';

                                            if (item.limitStatus === 'Over-Budget') {
                                                limitColor = '#ef4444'; // Red
                                                bgColor = '#fef2f2';
                                                borderColor = '#fecaca';
                                            } else if (item.limitStatus === 'Warning') {
                                                limitColor = '#f59e0b'; // Orange
                                                bgColor = '#fffbeb';
                                                borderColor = '#fde68a';
                                            }

                                            return (
                                                <div key={item.category} style={{
                                                    padding: '0.75rem',
                                                    background: bgColor,
                                                    borderRadius: '10px',
                                                    border: `1px solid ${borderColor}`
                                                }}>
                                                    <div className="flex" style={{ justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                                                        <span style={{ fontWeight: '600', fontSize: '0.8rem' }}>{item.category}</span>
                                                        <span style={{
                                                            fontSize: '0.6rem',
                                                            fontWeight: 'bold',
                                                            color: item.status === 'High Priority' ? '#ef4444' : item.status === 'Medium Priority' ? '#f59e0b' : '#22c55e',
                                                            background: item.status === 'High Priority' ? '#ef444415' : item.status === 'Medium Priority' ? '#f59e0b15' : '#22c55e15',
                                                            padding: '0.1rem 0.4rem',
                                                            borderRadius: '8px'
                                                        }}>
                                                            {item.status}
                                                        </span>
                                                    </div>

                                                    <div style={{ fontSize: '0.95rem', fontWeight: 'bold', marginBottom: '0.25rem' }}>
                                                        {formatCurrency(item.amount)}
                                                        {item.limit > 0 && (
                                                            <span style={{ fontSize: '0.65rem', color: '#94a3b8', fontWeight: 'normal' }}>
                                                                {' '}/ {formatCurrency(item.limit)}
                                                            </span>
                                                        )}
                                                    </div>

                                                    {/* Category Limit Progress Bar */}
                                                    {item.limit > 0 && (
                                                        <>
                                                            <div className="progress-container" style={{ marginBottom: '0.25rem', height: '8px' }}>
                                                                <div
                                                                    className="progress-bar"
                                                                    style={{
                                                                        width: `${Math.min(parseFloat(item.limitUsage), 100)}%`,
                                                                        backgroundColor: limitColor
                                                                    }}
                                                                />
                                                            </div>
                                                            <div className="flex" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                                                                <span style={{ fontSize: '0.6rem', fontWeight: 'bold', color: limitColor }}>
                                                                    {item.limitUsage}% of limit
                                                                </span>
                                                                <span style={{
                                                                    fontSize: '0.55rem',
                                                                    fontWeight: 'bold',
                                                                    color: limitColor,
                                                                    background: `${limitColor}15`,
                                                                    padding: '0.05rem 0.3rem',
                                                                    borderRadius: '6px'
                                                                }}>
                                                                    {item.limitStatus === 'No-Limit' ? 'No Limit' : item.limitStatus}
                                                                </span>
                                                            </div>
                                                        </>
                                                    )}

                                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: '#64748b' }}>
                                                        <span>{item.percentage}% of budget</span>
                                                        <span>{item.frequency} times</span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <p className="text-secondary" style={{ fontSize: '0.9rem' }}>Start adding expenses to see your spending analysis.</p>
                        )}
                    </div>
                </div>

                {/* Compact Advice & Alerts Row */}
                <div className="grid grid-2" style={{ gap: '1rem' }}>
                    {/* Actionable Advice Section */}
                    {prediction && prediction.dynamicAdvice && (
                        <div className="card" style={{
                            padding: '1.25rem',
                            border: '1px solid',
                            borderColor: prediction.risk === 'High' ? '#ef4444' : prediction.risk === 'Medium' ? '#f59e0b' : '#38bdf8',
                            backgroundColor: prediction.risk === 'High' ? '#ef444405' : prediction.risk === 'Medium' ? '#f59e0b05' : '#38bdf805'
                        }}>
                            <div className="flex" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                <div className="flex" style={{ alignItems: 'center', gap: '0.5rem' }}>
                                    <Activity size={20} color={prediction.risk === 'High' ? '#ef4444' : prediction.risk === 'Medium' ? '#f59e0b' : '#38bdf8'} />
                                    <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Actionable Advice</h3>
                                </div>
                                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                                    <span style={{ fontWeight: 'bold' }}>{prediction.daysLeft} days</span> left
                                </div>
                            </div>

                            <div className="grid grid-2" style={{ gap: '1rem', marginBottom: '1rem' }}>
                                <div style={{ padding: '0.75rem', background: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                                    <div className="text-secondary" style={{ fontSize: '0.7rem', marginBottom: '0.1rem' }}>Daily Limit</div>
                                    <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#1e293b' }}>
                                        {formatCurrency(prediction.dailyAllowedSpend)}
                                    </div>
                                </div>
                                <div style={{ padding: '0.75rem', background: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                                    <div className="text-secondary" style={{ fontSize: '0.7rem', marginBottom: '0.1rem' }}>Risk Status</div>
                                    <div style={{
                                        fontSize: '1.2rem',
                                        fontWeight: 'bold',
                                        color: prediction.risk === 'High' ? '#ef4444' : prediction.risk === 'Medium' ? '#f59e0b' : '#22c55e'
                                    }}>
                                        {prediction.risk}
                                    </div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {prediction.dynamicAdvice.slice(0, 3).map((item, idx) => (
                                    <div key={idx} className="flex" style={{
                                        gap: '0.5rem',
                                        padding: '0.5rem',
                                        background: '#ffffff',
                                        borderRadius: '8px',
                                        borderLeft: '3px solid',
                                        borderLeftColor: prediction.risk === 'High' ? '#ef4444' : prediction.risk === 'Medium' ? '#f59e0b' : '#38bdf8'
                                    }}>
                                        <span style={{ color: '#6D28D9', fontWeight: 'bold' }}>•</span>
                                        <span style={{ fontSize: '0.8rem', color: '#475569', lineHeight: '1.3' }}>{item}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Category Warnings Section */}
                    {prediction && prediction.categoryWarnings && prediction.categoryWarnings.length > 0 && (
                        <div className="card" style={{
                            padding: '1.25rem',
                            border: '1px solid #f59e0b',
                            backgroundColor: '#fffbeb'
                        }}>
                            <div className="flex" style={{ alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                                <AlertTriangle size={20} color="#f59e0b" />
                                <h3 style={{ margin: 0, color: '#92400e', fontSize: '1.1rem' }}>Budget Alerts</h3>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {prediction.categoryWarnings.map((warning, idx) => (
                                    <div key={idx} className="flex" style={{
                                        gap: '0.5rem',
                                        padding: '0.5rem',
                                        background: '#ffffff',
                                        borderRadius: '8px',
                                        borderLeft: '3px solid #f59e0b'
                                    }}>
                                        <span style={{ color: '#f59e0b', fontWeight: 'bold', fontSize: '1rem' }}>⚠</span>
                                        <span style={{ fontSize: '0.8rem', color: '#78350f', lineHeight: '1.3' }}>{warning}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ExpensePage;
