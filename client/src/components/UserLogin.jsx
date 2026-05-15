import { useState } from 'react';
import { Link } from 'react-router-dom';
import { User, Lock, Mail, UserPlus, ArrowRight, ArrowLeft } from 'lucide-react';

const UserLogin = ({ onLogin }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const endpoint = isLogin ? '/api/auth/login' : '/api/auth/signup';
        const url = `http://localhost:5000${endpoint}`;

        try {
            const bodyData = isLogin
                ? { username, password }
                : { full_name: fullName, email, username, password };

            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(bodyData)
            });

            const data = await response.json();

            if (!response.ok) throw new Error(data.error || 'Authentication failed');

            // STRICT CHECK: User Login Page is for Users only
            if (data.role === 'admin') {
                throw new Error('Admins must use the Admin Login page.');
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
            position: 'relative'
        }}>
            {/* Background Mesh */}
            <div className="home-bg" style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                background: 'radial-gradient(circle at 10% 20%, rgba(99, 102, 241, 0.1) 0%, transparent 50%), radial-gradient(circle at 90% 80%, rgba(168, 85, 247, 0.1) 0%, transparent 50%)',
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

            <div className="glass-card" style={{ width: '420px', padding: '3rem' }}>
                <div className="text-center mb-4">
                    <div style={{ display: 'inline-block', padding: '1rem', borderRadius: '16px', background: 'var(--primary-ultra-light)', marginBottom: '1.5rem', border: '1px solid var(--primary-light)' }}>
                        <User size={40} color="var(--primary)" />
                    </div>
                    <h2 style={{ fontSize: '2rem', fontWeight: '900', letterSpacing: '-1px', color: 'var(--text-primary)' }}>{isLogin ? 'User Login' : 'User Sign Up'}</h2>
                    <p className="text-secondary" style={{ fontWeight: '600', fontSize: '0.85rem' }}>{isLogin ? 'Enter your credentials to continue' : 'Create an account to track your finances'}</p>
                </div>

                {error && (
                    <div className="fade-in" style={{ background: 'var(--danger-bg)', color: 'var(--danger)', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem', textAlign: 'center', fontSize: '0.85rem', fontWeight: '600', border: '1px solid var(--danger)' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    {!isLogin && (
                        <>
                            <div style={{ position: 'relative' }}>
                                <UserPlus size={18} style={{ position: 'absolute', left: '1rem', top: '1rem', color: 'var(--text-muted)' }} />
                                <input
                                    type="text"
                                    className="input-premium"
                                    placeholder="Full Name"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    style={{ paddingLeft: '3rem', margin: 0 }}
                                    required
                                />
                            </div>

                            <div style={{ position: 'relative' }}>
                                <Mail size={18} style={{ position: 'absolute', left: '1rem', top: '1rem', color: 'var(--text-muted)' }} />
                                <input
                                    type="email"
                                    className="input-premium"
                                    placeholder="Email Address"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    style={{ paddingLeft: '3rem', margin: 0 }}
                                    required
                                />
                            </div>
                        </>
                    )}

                    <div style={{ position: 'relative' }}>
                        <User size={18} style={{ position: 'absolute', left: '1rem', top: '1rem', color: 'var(--text-muted)' }} />
                        <input
                            type="text"
                            className="input-premium"
                            placeholder="Username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            style={{ paddingLeft: '3rem', margin: 0 }}
                            required
                        />
                    </div>

                    <div style={{ position: 'relative' }}>
                        <Lock size={18} style={{ position: 'absolute', left: '1rem', top: '1rem', color: 'var(--text-muted)' }} />
                        <input
                            type="password"
                            className="input-premium"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            style={{ paddingLeft: '3rem', margin: 0 }}
                            required
                        />
                    </div>

                    <button type="submit" className="btn-primary" style={{ marginTop: '1rem', padding: '1.25rem', borderRadius: 'var(--radius-md)' }}>
                        {isLogin ? 'Login' : 'Sign Up'} <ArrowRight size={18} />
                    </button>
                </form>

                <div className="text-center" style={{ marginTop: '2rem' }}>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '500' }}>
                        {isLogin ? "New to the network? " : "Already identified? "}
                    </span>
                    <a
                        href="#"
                        onClick={(e) => { e.preventDefault(); setIsLogin(!isLogin); setError(''); }}
                        style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: '800', fontSize: '0.85rem' }}
                    >
                        {isLogin ? 'Request Access' : 'Sign In'}
                    </a>
                </div>
            </div>
        </div>
    );
};

export default UserLogin;
