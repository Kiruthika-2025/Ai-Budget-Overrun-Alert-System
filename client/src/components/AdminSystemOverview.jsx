import { useState, useEffect } from 'react';
import { Users, Activity, TrendingUp, DollarSign } from 'lucide-react';
import { formatCurrency } from '../utils';
import AdminNavbar from './AdminNavbar';

const AdminSystemOverview = ({ user, onLogout }) => {
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalDep: 0,
        distribution: { 'Conservative': 0, 'Balanced': 0, 'High-Risk': 0 }
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const statsRes = await fetch(`http://localhost:5000/api/admin/stats?adminId=${user.id}`);
                if (!statsRes.ok) throw new Error(`Stats fetch failed: ${statsRes.status}`);
                const statsData = await statsRes.json();
                setStats(statsData);
            } catch (err) {
                console.error("System Overview Error:", err.message);
            } finally {
                setLoading(false);
            }
        };

        if (user.id) {
            fetchStats();
        }
    }, [user.id]);

    return (
        <div className="app-container">
            <AdminNavbar user={user} onLogout={onLogout} />

            <div className="fade-in">
                {/* Centered Admin Header */}
                <div className="admin-header">
                    <div className="admin-badge">ADMIN DASHBOARD</div>
                    <h1>System Overview</h1>
                    <p>Real-time system metrics and performance indicators</p>
                </div>

                {loading ? (
                    <div className="loading">
                        <p>Loading system overview...</p>
                    </div>
                ) : (
                    <>
                        {/* Key Metrics Grid */}
                        <div className="grid grid-3 mb-4">
                            <div className="glass-card stat-card fade-in" style={{
                                background: 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)',
                                color: 'white',
                                border: 'none'
                            }}>
                                <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
                                    <div style={{ background: 'rgba(255,255,255,0.2)', padding: '0.75rem', borderRadius: '12px' }}>
                                        <Users size={24} />
                                    </div>
                                    <div className="user-badge" style={{ margin: 0, background: 'rgba(255,255,255,0.15)', fontSize: '0.6rem' }}>Total Users</div>
                                </div>
                                <div style={{ fontSize: '2.5rem', fontWeight: '900', letterSpacing: '-1px' }}>{stats.totalUsers}</div>
                                <div style={{ fontSize: '0.75rem', opacity: 0.8, marginTop: '0.5rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                    <TrendingUp size={14} /> Registered Accounts
                                </div>
                            </div>

                            <div className="glass-card stat-card fade-in" style={{
                                background: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
                                color: 'white',
                                border: 'none',
                                animationDelay: '0.1s'
                            }}>
                                <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
                                    <div style={{ background: 'rgba(255,255,255,0.2)', padding: '0.75rem', borderRadius: '12px' }}>
                                        <DollarSign size={24} />
                                    </div>
                                    <div className="user-badge" style={{ margin: 0, background: 'rgba(255,255,255,0.15)', fontSize: '0.6rem' }}>Volume</div>
                                </div>
                                <div style={{ fontSize: '2.5rem', fontWeight: '900', letterSpacing: '-1px' }}>{formatCurrency(stats.totalDep || 0)}</div>
                                <div style={{ fontSize: '0.75rem', opacity: 0.8, marginTop: '0.5rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                    <Activity size={14} /> System Spending
                                </div>
                            </div>

                            <div className="glass-card stat-card fade-in" style={{
                                background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
                                color: 'white',
                                border: 'none',
                                animationDelay: '0.2s'
                            }}>
                                <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
                                    <div style={{ background: 'rgba(255,255,255,0.2)', padding: '0.75rem', borderRadius: '12px' }}>
                                        <Activity size={24} />
                                    </div>
                                    <div className="user-badge" style={{ margin: 0, background: 'rgba(255,255,255,0.15)', fontSize: '0.6rem' }}>Active</div>
                                </div>
                                <div style={{ fontSize: '2.5rem', fontWeight: '900', letterSpacing: '-1px' }}>{stats.totalUsers}</div>
                                <div style={{ fontSize: '0.75rem', opacity: 0.8, marginTop: '0.5rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                    <TrendingUp size={14} /> Active Sessions
                                </div>
                            </div>
                        </div>

                        {/* ML Behavioral Insights */}
                        <div className="glass-card fade-in" style={{ padding: '2rem', animationDelay: '0.3s' }}>
                            <div className="flex" style={{ alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
                                <div style={{ background: 'var(--primary-ultra-light)', padding: '0.6rem', borderRadius: '12px', color: 'var(--primary)' }}>
                                    <Activity size={24} />
                                </div>
                                <h3 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '800' }}>Behavioral Discovery <span style={{ color: 'var(--primary)', opacity: 0.6 }}>(ML Insights)</span></h3>
                            </div>

                            <div className="grid grid-3" style={{ gap: '1.5rem' }}>
                                <div className="glass-card" style={{ textAlign: 'center', padding: '1.5rem', background: 'rgba(34, 197, 94, 0.03)', borderColor: 'rgba(34, 197, 94, 0.2)' }}>
                                    <div className="badge badge-risk-low" style={{ marginBottom: '1rem' }}>Conservative</div>
                                    <div style={{ fontSize: '3rem', fontWeight: '900', color: 'var(--success)', lineHeight: 1 }}>
                                        {stats.distribution?.Conservative || 0}
                                    </div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem', fontWeight: '600' }}>Low-risk spenders</div>
                                </div>

                                <div className="glass-card" style={{ textAlign: 'center', padding: '1.5rem', background: 'rgba(245, 158, 11, 0.03)', borderColor: 'rgba(245, 158, 11, 0.2)' }}>
                                    <div className="badge badge-risk-medium" style={{ marginBottom: '1rem' }}>Balanced</div>
                                    <div style={{ fontSize: '3rem', fontWeight: '900', color: 'var(--warning)', lineHeight: 1 }}>
                                        {stats.distribution?.Balanced || 0}
                                    </div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem', fontWeight: '600' }}>Moderate spenders</div>
                                </div>

                                <div className="glass-card" style={{ textAlign: 'center', padding: '1.5rem', background: 'rgba(239, 68, 68, 0.03)', borderColor: 'rgba(239, 68, 68, 0.2)' }}>
                                    <div className="badge badge-risk-high" style={{ marginBottom: '1rem' }}>High-Risk</div>
                                    <div style={{ fontSize: '3rem', fontWeight: '900', color: 'var(--danger)', lineHeight: 1 }}>
                                        {stats.distribution?.['High-Risk'] || 0}
                                    </div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem', fontWeight: '600' }}>Needs immediate action</div>
                                </div>
                            </div>

                            <div style={{ marginTop: '2rem', padding: '1rem', background: 'var(--primary-ultra-light)', borderRadius: '12px', fontSize: '0.8rem', color: 'var(--primary-dark)', textAlign: 'center', border: '1px dashed var(--primary-light)' }}>
                                <strong>System Intelligence:</strong> Behavioral clusters are recalculated daily using user budget proximity and category variance metrics.
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default AdminSystemOverview;
