import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getActiveServices, generateToken } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ServicesPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, hasRole } = useAuth();

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [generatingForId, setGeneratingForId] = useState(null);

  const loadServices = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getActiveServices();
      setServices(res.data);
    } catch {
      setError('Unable to load services from the backend. Please ensure the backend is running on port 8081.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  const handleTakeToken = async (service) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/services' } } });
      return;
    }

    if (!hasRole('CUSTOMER', 'ADMIN')) {
      setActionError('Only Customer accounts can generate queue tokens. Staff accounts manage counters on Staff Desk.');
      return;
    }

    setGeneratingForId(service.id);
    setActionError('');
    try {
      const res = await generateToken(service.id);
      localStorage.setItem('smartqueue_current_token', JSON.stringify(res.data));
      navigate('/my-token');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to generate queue token. Please try again.';
      setActionError(msg);
    } finally {
      setGeneratingForId(null);
    }
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Available Services</h1>
          <p className="page-subtitle">Select an active service counter to join the queue and receive your token</p>
        </div>
        <button onClick={loadServices} className="btn btn-secondary">
          🔄 Refresh
        </button>
      </div>

      {/* Session Strip */}
      <div className="card" style={{ padding: '1rem 1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '1.5rem' }}>👤</span>
          <div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {isAuthenticated ? `Signed in (${user.role})` : 'Guest Visitor'}
            </div>
            <div style={{ fontWeight: 600 }}>
              {isAuthenticated ? `${user.fullName} (${user.email})` : 'Sign in as a Customer to generate a token'}
            </div>
          </div>
        </div>

        {!isAuthenticated && (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link to="/login" className="btn btn-secondary" style={{ padding: '0.45rem 0.9rem', fontSize: '0.88rem' }}>
              Sign In
            </Link>
            <Link to="/register" className="btn btn-primary" style={{ padding: '0.45rem 0.9rem', fontSize: '0.88rem' }}>
              Register
            </Link>
          </div>
        )}
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {actionError && <div className="alert alert-danger">{actionError}</div>}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
          Loading services...
        </div>
      ) : services.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>No active queue services found.</p>
          {hasRole('ADMIN') && (
            <Link to="/admin" className="btn btn-primary">
              Create a Service in Admin Desk
            </Link>
          )}
        </div>
      ) : (
        <div className="grid-3">
          {services.map((svc) => {
            const waitingCount = svc.waitingCount || 0;
            const estWaitTime = waitingCount * svc.averageServiceTime;

            return (
              <div key={svc.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <h2 className="card-title" style={{ margin: 0 }}>{svc.name}</h2>
                    <span className="badge badge-served">Active</span>
                  </div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: '1.25rem' }}>
                    {svc.description || 'Standard queue service.'}
                  </p>

                  <div style={{ background: '#f8fafc', padding: '0.85rem', borderRadius: '8px', marginBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: '0.35rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Avg. Service Time:</span>
                      <strong>{svc.averageServiceTime} min / person</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: '0.35rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Waiting in Line:</span>
                      <strong style={{ color: waitingCount > 0 ? 'var(--warning)' : 'var(--success)' }}>
                        {waitingCount} {waitingCount === 1 ? 'person' : 'people'}
                      </strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Est. Wait Time:</span>
                      <strong style={{ color: 'var(--primary)' }}>
                        {estWaitTime > 0 ? `~${estWaitTime} mins` : 'Immediate'}
                      </strong>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleTakeToken(svc)}
                  disabled={generatingForId === svc.id}
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                >
                  {generatingForId === svc.id
                    ? 'Generating Token...'
                    : isAuthenticated
                      ? 'Get Queue Token'
                      : 'Sign In to Get Token'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
