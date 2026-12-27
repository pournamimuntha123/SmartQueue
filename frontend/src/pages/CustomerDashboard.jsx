import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getActiveServices, generateToken, getMyTokens, cancelToken } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function CustomerDashboard() {
  const { user } = useAuth();

  const [myTokens, setMyTokens] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generatingForId, setGeneratingForId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const formatTime = (value, fallback = '—') => {
    if (!value) return fallback;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? fallback : date.toLocaleTimeString();
  };

  const loadDashboardData = async (silent = false) => {
    if (!silent) {
      setLoading(true);
      setError('');
    }
    try {
      const [svcRes, tokRes] = await Promise.all([getActiveServices(), getMyTokens()]);
      setServices(svcRes.data);
      setMyTokens(tokRes.data);

      // Keep latest active token synced for MyTokenPage
      const active = tokRes.data.find((t) => t.status === 'WAITING' || t.status === 'CALLED');
      if (active) {
        localStorage.setItem('smartqueue_current_token', JSON.stringify(active));
      }
    } catch (err) {
      if (!silent) {
        setError(err.response?.data?.message || 'Unable to load dashboard data from backend.');
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    loadDashboardData(false);
  }, []);

  // Poll every 5 seconds while customer has an active WAITING or CALLED token
  const hasActiveToken = myTokens.some((t) => t.status === 'WAITING' || t.status === 'CALLED');
  useEffect(() => {
    if (!hasActiveToken) return;
    const interval = setInterval(() => loadDashboardData(true), 5000);
    return () => clearInterval(interval);
  }, [hasActiveToken]);

  const handleTakeToken = async (service) => {
    setGeneratingForId(service.id);
    setError('');
    setMessage('');
    try {
      const res = await generateToken(service.id);
      localStorage.setItem('smartqueue_current_token', JSON.stringify(res.data));
      setMessage(`Generated Token ${res.data.tokenNumber} for ${service.name}!`);
      await loadDashboardData(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate token.');
    } finally {
      setGeneratingForId(null);
    }
  };

  const handleCancelToken = async (token) => {
    if (!window.confirm(`Are you sure you want to cancel Token ${token.tokenNumber}?`)) return;
    setCancellingId(token.id);
    setError('');
    setMessage('');
    try {
      const res = await cancelToken(token.id);
      setMessage(`Token ${res.data.tokenNumber} has been cancelled.`);
      await loadDashboardData(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to cancel token.');
    } finally {
      setCancellingId(null);
    }
  };

  const getBadgeClass = (status) => {
    switch (status) {
      case 'WAITING': return 'badge-waiting';
      case 'CALLED': return 'badge-called';
      case 'SERVED': return 'badge-served';
      case 'CANCELLED': return 'badge-cancelled';
      default: return '';
    }
  };

  const activeTokens = myTokens.filter((t) => t.status === 'WAITING' || t.status === 'CALLED');
  const serviceMap = Object.fromEntries(services.map((s) => [s.id, s]));

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Customer Dashboard</h1>
          <p className="page-subtitle">
            Welcome, <strong>{user?.fullName}</strong> ({user?.email})
          </p>
        </div>

        <button onClick={() => loadDashboardData(false)} className="btn btn-secondary">
          🔄 Refresh
        </button>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {/* Active Tokens Section */}
      {activeTokens.length > 0 ? (
        <div style={{ display: 'grid', gap: '1.25rem', marginBottom: '2.5rem' }}>
          {activeTokens.map((token) => {
            const svc = serviceMap[token.serviceId];
            const avgTime = svc?.averageServiceTime || 5;
            const pos = token.queuePosition || 0;
            const estWait = pos > 0 ? (pos - 1) * avgTime : 0;

            return (
              <div
                key={token.id}
                className="card"
                style={{
                  border: '2px solid var(--primary-border)',
                  background: 'linear-gradient(180deg, #ffffff 0%, var(--primary-light) 100%)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                  <div>
                    <span className={`badge ${getBadgeClass(token.status)}`} style={{ marginBottom: '0.5rem' }}>
                      Status: {token.status}
                    </span>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                      Active Queue Token
                    </div>
                    <div className="token-number" style={{ margin: '0.25rem 0', textAlign: 'left' }}>
                      {token.tokenNumber}
                    </div>
                    <p style={{ fontSize: '1.05rem', color: 'var(--text-main)', fontWeight: 600 }}>
                      {token.serviceName} Counter
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <div style={{ background: '#ffffff', padding: '0.85rem 1.25rem', borderRadius: '10px', border: '1px solid var(--border)', textAlign: 'center', minWidth: '130px' }}>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Queue Position</div>
                      <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--primary)' }}>
                        {token.status === 'WAITING' ? (pos === 1 ? '#1 (Next)' : `#${pos}`) : '—'}
                      </div>
                    </div>

                    <div style={{ background: '#ffffff', padding: '0.85rem 1.25rem', borderRadius: '10px', border: '1px solid var(--border)', textAlign: 'center', minWidth: '130px' }}>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Est. Wait Time</div>
                      <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--accent)' }}>
                        {token.status === 'WAITING' ? (pos === 1 ? '< 1 min' : `~${estWait} mins`) : 'Now'}
                      </div>
                    </div>
                  </div>
                </div>

                {token.status === 'CALLED' && (
                  <div className="alert alert-info" style={{ marginTop: '1.25rem', marginBottom: 0 }}>
                    🔔 <strong>It's your turn! Please proceed to the {token.serviceName} counter immediately.</strong>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.25rem', borderTop: '1px solid var(--primary-border)', paddingTop: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Issued: {formatTime(token.createdAt)}
                  </span>

                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <Link
                      to="/my-token"
                      onClick={() => localStorage.setItem('smartqueue_current_token', JSON.stringify(token))}
                      className="btn btn-secondary"
                    >
                      Live Tracker
                    </Link>
                    {token.status === 'WAITING' && (
                      <button
                        onClick={() => handleCancelToken(token)}
                        disabled={cancellingId === token.id}
                        className="btn btn-danger"
                      >
                        {cancellingId === token.id ? 'Cancelling...' : 'Cancel Token'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card" style={{ marginBottom: '2.5rem', textAlign: 'center', padding: '2rem' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }}>You have no active queue token right now.</p>
          <p style={{ fontWeight: 600 }}>Pick any service counter below to join the queue.</p>
        </div>
      )}

      {/* Available Services Grid */}
      <div style={{ marginBottom: '2.5rem' }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '1rem' }}>
          Available Service Counters
        </h2>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
            Loading available services...
          </div>
        ) : services.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
            <p style={{ color: 'var(--text-muted)' }}>No active services available at this time.</p>
          </div>
        ) : (
          <div className="grid-3">
            {services.map((svc) => {
              const waitingCount = svc.waitingCount || 0;
              const estWaitTime = waitingCount * svc.averageServiceTime;
              const alreadyInQueue = activeTokens.some((t) => t.serviceId === svc.id);

              return (
                <div key={svc.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <h3 className="card-title" style={{ margin: 0 }}>{svc.name}</h3>
                      <span className="badge badge-served">Active</span>
                    </div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: '1rem' }}>
                      {svc.description || 'Standard counter service.'}
                    </p>

                    <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '8px', marginBottom: '1.25rem', fontSize: '0.88rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                        <span style={{ color: 'var(--text-muted)' }}>Average Service Time:</span>
                        <strong>~{svc.averageServiceTime} mins</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                        <span style={{ color: 'var(--text-muted)' }}>Waiting in Line:</span>
                        <strong style={{ color: waitingCount > 0 ? 'var(--warning)' : 'var(--success)' }}>
                          {waitingCount} {waitingCount === 1 ? 'person' : 'people'}
                        </strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'var(--text-muted)' }}>Est. Wait Time:</span>
                        <strong style={{ color: 'var(--primary)' }}>
                          {estWaitTime > 0 ? `~${estWaitTime} mins` : 'Immediate'}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleTakeToken(svc)}
                    disabled={generatingForId === svc.id || alreadyInQueue}
                    className="btn btn-primary"
                    style={{ width: '100%' }}
                  >
                    {alreadyInQueue
                      ? 'Already in Queue'
                      : generatingForId === svc.id
                        ? 'Generating...'
                        : 'Get Queue Token'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Token History */}
      {myTokens.length > 0 && (
        <div className="card">
          <h2 className="card-title" style={{ marginBottom: '1rem' }}>My Token History</h2>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Token #</th>
                  <th>Service</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Called</th>
                  <th>Served</th>
                </tr>
              </thead>
              <tbody>
                {myTokens.map((t) => (
                  <tr key={t.id}>
                    <td><strong style={{ color: 'var(--primary)' }}>{t.tokenNumber}</strong></td>
                    <td>{t.serviceName}</td>
                    <td><span className={`badge ${getBadgeClass(t.status)}`}>{t.status}</span></td>
                    <td>{formatTime(t.createdAt)}</td>
                    <td>{formatTime(t.calledAt)}</td>
                    <td>{formatTime(t.servedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
