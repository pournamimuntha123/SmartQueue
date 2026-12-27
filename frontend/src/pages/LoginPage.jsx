import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, getHomeRouteForRole } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submitCredentials = async (emailVal, passwordVal) => {
    setLoading(true);
    setError('');
    try {
      const user = await login(emailVal.trim(), passwordVal);
      const from = location.state?.from?.pathname;
      navigate(from || getHomeRouteForRole(user.role), { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Invalid email or password. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }
    await submitCredentials(email, password);
  };

  const handleDemoLogin = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    submitCredentials(demoEmail, demoPassword);
  };

  return (
    <div style={{ maxWidth: '480px', margin: '2rem auto' }}>
      <div className="card">
        <div className="page-header" style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🔐</div>
          <h1 className="page-title">Sign In to SmartQueue</h1>
          <p className="page-subtitle">Sign in as Customer, Staff, or Admin</p>
        </div>

        {error && (
          <div className="alert alert-danger">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label className="form-label" htmlFor="loginEmail">Email Address</label>
            <input
              id="loginEmail"
              type="email"
              className="form-input"
              placeholder="e.g. customer@smartqueue.local"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError('');
              }}
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="loginPassword">Password</label>
            <input
              id="loginPassword"
              type="password"
              className="form-input"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError('');
              }}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.5rem', padding: '0.75rem' }}
            disabled={loading}
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        {/* Quick Demo Accounts */}
        <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'var(--primary-light)', borderRadius: '8px', border: '1px solid var(--primary-border)' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.6rem', textTransform: 'uppercase' }}>
            Quick Demo Sign-In
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleDemoLogin('customer@smartqueue.local', 'customer123')}
              className="btn btn-secondary"
              style={{ flex: 1, padding: '0.45rem 0.6rem', fontSize: '0.82rem' }}
            >
              Customer
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleDemoLogin('staff@smartqueue.local', 'staff123')}
              className="btn btn-secondary"
              style={{ flex: 1, padding: '0.45rem 0.6rem', fontSize: '0.82rem' }}
            >
              Staff
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleDemoLogin('admin@smartqueue.local', 'admin123')}
              className="btn btn-secondary"
              style={{ flex: 1, padding: '0.45rem 0.6rem', fontSize: '0.82rem' }}
            >
              Admin
            </button>
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--border)', marginTop: '1.5rem', paddingTop: '1.25rem', textAlign: 'center', fontSize: '0.92rem', color: 'var(--text-muted)' }}>
          New customer?{' '}
          <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
}
