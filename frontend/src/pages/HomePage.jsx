import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { user, isAuthenticated, getHomeRouteForRole } = useAuth();

  return (
    <div>
      {/* Hero Section */}
      <div style={{ textAlign: 'center', padding: '3.5rem 1rem 2.5rem' }}>
        <h1 style={{ fontSize: '3rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '1rem', letterSpacing: '-0.02em' }}>
          SmartQueue Management System
        </h1>
        <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)', maxWidth: '680px', margin: '0 auto 2.25rem' }}>
          Fast, transparent, role-secured customer queuing. Get sequential tokens, track live line positions, and manage counters effortlessly.
        </p>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          {isAuthenticated ? (
            <Link to={getHomeRouteForRole(user.role)} className="btn btn-primary" style={{ padding: '0.85rem 1.75rem', fontSize: '1.05rem' }}>
              Go to {user.role} Dashboard &rarr;
            </Link>
          ) : (
            <>
              <Link to="/register" className="btn btn-primary" style={{ padding: '0.85rem 1.75rem', fontSize: '1.05rem' }}>
                Customer Registration
              </Link>
              <Link to="/login" className="btn btn-secondary" style={{ padding: '0.85rem 1.75rem', fontSize: '1.05rem' }}>
                Sign In (All Roles)
              </Link>
            </>
          )}
          <Link to="/services" className="btn btn-secondary" style={{ padding: '0.85rem 1.75rem', fontSize: '1.05rem' }}>
            View Available Services
          </Link>
        </div>
      </div>

      {/* Role Portals */}
      <div className="grid-3" style={{ marginTop: '2rem' }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '2.25rem', marginBottom: '0.75rem' }}>👤</div>
            <h2 className="card-title">Customer Portal</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '1.25rem' }}>
              Register or sign in to generate queue tokens, view live position and estimated wait time, and track your history.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link to="/login" className="btn btn-secondary" style={{ flex: 1, fontSize: '0.88rem' }}>
              Sign In
            </Link>
            <Link to="/register" className="btn btn-primary" style={{ flex: 1, fontSize: '0.88rem' }}>
              Register
            </Link>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '2.25rem', marginBottom: '0.75rem' }}>📢</div>
            <h2 className="card-title">Staff Counter Desk</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '1.25rem' }}>
              Authenticated counter staff can view FIFO waiting queues, call the next customer, and mark service complete.
            </p>
          </div>
          <Link to="/staff" className="btn btn-primary" style={{ width: '100%' }}>
            Open Staff Desk &rarr;
          </Link>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '2.25rem', marginBottom: '0.75rem' }}>⚙️</div>
            <h2 className="card-title">Admin Dashboard</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '1.25rem' }}>
              Administrators can configure service counters, toggle availability, create staff accounts, and monitor live analytics.
            </p>
          </div>
          <Link to="/admin" className="btn btn-primary" style={{ width: '100%' }}>
            Open Admin Dashboard &rarr;
          </Link>
        </div>
      </div>

      {/* System Highlights Banner */}
      <div className="card" style={{ marginTop: '2.5rem', background: 'var(--primary-light)', borderColor: 'var(--primary-border)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', textAlign: 'center' }}>
          <div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--primary)' }}>BCrypt Auth</div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Role-based access control for Customer, Staff & Admin</p>
          </div>
          <div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--primary)' }}>FIFO Queuing</div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Fair First-Come, First-Served token ordering (Q001, Q002...)</p>
          </div>
          <div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--primary)' }}>Live Sync</div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Auto-updating queue position and wait-time estimates</p>
          </div>
        </div>
      </div>
    </div>
  );
}
