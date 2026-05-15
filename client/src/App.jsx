import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import UserLogin from './components/UserLogin';
import AdminLogin from './components/AdminLogin';
import BudgetPage from './components/BudgetPage';
import ExpensePage from './components/ExpensePage';
import AnalyticsPage from './components/AnalyticsPage';
import AdminSystemOverview from './components/AdminSystemOverview';
import AdminUserManagement from './components/AdminUserManagement';
import AdminRiskMonitoring from './components/AdminRiskMonitoring';
import Home from './components/Home';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('user');
      if (savedUser && savedUser !== 'undefined') {
        setUser(JSON.parse(savedUser));
      }
    } catch (error) {
      console.error('Failed to parse saved user:', error);
      localStorage.removeItem('user');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  if (loading) return null; // Prevent flicker

  return (
    <Router>
      <div className="app">
        <Routes>
          {/* HOME ROUTE */}
          <Route path="/" element={<Home user={user} />} />

          {/* USER ROUTES */}
          <Route
            path="/login"
            element={!user ? <UserLogin onLogin={handleLogin} /> : <Navigate to={user.role === 'admin' ? "/admin/dashboard" : "/dashboard/budget"} />}
          />
          <Route
            path="/dashboard"
            element={<Navigate to="/dashboard/budget" />}
          />
          <Route
            path="/dashboard/budget"
            element={
              user ? (
                user.role === 'admin' ? <Navigate to="/admin/dashboard" /> : <BudgetPage user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route
            path="/dashboard/analysis"
            element={
              user ? (
                user.role === 'admin' ? <Navigate to="/admin/dashboard" /> : <ExpensePage user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route
            path="/dashboard/analytics"
            element={
              user ? (
                user.role === 'admin' ? <Navigate to="/admin/dashboard" /> : <AnalyticsPage user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/login" />
              )
            }
          />

          {/* ADMIN ROUTES */}
          <Route
            path="/admin/login"
            element={!user ? <AdminLogin onLogin={handleLogin} /> : <Navigate to={user.role === 'admin' ? "/admin/dashboard" : "/dashboard"} />}
          />
          <Route
            path="/admin/dashboard"
            element={
              user ? (
                user.role === 'admin' ? <AdminSystemOverview user={user} onLogout={handleLogout} /> : <Navigate to="/dashboard" />
              ) : (
                <Navigate to="/admin/login" />
              )
            }
          />
          <Route
            path="/admin/users"
            element={
              user ? (
                user.role === 'admin' ? <AdminUserManagement user={user} onLogout={handleLogout} /> : <Navigate to="/dashboard" />
              ) : (
                <Navigate to="/admin/login" />
              )
            }
          />
          <Route
            path="/admin/risk-monitoring"
            element={
              user ? (
                user.role === 'admin' ? <AdminRiskMonitoring user={user} onLogout={handleLogout} /> : <Navigate to="/dashboard" />
              ) : (
                <Navigate to="/admin/login" />
              )
            }
          />

          {/* REDIRECTS */}
          <Route path="/admin" element={<Navigate to="/admin/login" />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
