import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Shield, LogOut } from 'lucide-react';

const AdminNavbar = ({ user, onLogout }) => {
    const location = useLocation();

    return (
        <nav className="glass-card fade-in" style={{
            padding: '0.75rem 1.5rem',
            marginBottom: '2rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderRadius: 'var(--radius-lg)'
        }}>
            <div className="flex" style={{ gap: '0.5rem' }}>
                <Link to="/admin/dashboard" className={`nav-link ${location.pathname === '/admin/dashboard' ? 'active' : ''}`}>
                    <LayoutDashboard size={18} />
                    <span>Overview</span>
                </Link>
                <Link to="/admin/users" className={`nav-link ${location.pathname === '/admin/users' ? 'active' : ''}`}>
                    <Users size={18} />
                    <span>Users</span>
                </Link>
                <Link to="/admin/risk-monitoring" className={`nav-link ${location.pathname === '/admin/risk-monitoring' ? 'active' : ''}`}>
                    <Shield size={18} />
                    <span>Risks</span>
                </Link>
            </div>

            <div className="flex" style={{ gap: '1rem', alignItems: 'center' }}>
                <div style={{
                    padding: '0.4rem 1rem',
                    background: 'var(--danger-bg)',
                    borderRadius: 'var(--radius-full)',
                    border: '1px solid var(--danger)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--danger)', fontWeight: '700', textTransform: 'uppercase' }}>Admin:</span>
                    <strong style={{ color: 'var(--text-primary)', fontSize: '0.85rem' }}>{user.username}</strong>
                </div>
                <button className="btn-primary" onClick={onLogout} style={{ padding: '0.5rem 1.25rem', borderRadius: 'var(--radius-full)', fontSize: '0.8rem', background: 'linear-gradient(135deg, var(--danger), #b91c1c)' }}>
                    <LogOut size={16} /> Logout
                </button>
            </div>
        </nav>
    );
};

export default AdminNavbar;
