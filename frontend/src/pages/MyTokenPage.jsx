import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyTokens, getTokenPosition, cancelToken, getServiceById } from '../api/client';

export default function MyTokenPage() {
  const [myTokens, setMyTokens] = useState([]);
  const [tokenData, setTokenData] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('smartqueue_current_token') || 'null');
    } catch {
      return null;
    }
  });
  const [serviceDetails, setServiceDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);

  const formatTime = (value, fallback = '—') => {
    if (!value) return fallback;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? fallback : date.toLocaleTimeString();
  };

  const fetchTokenDetails = async (idToFetch, silent = false) => {
    if (!idToFetch) return;
    if (!silent) {
      setLoading(true);
      setError('');
    }
    try {
      const res = await getTokenPosition(idToFetch);
      const data = res.data;
      setTokenData(data);
      localStorage.setItem('smartqueue_current_token', JSON.stringify(data));

      if (data.serviceId) {
        try {
          const sRes = await getServiceById(data.serviceId);
          setServiceDetails(sRes.data);
        } catch {
          // Non-critical
        }
      }
    } catch (err) {
      if (!silent) {
        setError(err.response?.data?.message || 'Unable to load token details.');
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  };

  const loadMyTokens = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getMyTokens();
      const list = res.data;
      setMyTokens(list);

      const stored = JSON.parse(localStorage.getItem('smartqueue_current_token') || 'null');
      const matched =
        (stored?.id && list.find((t) => t.id === stored.id)) ||
        list.find((t) => t.status === 'WAITING' || t.status === 'CALLED') ||
        list[0] ||
        null;

      if (matched) {
        await fetchTokenDetails(matched.id, true);
      } else {
        setTokenData(null);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to fetch your tokens.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMyTokens();
  }, []);

  // Poll every 5 seconds while token is WAITING or CALLED
  useEffect(() => {
    if (!autoRefresh || !tokenData?.id) return;
    if (tokenData.status !== 'WAITING' && tokenData.status !== 'CALLED') return;

    const interval = setInterval(() => {
      fetchTokenDetails(tokenData.id, true);
    }, 5000);
    return () => clearInterval(interval);
  }, [autoRefresh, tokenData?.id, tokenData?.status]);

  const handleCancel = async () => {
    if (!tokenData?.id) return;
    if (!window.confirm(`Are you sure you want to cancel Token ${tokenData.tokenNumber}?`)) return;

    setCancelling(true);
    setError('');
    setSuccessMsg('');
    try {
      const res = await cancelToken(tokenData.id);
      setTokenData(res.data);
      localStorage.setItem('smartqueue_current_token', JSON.stringify(res.data));
      setSuccessMsg(`Token ${res.data.tokenNumber} has been cancelled.`);
      loadMyTokens();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not cancel token.');
    } finally {
      setCancelling(false);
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

  const position = tokenData?.queuePosition || 0;
  const avgTime = serviceDetails?.averageServiceTime || 5;
  const estimatedWaitMinutes = position > 0 ? (position - 1) * avgTime : 0;

  return (
    <div style={{ maxWidth: '750px', margin: '0 auto' }}>
      <div className="page-header" style={{ textAlign: 'center' }}>
        <h1 className="page-title">My Queue Token</h1>
        <p className="page-subtitle">Track your live place in line and estimated wait time</p>
      </div>

      {/* Token Switcher if user has multiple tokens */}
      {myTokens.length > 1 && (
        <div className="card" style={{ marginBottom: '1.5rem', padding: '1rem 1.25rem' }}>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <label htmlFor="selectMyToken" style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
              Select Token:
            </label>
            <select
              id="selectMyToken"
              className="form-select"
              style={{ flex: 1 }}
              value={tokenData?.id || ''}
              onChange={(e) => fetchTokenDetails(Number(e.target.value), false)}
            >
              {myTokens.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.tokenNumber} &mdash; {t.serviceName} ({t.status})
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {error && <div className="alert alert-danger">{error}</div>}
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      {loading && !tokenData ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
          Loading your queue token...
        </div>
      ) : tokenData ? (
        <div>
          <div className="token-card">
            <div style={{ display: 'inline-block', marginBottom: '0.5rem' }}>
              <span className={`badge ${getBadgeClass(tokenData.status)}`} style={{ fontSize: '0.9rem', padding: '0.4rem 1rem' }}>
                Status: {tokenData.status}
              </span>
            </div>

            <div className="token-number">{tokenData.tokenNumber}</div>

            <p style={{ fontSize: '1.15rem', color: 'var(--text-main)', fontWeight: 600 }}>
              {tokenData.serviceName || 'General Service'} Counter
            </p>

            {tokenData.userName && (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                Issued to: <strong>{tokenData.userName}</strong>
              </p>
            )}

            {tokenData.status === 'CALLED' && (
              <div className="alert alert-info" style={{ marginTop: '1.5rem', marginBottom: 0, justifyContent: 'center' }}>
                🔔 <strong>It's your turn! Please proceed to the {tokenData.serviceName} counter immediately.</strong>
              </div>
            )}

            <div className="token-meta">
              <div className="token-meta-item">
                <div className="token-meta-label">Position in Line</div>
                <div className="token-meta-value">
                  {tokenData.status === 'WAITING'
                    ? (position === 1 ? 'Next Up! (#1)' : `#${position}`)
                    : '—'}
                </div>
              </div>

              <div className="token-meta-item">
                <div className="token-meta-label">Est. Wait Time</div>
                <div className="token-meta-value" style={{ color: 'var(--accent)' }}>
                  {tokenData.status === 'WAITING'
                    ? (position === 1 ? 'Under 1 min' : `~${estimatedWaitMinutes} mins`)
                    : '—'}
                </div>
              </div>

              <div className="token-meta-item">
                <div className="token-meta-label">Counter Time</div>
                <div className="token-meta-value" style={{ color: 'var(--text-main)' }}>
                  ~{avgTime} m/person
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Token Timeline & Actions</h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Created At:</span>
                <div>{formatTime(tokenData.createdAt)}</div>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Called At:</span>
                <div>{formatTime(tokenData.calledAt, 'Not called yet')}</div>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Served At:</span>
                <div>{formatTime(tokenData.servedAt, 'Not served yet')}</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <button onClick={() => fetchTokenDetails(tokenData.id, false)} className="btn btn-secondary" disabled={loading}>
                  🔄 Refresh Status
                </button>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.88rem', color: 'var(--text-muted)', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={autoRefresh}
                    onChange={(e) => setAutoRefresh(e.target.checked)}
                  />
                  Auto-refresh (5s)
                </label>
              </div>

              {tokenData.status === 'WAITING' && (
                <button onClick={handleCancel} className="btn btn-danger" disabled={cancelling}>
                  {cancelling ? 'Cancelling...' : 'Cancel Token'}
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🎫</div>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>No Tokens Yet</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Choose an available service to generate your first queue token.
          </p>
          <Link to="/services" className="btn btn-primary">
            Explore Services &rarr;
          </Link>
        </div>
      )}
    </div>
  );
}
