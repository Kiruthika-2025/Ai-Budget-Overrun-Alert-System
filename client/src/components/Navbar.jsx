import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, ReceiptText, LogOut, BarChart3 } from 'lucide-react';

const Navbar = ({ user, onLogout }) => {
    const location = useLocation();

    const navLinkStyle = (path) => ({
        textDecoration: 'none',
        color: location.pathname === path ? '#7c3aed' : '#64748b',
        fontWeight: '700',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        padding: '0.75rem 1.25rem',
        borderRadius: '12px',
        transition: 'all 0.2s ease',
        background: location.pathname === path
            ? 'linear-gradient(135deg, rgba(124, 58, 237, 0.1), rgba(109, 40, 217, 0.1))'
            : 'transparent',
        border: location.pathname === path ? '2px solid #7c3aed' : '2px solid transparent'
    });

    return (
        <nav className="glass-card fade-in" style={{
            padding: '1rem 2rem',
            marginBottom: '2.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderRadius: 'var(--radius-lg)'
        }}>
            <div className="flex" style={{ gap: '0.5rem' }}>
                <Link to="/dashboard/budget" className={`nav-link ${location.pathname === '/dashboard/budget' ? 'active' : ''}`}>
                    <LayoutDashboard size={18} />
                    <span>Budgeting</span>
                </Link>
                <Link to="/dashboard/analysis" className={`nav-link ${location.pathname === '/dashboard/analysis' ? 'active' : ''}`}>
                    <ReceiptText size={18} />
                    <span>Analysis</span>
                </Link>
                <Link to="/dashboard/analytics" className={`nav-link ${location.pathname === '/dashboard/analytics' ? 'active' : ''}`}>
                    <BarChart3 size={18} />
                    <span>Insights</span>
                </Link>
            </div>

            <div className="flex" style={{ gap: '1.25rem', alignItems: 'center' }}>
                <div style={{
                    padding: '0.4rem 1rem',
                    background: 'var(--primary-ultra-light)',
                    borderRadius: 'var(--radius-full)',
                    border: '1px solid var(--primary-light)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Logged in as</span>
                    <strong style={{ color: 'var(--primary)', fontSize: '0.85rem' }}>{user.username}</strong>
                </div>
                <button className="btn-primary" onClick={onLogout} style={{ padding: '0.5rem 1.25rem', borderRadius: 'var(--radius-full)' }}>
                    <LogOut size={16} /> Logout
                </button>
            </div>
        </nav>
    );
};

export default Navbar;
