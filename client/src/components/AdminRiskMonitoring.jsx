import { useState, useEffect } from 'react';
import { Activity } from 'lucide-react';
import { formatCurrency } from '../utils';
import AdminNavbar from './AdminNavbar';

const AdminRiskMonitoring = ({ user, onLogout }) => {
    const [riskInsights, setRiskInsights] = useState({
        riskDistribution: { Low: { count: 0, percentage: 0 }, Medium: { count: 0, percentage: 0 }, High: { count: 0, percentage: 0 } },
        highRiskUsers: [],
        categoryOverspending: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRiskInsights = async () => {
            try {
                const riskRes = await fetch(`http://localhost:5000/api/admin/risk-insights?adminId=${user.id}`);
                if (!riskRes.ok) throw new Error(`Risk insights fetch failed: ${riskRes.status}`);
                const riskData = await riskRes.json();
                setRiskInsights(riskData);
            } catch (err) {
                console.error("Risk Monitoring Error:", err.message);
            } finally {
                setLoading(false);
            }
        };

        if (user.id) {
            fetchRiskInsights();
        }
    }, [user.id]);

    return (
        <div className="app-container">
            <AdminNavbar user={user} onLogout={onLogout} />

            <div className="fade-in">
                {/* Centered Admin Header */}
                <div className="admin-header">
                    <div className="admin-badge">ADMIN DASHBOARD</div>
                    <h1>Risk Monitoring</h1>
                    <p>System-wide financial risk analysis and alerts</p>
                </div>

                {loading ? (
                    <div className="loading">
                        <p>Analyzing risk patterns...</p>
                    </div>
                ) : (
                    <div className="glass-card fade-in" style={{ padding: '2rem' }}>
                        <div className="flex-between" style={{ marginBottom: '2rem' }}>
                            <div className="flex" style={{ alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{ background: 'var(--danger-bg)', padding: '0.6rem', borderRadius: '12px', color: 'var(--danger)' }}>
                                    <Activity size={20} />
                                </div>
                                <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Risk Intelligence</h3>
                            </div>
                            <div className="user-badge" style={{ margin: 0 }}>System Wide</div>
                        </div>

                        {/* Risk Distribution */}
                        <div style={{ marginBottom: '2.5rem' }}>
                            <div className="text-secondary" style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '1rem' }}>Overall Risk Profile</div>
                            <div className="grid grid-3" style={{ gap: '1.25rem' }}>
                                <div className="glass-card" style={{ textAlign: 'center', padding: '1.25rem', borderLeft: '4px solid var(--success)', background: 'rgba(34, 197, 94, 0.02)' }}>
                                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.5rem', fontWeight: '600' }}>Low Risk</div>
                                    <div style={{ fontSize: '1.75rem', fontWeight: '900', color: 'var(--success)' }}>{riskInsights.riskDistribution.Low.percentage}%</div>
                                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{riskInsights.riskDistribution.Low.count} active users</div>
                                </div>
                                <div className="glass-card" style={{ textAlign: 'center', padding: '1.25rem', borderLeft: '4px solid var(--warning)', background: 'rgba(245, 158, 11, 0.02)' }}>
                                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.5rem', fontWeight: '600' }}>Medium Risk</div>
                                    <div style={{ fontSize: '1.75rem', fontWeight: '900', color: 'var(--warning)' }}>{riskInsights.riskDistribution.Medium.percentage}%</div>
                                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{riskInsights.riskDistribution.Medium.count} active users</div>
                                </div>
                                <div className="glass-card" style={{ textAlign: 'center', padding: '1.25rem', borderLeft: '4px solid var(--danger)', background: 'rgba(239, 68, 68, 0.02)' }}>
                                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.5rem', fontWeight: '600' }}>High Risk</div>
                                    <div style={{ fontSize: '1.75rem', fontWeight: '900', color: 'var(--danger)' }}>{riskInsights.riskDistribution.High.percentage}%</div>
                                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{riskInsights.riskDistribution.High.count} active users</div>
                                </div>
                            </div>
                        </div>

                        {/* High-Risk Users Summary */}
                        <div style={{ marginBottom: '2.5rem' }}>
                            <div className="text-secondary" style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '1rem' }}>Anomalous User Activity</div>
                            {riskInsights.highRiskUsers.length === 0 ? (
                                <div className="glass-card text-center" style={{ padding: '2rem', color: 'var(--text-muted)', borderStyle: 'dashed' }}>
                                    No high-risk anomalies detected in the current cycle
                                </div>
                            ) : (
                                <div className="glass-card" style={{ padding: 0, overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                        <thead>
                                            <tr style={{ background: 'var(--primary-ultra-light)', borderBottom: '1px solid var(--border-color)' }}>
                                                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.75rem', color: 'var(--primary-dark)', fontWeight: '700' }}>IDENTIFIER</th>
                                                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.75rem', color: 'var(--primary-dark)', fontWeight: '700' }}>UTILIZATION</th>
                                                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.75rem', color: 'var(--primary-dark)', fontWeight: '700' }}>PRIMARY RISK FACTOR</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {riskInsights.highRiskUsers.map((user, idx) => (
                                                <tr key={idx} style={{ borderBottom: '1px solid var(--border-light)', transition: 'background 0.2s' }}>
                                                    <td style={{ padding: '1rem', fontSize: '0.85rem', fontWeight: '600' }}>{user.username}</td>
                                                    <td style={{ padding: '1rem', fontSize: '0.85rem' }}>
                                                        <span className="badge badge-risk-high" style={{ padding: '0.25rem 0.75rem' }}>{user.budgetUsage}%</span>
                                                    </td>
                                                    <td style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{user.riskReason}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>

                        {/* Category Overspending Analysis */}
                        <div>
                            <div className="text-secondary" style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '1rem' }}>Heuristic Category Analysis</div>
                            {riskInsights.categoryOverspending.length === 0 ? (
                                <div className="glass-card text-center" style={{ padding: '2rem', color: 'var(--text-muted)', borderStyle: 'dashed' }}>
                                    Spending patterns are within normal variance ranges
                                </div>
                            ) : (
                                <div className="grid grid-2" style={{ gap: '1.25rem' }}>
                                    {riskInsights.categoryOverspending.map((cat, idx) => (
                                        <div key={idx} className="glass-card" style={{ padding: '1.25rem', borderLeft: '4px solid var(--danger)' }}>
                                            <div className="flex-between" style={{ marginBottom: '1rem' }}>
                                                <div style={{ fontWeight: '800', color: 'var(--text-primary)', fontSize: '1rem' }}>{cat.category}</div>
                                                <div className="badge badge-risk-high" style={{ fontSize: '0.65rem' }}>
                                                    {cat.usersOverLimit} Users Critical
                                                </div>
                                            </div>
                                            <div className="flex-between" style={{ marginBottom: '0.5rem' }}>
                                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Aggregate Spend</span>
                                                <span style={{ fontSize: '0.85rem', fontWeight: '700' }}>{formatCurrency(cat.totalSpent)}</span>
                                            </div>
                                            <div className="flex-between">
                                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Average Deviation</span>
                                                <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--danger)' }}>+{formatCurrency(cat.avgOverage)}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div style={{ marginTop: '2rem', padding: '1rem', background: 'var(--primary-ultra-light)', borderRadius: '12px', fontSize: '0.75rem', color: 'var(--primary-dark)', textAlign: 'center', fontStyle: 'italic', border: '1px dashed var(--primary-light)' }}>
                            <strong>Security Note:</strong> Financial data is aggregated for system-wide analysis. No PII is included in these heuristics.
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminRiskMonitoring;
