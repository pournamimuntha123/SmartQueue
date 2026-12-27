import React, { useState, useEffect } from 'react';
import {
  getAdminStats,
  getAdminUsers,
  createService,
  updateService,
  toggleServiceStatus,
  createAdminUser
} from '../api/client';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingService, setSavingService] = useState(false);
  const [savingUser, setSavingUser] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Service create / edit form
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [serviceForm, setServiceForm] = useState({
    name: '',
    description: '',
    averageServiceTime: 5,
    active: true,
  });

  // User create form
  const [showUserForm, setShowUserForm] = useState(false);
  const [userForm, setUserForm] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'STAFF',
  });

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, usersRes] = await Promise.all([getAdminStats(), getAdminUsers()]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load admin analytics from the backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openNewServiceForm = () => {
    setEditingServiceId(null);
    setServiceForm({ name: '', description: '', averageServiceTime: 5, active: true });
    setShowServiceForm((prev) => !prev);
  };

  const openEditServiceForm = (svc) => {
    setEditingServiceId(svc.id);
    setServiceForm({
      name: svc.name,
      description: svc.description || '',
      averageServiceTime: svc.averageServiceTime,
      active: Boolean(svc.active),
    });
    setShowServiceForm(true);
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    if (!serviceForm.name.trim()) {
      setError('Service name is required.');
      return;
    }

    setSavingService(true);
    setError('');
    setSuccess('');
    try {
      const payload = {
        name: serviceForm.name.trim(),
        description: serviceForm.description.trim(),
        averageServiceTime: Number(serviceForm.averageServiceTime),
        active: serviceForm.active,
      };

      if (editingServiceId) {
        const res = await updateService(editingServiceId, payload);
        setSuccess(`Service "${res.data.name}" updated!`);
      } else {
        const res = await createService(payload);
        setSuccess(`Service "${res.data.name}" created!`);
      }

      setShowServiceForm(false);
      setEditingServiceId(null);
      setServiceForm({ name: '', description: '', averageServiceTime: 5, active: true });
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save service.');
    } finally {
      setSavingService(false);
    }
  };

  const handleToggleService = async (svc) => {
    setError('');
    setSuccess('');
    try {
      const res = await toggleServiceStatus(svc.id);
      setSuccess(`Service "${res.data.name}" is now ${res.data.active ? 'Active' : 'Inactive'}.`);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update service status.');
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!userForm.fullName.trim() || !userForm.email.trim() || userForm.password.length < 6) {
      setError('Name, valid email, and password (min 6 chars) are required.');
      return;
    }
    setSavingUser(true);
    setError('');
    setSuccess('');
    try {
      const res = await createAdminUser({
        fullName: userForm.fullName.trim(),
        email: userForm.email.trim(),
        password: userForm.password,
        role: userForm.role,
      });
      setSuccess(`Created ${res.data.role} account for ${res.data.fullName}!`);
      setUserForm({ fullName: '', email: '', password: '', role: 'STAFF' });
      setShowUserForm(false);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create user account.');
    } finally {
      setSavingUser(false);
    }
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Admin Management Dashboard</h1>
          <p className="page-subtitle">Real-time queue analytics, service configuration, and staff account management</p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button onClick={openNewServiceForm} className="btn btn-primary">
            {showServiceForm && !editingServiceId ? 'Close Form' : '➕ Add Service'}
          </button>
          <button onClick={() => setShowUserForm(!showUserForm)} className="btn btn-secondary">
            {showUserForm ? 'Close User Form' : '👤 Add Staff / User'}
          </button>
          <button onClick={loadData} className="btn btn-secondary">
            🔄 Refresh
          </button>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* High-Level Statistics Cards */}
      <div className="grid-3" style={{ marginBottom: '2rem' }}>
        <div className="card" style={{ borderLeft: '4px solid var(--primary)' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
            Services (Active / Total)
          </div>
          <div style={{ fontSize: '2.35rem', fontWeight: 800, color: 'var(--primary)', margin: '0.25rem 0' }}>
            {stats?.activeServices ?? 0} <span style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>/ {stats?.totalServices ?? 0}</span>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Avg service time: ~{stats?.averageServiceTimeMinutes ?? 0} mins
          </p>
        </div>

        <div className="card" style={{ borderLeft: '4px solid var(--warning)' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
            Live Queue Load
          </div>
          <div style={{ fontSize: '2.35rem', fontWeight: 800, color: 'var(--warning)', margin: '0.25rem 0' }}>
            {stats?.totalWaiting ?? 0} <span style={{ fontSize: '1.1rem' }}>waiting</span>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Currently called at desks: <strong>{stats?.totalCalled ?? 0}</strong>
          </p>
        </div>

        <div className="card" style={{ borderLeft: '4px solid var(--success)' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
            Completed & Accounts
          </div>
          <div style={{ fontSize: '2.35rem', fontWeight: 800, color: 'var(--success)', margin: '0.25rem 0' }}>
            {stats?.totalServed ?? 0} <span style={{ fontSize: '1.1rem' }}>served</span>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            {stats?.totalCustomers ?? 0} customers &bull; {stats?.totalStaff ?? 0} staff &bull; {stats?.totalCancelled ?? 0} cancelled
          </p>
        </div>
      </div>

      {/* Add / Edit Service Form */}
      {showServiceForm && (
        <div className="card" style={{ marginBottom: '2rem', border: '2px solid var(--primary-border)', background: 'var(--primary-light)' }}>
          <h2 className="card-title" style={{ marginBottom: '1rem' }}>
            {editingServiceId ? 'Edit Queue Service' : 'Add New Queue Service'}
          </h2>
          <form onSubmit={handleSaveService} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'flex-end' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" htmlFor="adminSvcName">Service Name *</label>
              <input
                id="adminSvcName"
                type="text"
                className="form-input"
                placeholder="e.g. Account Opening"
                value={serviceForm.name}
                onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                required
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" htmlFor="adminSvcDesc">Description</label>
              <input
                id="adminSvcDesc"
                type="text"
                className="form-input"
                placeholder="Short description"
                value={serviceForm.description}
                onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" htmlFor="adminSvcTime">Avg Time (mins) *</label>
              <input
                id="adminSvcTime"
                type="number"
                min="1"
                className="form-input"
                value={serviceForm.averageServiceTime}
                onChange={(e) => setServiceForm({ ...serviceForm, averageServiceTime: e.target.value })}
                required
              />
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="submit" className="btn btn-primary" style={{ height: '42px', flex: 1 }} disabled={savingService}>
                {savingService ? 'Saving...' : editingServiceId ? 'Update' : 'Save Service'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ height: '42px' }}
                onClick={() => {
                  setShowServiceForm(false);
                  setEditingServiceId(null);
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add User / Staff Form */}
      {showUserForm && (
        <div className="card" style={{ marginBottom: '2rem', border: '2px solid var(--primary-border)', background: 'var(--primary-light)' }}>
          <h2 className="card-title" style={{ marginBottom: '1rem' }}>Create Staff / Admin / Customer Account</h2>
          <form onSubmit={handleCreateUser} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '1rem', alignItems: 'flex-end' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" htmlFor="newUserName">Full Name *</label>
              <input
                id="newUserName"
                type="text"
                className="form-input"
                placeholder="e.g. Jane Staff"
                value={userForm.fullName}
                onChange={(e) => setUserForm({ ...userForm, fullName: e.target.value })}
                required
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" htmlFor="newUserEmail">Email *</label>
              <input
                id="newUserEmail"
                type="email"
                className="form-input"
                placeholder="e.g. jane@smartqueue.local"
                value={userForm.email}
                onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                required
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" htmlFor="newUserPassword">Password *</label>
              <input
                id="newUserPassword"
                type="password"
                className="form-input"
                placeholder="Min 6 characters"
                value={userForm.password}
                onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                required
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" htmlFor="newUserRole">Role *</label>
              <select
                id="newUserRole"
                className="form-select"
                value={userForm.role}
                onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
              >
                <option value="STAFF">STAFF</option>
                <option value="ADMIN">ADMIN</option>
                <option value="CUSTOMER">CUSTOMER</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary" style={{ height: '42px' }} disabled={savingUser}>
              {savingUser ? 'Creating...' : 'Create Account'}
            </button>
          </form>
        </div>
      )}

      {/* Services Analytics Table */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 className="card-title" style={{ margin: 0 }}>Services & Queue Statistics</h2>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            All active & inactive counters
          </span>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
            Loading statistics...
          </div>
        ) : !stats?.services?.length ? (
          <div style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
            No queue services configured yet. Click "Add Service" above to create one.
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Avg Time</th>
                  <th>Waiting</th>
                  <th>Called</th>
                  <th>Served</th>
                  <th>Est. Wait</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {stats.services.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <strong>{s.name}</strong>
                      {s.description && (
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{s.description}</div>
                      )}
                    </td>
                    <td>{s.averageServiceTime}m</td>
                    <td>
                      <strong style={{ color: s.waitingCount > 0 ? 'var(--warning)' : 'var(--success)' }}>
                        {s.waitingCount}
                      </strong>
                    </td>
                    <td>{s.calledCount}</td>
                    <td>{s.servedCount}</td>
                    <td>{s.estimatedWaitMinutes > 0 ? `~${s.estimatedWaitMinutes}m` : 'No wait'}</td>
                    <td>
                      <span className={`badge ${s.active ? 'badge-served' : 'badge-cancelled'}`}>
                        {s.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button
                          onClick={() => openEditServiceForm(s)}
                          className="btn btn-secondary"
                          style={{ padding: '0.28rem 0.6rem', fontSize: '0.8rem' }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleToggleService(s)}
                          className={`btn ${s.active ? 'btn-danger' : 'btn-success'}`}
                          style={{ padding: '0.28rem 0.6rem', fontSize: '0.8rem' }}
                        >
                          {s.active ? 'Disable' : 'Enable'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Registered Users & Staff Table */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 className="card-title" style={{ margin: 0 }}>Registered Users & Staff</h2>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Total accounts: <strong>{users.length}</strong>
          </span>
        </div>

        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Full Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>#{u.id}</td>
                  <td><strong>{u.fullName}</strong></td>
                  <td>{u.email}</td>
                  <td>
                    <span className={`badge ${u.role === 'ADMIN' ? 'badge-cancelled' : u.role === 'STAFF' ? 'badge-called' : 'badge-served'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td>{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
