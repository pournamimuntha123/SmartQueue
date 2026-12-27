import React, { useState, useEffect } from 'react';
import {
  getActiveServices,
  getWaitingTokens,
  getCurrentlyServing,
  callNextCustomer,
  markTokenServed,
  cancelToken
} from '../api/client';

export default function StaffDashboard() {
  const [services, setServices] = useState([]);
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [waitingTokens, setWaitingTokens] = useState([]);
  const [currentlyServing, setCurrentlyServing] = useState(null);

  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);

  const formatTime = (value, fallback = '—') => {
    if (!value) return fallback;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? fallback : date.toLocaleTimeString();
  };

  const loadServices = async () => {
    try {
      const res = await getActiveServices();
      setServices(res.data);
      if (res.data.length > 0 && !selectedServiceId) {
        setSelectedServiceId(String(res.data[0].id));
      }
    } catch {
      setError('Unable to load service counters from the backend.');
    }
  };

  // Load both waiting tokens and the currently CALLED token directly from backend
  const loadCounterState = async (serviceId, silent = false) => {
    if (!serviceId) return;
    if (!silent) {
      setLoading(true);
    }
    try {
      const [waitingRes, servingRes] = await Promise.all([
        getWaitingTokens(serviceId),
        getCurrentlyServing(serviceId),
      ]);
      setWaitingTokens(waitingRes.data);
      setCurrentlyServing(servingRes.status === 204 ? null : (servingRes.data || null));
    } catch (err) {
      if (!silent) {
        setError(err.response?.data?.message || 'Failed to load counter queue.');
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  useEffect(() => {
    if (selectedServiceId) {
      loadCounterState(selectedServiceId, false);
    }
  }, [selectedServiceId]);

  useEffect(() => {
    if (!autoRefresh || !selectedServiceId) return;
    const interval = setInterval(() => {
      loadCounterState(selectedServiceId, true);
    }, 5000);
    return () => clearInterval(interval);
  }, [autoRefresh, selectedServiceId]);

  const handleCallNext = async () => {
    if (!selectedServiceId) return;
    setActionLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await callNextCustomer(selectedServiceId);
      setCurrentlyServing(res.data);
      setSuccess(`Now Calling: ${res.data.tokenNumber} (${res.data.userName || 'Customer'})`);
      await loadCounterState(selectedServiceId, true);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to call next customer.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleMarkServed = async () => {
    if (!currentlyServing?.id) return;
    setActionLoading(true);
    setError('');
    setSuccess('');
    try {
      await markTokenServed(currentlyServing.id);
      setSuccess(`Token ${currentlyServing.tokenNumber} marked as SERVED! Counter is ready.`);
      setCurrentlyServing(null);
      await loadCounterState(selectedServiceId, true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to mark token as served.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelToken = async (token, label = 'waiting token') => {
    if (!window.confirm(`Cancel ${label} ${token.tokenNumber}?`)) return;
    setActionLoading(true);
    setError('');
    setSuccess('');
    try {
      await cancelToken(token.id);
      setSuccess(`Token ${token.tokenNumber} cancelled.`);
      await loadCounterState(selectedServiceId, true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel token.');
    } finally {
      setActionLoading(false);
    }
  };

  const selectedService = services.find((s) => String(s.id) === String(selectedServiceId));

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Staff Counter Dashboard</h1>
          <p className="page-subtitle">Call customers in FIFO order, mark service complete, and manage waiting lines</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.88rem', color: 'var(--text-muted)', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
            />
            Auto-refresh (5s)
          </label>
          <button onClick={() => loadCounterState(selectedServiceId, false)} className="btn btn-secondary">
            🔄 Refresh
          </button>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="grid-2" style={{ marginBottom: '2rem' }}>
        {/* Counter Selection & Call Control */}
        <div className="card">
          <h2 className="card-title">Counter Station</h2>
          <div className="form-group" style={{ marginTop: '1rem' }}>
            <label className="form-label" htmlFor="staffServiceSelect">Active Service Counter</label>
            <select
              id="staffServiceSelect"
              className="form-select"
              value={selectedServiceId}
              onChange={(e) => {
                setSelectedServiceId(e.target.value);
                setError('');
                setSuccess('');
              }}
            >
              {services.map((svc) => (
                <option key={svc.id} value={svc.id}>
                  {svc.name} (~{svc.averageServiceTime} min/person)
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', background: '#f8fafc', padding: '0.85rem', borderRadius: '8px', fontSize: '0.92rem', marginBottom: '1.25rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>Waiting Customers:</span>
            <strong style={{ color: waitingTokens.length > 0 ? 'var(--primary)' : 'var(--success)' }}>
              {waitingTokens.length} in queue
            </strong>
          </div>

          <button
            onClick={handleCallNext}
            disabled={actionLoading || waitingTokens.length === 0 || Boolean(currentlyServing)}
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.85rem', fontSize: '1.05rem' }}
          >
            {currentlyServing
              ? `Finish ${currentlyServing.tokenNumber} First`
              : actionLoading
                ? 'Calling...'
                : '📢 Call Next Customer'}
          </button>

          {waitingTokens.length === 0 && !currentlyServing && (
            <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
              No customers currently waiting at this counter.
            </p>
          )}
        </div>

        {/* Currently Serving Display */}
        <div className="card" style={{ border: currentlyServing ? '2px solid var(--accent)' : '1px solid var(--border)', textAlign: 'center' }}>
          <h2 className="card-title">Currently Serving</h2>
          {currentlyServing ? (
            <div style={{ padding: '0.5rem 0' }}>
              <span className="badge badge-called" style={{ marginBottom: '0.5rem' }}>Status: CALLED</span>
              <div className="token-number" style={{ fontSize: '3.75rem', margin: '0.25rem 0' }}>
                {currentlyServing.tokenNumber}
              </div>

              <p style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.25rem' }}>
                {currentlyServing.userName || `Customer #${currentlyServing.userId}`}
              </p>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                Called at: {formatTime(currentlyServing.calledAt)}
              </p>

              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button
                  onClick={handleMarkServed}
                  disabled={actionLoading}
                  className="btn btn-success"
                  style={{ flex: 2, padding: '0.8rem', fontSize: '1rem' }}
                >
                  ✅ Mark as Served
                </button>
                <button
                  onClick={() => handleCancelToken(currentlyServing, 'called token (No-Show)')}
                  disabled={actionLoading}
                  className="btn btn-danger"
                  style={{ flex: 1, padding: '0.8rem' }}
                >
                  No-Show
                </button>
              </div>
            </div>
          ) : (
            <div style={{ padding: '2.5rem 1rem', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>☕</div>
              <p style={{ fontWeight: 600 }}>Counter is Ready</p>
              <p style={{ fontSize: '0.88rem' }}>Click "Call Next Customer" when you are ready to serve.</p>
            </div>
          )}
        </div>
      </div>

      {/* Live Waiting Queue Table */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <h2 className="card-title" style={{ margin: 0 }}>
            Live Waiting Queue &bull; {selectedService?.name || 'Counter'}
          </h2>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            <strong>{waitingTokens.length}</strong> waiting in line
          </span>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
            Loading queue...
          </div>
        ) : waitingTokens.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
            Queue is clear. No waiting customers! 🎉
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Position</th>
                  <th>Token #</th>
                  <th>Customer Name</th>
                  <th>Waiting Since</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {waitingTokens.map((t, idx) => {
                  const pos = t.queuePosition || idx + 1;
                  return (
                    <tr key={t.id}>
                      <td>
                        <strong style={{ color: pos === 1 ? 'var(--primary)' : 'inherit' }}>
                          #{pos} {pos === 1 && '(Next)'}
                        </strong>
                      </td>
                      <td>
                        <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '1.1rem' }}>
                          {t.tokenNumber}
                        </span>
                      </td>
                      <td>{t.userName || `Customer #${t.userId}`}</td>
                      <td>{formatTime(t.createdAt)}</td>
                      <td>
                        <span className="badge badge-waiting">{t.status}</span>
                      </td>
                      <td>
                        <button
                          onClick={() => handleCancelToken(t)}
                          className="btn btn-danger"
                          style={{ padding: '0.3rem 0.65rem', fontSize: '0.8rem' }}
                        >
                          Cancel
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
