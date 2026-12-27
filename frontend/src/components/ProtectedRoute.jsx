import React from 'react';
import { Navigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, isAuthenticated, authLoading, getHomeRouteForRole } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '3rem', maxWidth: '480px', margin: '3rem auto' }}>
        <p style={{ color: 'var(--text-muted)' }}>Verifying your session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '2.5rem', maxWidth: '520px', margin: '3rem auto' }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>⛔</div>
        <h1 className="page-title" style={{ marginBottom: '0.5rem' }}>Access Restricted</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
          You are signed in as <strong>{user.fullName}</strong> ({user.role}). This page requires{' '}
          <strong>{allowedRoles.join(' or ')}</strong> access.
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to={getHomeRouteForRole(user.role)} className="btn btn-primary">
            Go to My Dashboard
          </Link>
          <Link to="/" className="btn btn-secondary">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
