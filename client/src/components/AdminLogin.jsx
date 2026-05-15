import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, ArrowRight, ArrowLeft } from 'lucide-react';

const AdminLogin = ({ onLogin }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const url = `http://localhost:5000/api/auth/login`;

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (!response.ok) throw new Error(data.error || 'Authentication failed');

            // STRICT CHECK: Admin Login Page is for Admins only
            if (data.role !== 'admin') {
                throw new Error('Access Denied. Only Admins can log in here.');
            }

            onLogin(data);
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="home-wrapper fade-in" style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
            background: 'fixed',
            position: 'relative'
        }}>
            {/* Background Mesh */}
            <div className="home-bg" style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                background: 'radial-gradient(circle at 10% 20%, rgba(239, 68, 68, 0.1) 0%, transparent 50%), radial-gradient(circle at 90% 80%, rgba(99, 102, 241, 0.1) 0%, transparent 50%)',
                zIndex: -1
            }} />

            <Link to="/" className="nav-link" style={{
                position: 'absolute',
                top: '2rem',
                left: '2rem',
                background: 'var(--glass-bg)',
                backdropFilter: 'blur(10px)',
                padding: '0.6rem 1.25rem',
                borderRadius: 'var(--radius-full)',
                border: '1px solid var(--glass-border)'
            }}>
                <ArrowLeft size={18} /> Back to Terminal
            </Link>

            <div className="glass-card" style={{ width: '420px', padding: '3rem', borderTop: '4px solid var(--danger)' }}>
                <div className="text-center mb-4">
                    <div style={{ display: 'inline-block', padding: '1rem', borderRadius: '16px', background: 'var(--danger-bg)', marginBottom: '1.5rem', border: '1px solid var(--danger)' }}>
                        <ShieldCheck size={40} color="var(--danger)" />
                    </div>
                    <h2 style={{ fontSize: '2rem', fontWeight: '900', letterSpacing: '-1px', color: 'var(--text-primary)' }}>Admin Access</h2>
                    <p style={{ color: 'var(--danger)', fontWeight: '700', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '2px', marginTop: '0.5rem' }}>Restricted Perimeter</p>
                </div>

                {error && (
                    <div className="fade-in" style={{ background: 'var(--danger-bg)', color: 'var(--danger)', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem', textAlign: 'center', fontSize: '0.85rem', fontWeight: '600', border: '1px solid var(--danger)' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div style={{ position: 'relative' }}>
                        <ShieldCheck size={18} style={{ position: 'absolute', left: '1rem', top: '1rem', color: 'var(--text-muted)' }} />
                        <input
                            type="text"
                            placeholder="Username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="input-premium"
                            style={{ paddingLeft: '3rem', margin: 0 }}
                            required
                        />
                    </div>

                    <div style={{ position: 'relative' }}>
                        <Lock size={18} style={{ position: 'absolute', left: '1rem', top: '1rem', color: 'var(--text-muted)' }} />
                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="input-premium"
                            style={{ paddingLeft: '3rem', margin: 0 }}
                            required
                        />
                    </div>

                    <button type="submit" className="btn-primary" style={{ background: 'linear-gradient(135deg, var(--danger), #b91c1c)', marginTop: '1rem', padding: '1.25rem', borderRadius: 'var(--radius-md)' }}>
                        Login <ArrowRight size={18} />
                    </button>
                </form>

                <div className="text-center" style={{ marginTop: '2rem' }}>
                    <Link to="/login" style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textDecoration: 'none', fontWeight: '600' }}>
                        Switch to <span style={{ color: 'var(--primary)' }}>Authorized User Login</span>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default AdminLogin;
