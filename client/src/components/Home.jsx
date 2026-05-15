import { Link, Navigate } from 'react-router-dom';
import bgImage from '../assets/bg.jpg';



const Home = ({ user }) => {
    // If user is already logged in, redirect to their respective dashboard
    if (user) {
        return <Navigate to={user.role === 'admin' ? "/admin/dashboard" : "/dashboard"} />;
    }

    return (
        <div className="home-wrapper fade-in" style={{
            position: 'relative',
            width: '100%',
            height: '100vh',
            overflow: 'hidden',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
        }}>
            {/* Background Image Layer */}
            <div className="home-bg" style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                backgroundImage: `url(${bgImage})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                filter: 'brightness(0.6) contrast(1.1)',
                zIndex: -2
            }} />

            {/* Mesh Overlay */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                background: 'radial-gradient(circle at 50% 50%, rgba(99, 102, 241, 0.15) 0%, transparent 70%)',
                zIndex: -1
            }} />

            {/* Top Navigation Buttons */}
            <div style={{
                position: 'absolute',
                top: '2rem',
                right: '2rem',
                display: 'flex',
                gap: '1rem',
                zIndex: 10
            }}>
                <Link to="/admin/login" style={{ textDecoration: 'none' }}>
                    <button className="btn-secondary" style={{ padding: '0.6rem 1.5rem', borderRadius: '25px', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '0.75rem', backdropFilter: 'blur(10px)', background: 'rgba(255,255,255,0.1)', color: 'white', borderColor: 'rgba(255,255,255,0.3)' }}>
                        Admin Login
                    </button>
                </Link>
            </div>

            {/* Main Content Container (Glassmorphism) */}
            <div className="glass-card" style={{
                padding: '4rem',
                textAlign: 'center',
                maxWidth: '850px',
                width: '90%',
                background: 'rgba(255, 255, 255, 0.1)',
                borderColor: 'rgba(255, 255, 255, 0.15)',
                color: 'white'
            }}>
                <div className="user-badge" style={{ marginBottom: '1.5rem' }}>Next-Gen Finance</div>
                <h1 style={{
                    fontSize: '4.5rem',
                    fontWeight: '900',
                    color: 'white',
                    marginBottom: '1rem',
                    letterSpacing: '-2px',
                    lineHeight: '1.1'
                }}>
                    Budget <span style={{ color: 'var(--primary-light)' }}>Manager</span>
                </h1>
                <p style={{
                    fontSize: '1.25rem',
                    color: 'rgba(255, 255, 255, 0.8)',
                    fontWeight: '400',
                    marginTop: '1.5rem',
                    lineHeight: '1.6',
                    maxWidth: '600px',
                    margin: '1.5rem auto 0'
                }}>
                    A real-time AI-powered system designed to predict spending patterns and detect budget overruns before they happen.
                </p>
                <div className="flex" style={{ justifyContent: 'center', marginTop: '3rem', gap: '1.5rem' }}>
                    <Link to="/login">
                        <button className="btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1rem', borderRadius: 'var(--radius-lg)' }}>User Login</button>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Home;
