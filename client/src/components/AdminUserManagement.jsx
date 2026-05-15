import { useState, useEffect } from 'react';
import { Users, Filter, Search, Trash2, ArrowLeft, Mail } from 'lucide-react';
import { formatCurrency } from '../utils';
import AdminNavbar from './AdminNavbar';

const AdminUserManagement = ({ user, onLogout }) => {
    const [users, setUsers] = useState([]);
    const [filterRisk, setFilterRisk] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const usersRes = await fetch(`http://localhost:5000/api/admin/users?adminId=${user.id}`);
                if (!usersRes.ok) throw new Error(`Users fetch failed: ${usersRes.status}`);
                const usersData = await usersRes.json();
                setUsers(usersData);
            } catch (err) {
                console.error("User Management Error:", err.message);
            } finally {
                setLoading(false);
            }
        };

        if (user.id) {
            fetchUsers();
        }
    }, [user.id]);

    const handleTriggerAlert = async (userId) => {
        try {
            const res = await fetch(`http://localhost:5000/api/admin/trigger-alert/${userId}?adminId=${user.id}`, {
                method: 'POST'
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Trigger failed');
            }

            // Refresh user list to see updated status
            const usersRes = await fetch(`http://localhost:5000/api/admin/users?adminId=${user.id}`);
            const usersData = await usersRes.json();
            setUsers(usersData);

            alert('Email sent successfully!');
        } catch (err) {
            console.error("Trigger Error:", err.message);
            alert(`Error: ${err.message}`);
        }
    };

    const handleDeleteUser = async (userId) => {
        if (!window.confirm('Are you sure you want to delete this user? All their budgets and expenses will be permanently removed.')) {
            return;
        }

        try {
            const res = await fetch(`http://localhost:5000/api/admin/users/${userId}?adminId=${user.id}`, {
                method: 'DELETE'
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Deletion failed');
            }

            // Update local state
            setUsers(users.filter(u => u.id !== userId));
            alert('User deleted successfully');
        } catch (err) {
            console.error("Delete Error:", err.message);
            alert(`Error: ${err.message}`);
        }
    };

    const filteredUsers = users.filter(u => {
        const matchesRisk = filterRisk === 'All' || u.risk === filterRisk;
        const searchLower = searchTerm.toLowerCase();
        const matchesSearch =
            (u.username && u.username.toLowerCase().includes(searchLower)) ||
            (u.full_name && u.full_name.toLowerCase().includes(searchLower)) ||
            (u.email && u.email.toLowerCase().includes(searchLower));
        return matchesRisk && matchesSearch;
    });

    const getRiskColor = (risk) => {
        if (risk === 'High') return '#ef4444';
        if (risk === 'Medium') return '#f59e0b';
        return '#22c55e';
    };

    return (
        <div className="app-container">
            <AdminNavbar user={user} onLogout={onLogout} />

            <div className="fade-in">
                {/* Centered Admin Header */}
                <div className="admin-header">
                    <div className="admin-badge">ADMIN DASHBOARD</div>
                    <h1>User Management</h1>
                    <p>Manage and monitor all registered users</p>
                </div>

                {loading ? (
                    <div className="loading">
                        <p>Synchronizing user data...</p>
                    </div>
                ) : (
                    <div className="glass-card fade-in" style={{ padding: '2rem' }}>
                        {/* Search and Filter Bar */}
                        <div className="flex-between" style={{ marginBottom: '2.5rem', gap: '1.5rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: '1', position: 'relative' }}>
                                <Search size={18} color="var(--primary)" style={{ position: 'absolute', left: '1rem' }} />
                                <input
                                    type="text"
                                    className="input-premium"
                                    placeholder="Probe by name, alias or digital address..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    style={{ paddingLeft: '3rem', margin: 0 }}
                                />
                            </div>

                            <div className="flex" style={{ alignItems: 'center', gap: '1rem' }}>
                                <div style={{ background: 'var(--primary-ultra-light)', padding: '0.5rem', borderRadius: '10px', color: 'var(--primary)' }}>
                                    <Filter size={18} />
                                </div>
                                <select
                                    value={filterRisk}
                                    onChange={(e) => setFilterRisk(e.target.value)}
                                    className="input-premium"
                                    style={{ width: 'auto', padding: '0.75rem 2rem 0.75rem 1rem', margin: 0, fontWeight: '700' }}
                                >
                                    <option value="All">All Risk Profiles</option>
                                    <option value="High">Critical Risk</option>
                                    <option value="Medium">Elevated Risk</option>
                                    <option value="Low">Stable Profile</option>
                                </select>
                            </div>
                        </div>

                        {/* Users Count */}
                        <div style={{
                            marginBottom: '2rem',
                            padding: '0.75rem',
                            background: 'var(--primary-ultra-light)',
                            borderRadius: 'var(--radius-md)',
                            textAlign: 'center',
                            border: '1px solid var(--primary-light)'
                        }}>
                            <div style={{ fontSize: '0.8rem', color: 'var(--primary-dark)', fontWeight: '600' }}>
                                DISPLAYING <span style={{ color: 'var(--primary)', fontWeight: '900' }}>{filteredUsers.length}</span> ACTIVE RECORDS
                            </div>
                        </div>

                        {/* Users Table */}
                        <div style={{ overflowX: 'auto', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', background: 'white' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ background: 'var(--primary-ultra-light)', borderBottom: '1px solid var(--border-color)' }}>
                                        <th style={{ padding: '1.25rem 1rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: '800', color: 'var(--primary-dark)', textTransform: 'uppercase', letterSpacing: '1px' }}>User Intelligence</th>
                                        <th style={{ padding: '1.25rem 1rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: '800', color: 'var(--primary-dark)', textTransform: 'uppercase', letterSpacing: '1px' }}>Digital Address</th>
                                        <th style={{ padding: '1.25rem 1rem', textAlign: 'right', fontSize: '0.75rem', fontWeight: '800', color: 'var(--primary-dark)', textTransform: 'uppercase', letterSpacing: '1px' }}>Allocation</th>
                                        <th style={{ padding: '1.25rem 1rem', textAlign: 'right', fontSize: '0.75rem', fontWeight: '800', color: 'var(--primary-dark)', textTransform: 'uppercase', letterSpacing: '1px' }}>Utilization</th>
                                        <th style={{ padding: '1.25rem 1rem', textAlign: 'center', fontSize: '0.75rem', fontWeight: '800', color: 'var(--primary-dark)', textTransform: 'uppercase', letterSpacing: '1px' }}>Risk Factor</th>
                                        <th style={{ padding: '1.25rem 1rem', textAlign: 'center', fontSize: '0.75rem', fontWeight: '800', color: 'var(--primary-dark)', textTransform: 'uppercase', letterSpacing: '1px' }}>Status</th>
                                        <th style={{ padding: '1.25rem 1rem', textAlign: 'center', fontSize: '0.75rem', fontWeight: '800', color: 'var(--primary-dark)', textTransform: 'uppercase', letterSpacing: '1px' }}>Control</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredUsers.length === 0 ? (
                                        <tr>
                                            <td colSpan="7" className="text-center" style={{ padding: '4rem', color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: '500' }}>
                                                No intelligence records match current filters
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredUsers.map(u => {
                                            const usagePercent = u.budget > 0 ? ((u.totalExpenses / u.budget) * 100).toFixed(1) : 0;
                                            return (
                                                <tr key={u.id} style={{ borderBottom: '1px solid var(--border-light)', transition: 'background 0.2s' }}>
                                                    <td style={{ padding: '1rem' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                                            <div style={{
                                                                width: '42px',
                                                                height: '42px',
                                                                borderRadius: '12px',
                                                                background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                color: 'white',
                                                                fontWeight: '800',
                                                                fontSize: '1.1rem',
                                                                boxShadow: '0 4px 10px rgba(99, 102, 241, 0.2)'
                                                            }}>
                                                                {(u.full_name || u.username).charAt(0).toUpperCase()}
                                                            </div>
                                                            <div>
                                                                <div style={{ fontWeight: '800', fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                                                                    {u.full_name || 'Anonymous User'}
                                                                </div>
                                                                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: '600' }}>
                                                                    @{u.username}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td style={{ padding: '1rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                                                        {u.email || 'N/A'}
                                                    </td>
                                                    <td style={{ padding: '1rem', textAlign: 'right', fontWeight: '700', color: 'var(--text-primary)', fontSize: '0.9rem' }}>
                                                        {formatCurrency(u.budget)}
                                                    </td>
                                                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.25rem' }}>
                                                            <div style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                                                                {formatCurrency(u.totalExpenses)}
                                                            </div>
                                                            <div style={{ fontSize: '0.7rem', fontWeight: '700', color: usagePercent > 90 ? 'var(--danger)' : 'var(--primary)' }}>
                                                                {usagePercent}% utilized
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td style={{ padding: '1rem', textAlign: 'center' }}>
                                                        <span className={`badge badge-risk-${u.risk.toLowerCase()}`} style={{
                                                            padding: '0.4rem 0.8rem',
                                                            fontSize: '0.7rem',
                                                            borderRadius: '8px'
                                                        }}>
                                                            {u.risk} Risk
                                                        </span>
                                                    </td>
                                                    <td style={{ padding: '1rem', textAlign: 'center' }}>
                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'center' }}>
                                                            <div style={{
                                                                fontSize: '0.65rem',
                                                                padding: '2px 8px',
                                                                borderRadius: '20px',
                                                                backgroundColor: u.alerts?.medium_risk_sent ? 'var(--success-bg)' : 'var(--bg-main)',
                                                                color: u.alerts?.medium_risk_sent ? 'var(--success)' : 'var(--text-muted)',
                                                                border: `1px solid ${u.alerts?.medium_risk_sent ? 'var(--success)' : 'var(--border-color)'}`,
                                                                fontWeight: '700'
                                                            }}>
                                                                MED: {u.alerts?.medium_risk_sent ? 'ACTIVE' : 'IDLE'}
                                                            </div>
                                                            <div style={{
                                                                fontSize: '0.65rem',
                                                                padding: '2px 8px',
                                                                borderRadius: '20px',
                                                                backgroundColor: u.alerts?.high_risk_sent ? 'var(--danger-bg)' : 'var(--bg-main)',
                                                                color: u.alerts?.high_risk_sent ? 'var(--danger)' : 'var(--text-muted)',
                                                                border: `1px solid ${u.alerts?.high_risk_sent ? 'var(--danger)' : 'var(--border-color)'}`,
                                                                fontWeight: '700'
                                                            }}>
                                                                HIGH: {u.alerts?.high_risk_sent ? 'ACTIVE' : 'IDLE'}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td style={{ padding: '1rem' }}>
                                                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                                                            <button
                                                                onClick={() => handleTriggerAlert(u.id)}
                                                                className="btn-premium"
                                                                style={{
                                                                    padding: '0.5rem',
                                                                    background: 'var(--primary-ultra-light)',
                                                                    color: 'var(--primary)',
                                                                    borderRadius: '10px',
                                                                    minWidth: '36px'
                                                                }}
                                                                title="Dispatch Emergency Intelligence Alert"
                                                            >
                                                                <Mail size={16} />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDeleteUser(u.id)}
                                                                className="btn-premium"
                                                                style={{
                                                                    padding: '0.5rem',
                                                                    background: 'var(--danger-bg)',
                                                                    color: 'var(--danger)',
                                                                    borderRadius: '10px',
                                                                    minWidth: '36px'
                                                                }}
                                                                title="Terminate User Intelligence Record"
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminUserManagement;
