import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const navigate = useNavigate();
  const { user, isAuthenticated, hasRole, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="nav-container">
        <NavLink to="/" className="brand">
          <div className="brand-icon">Q</div>
          <span>SmartQueue</span>
        </NavLink>

        <nav>
          <ul className="nav-links">
            <li>
              <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
                Home
              </NavLink>
            </li>
            <li>
              <NavLink to="/services" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Services
              </NavLink>
            </li>

            {!isAuthenticated && (
              <>
                <li>
                  <NavLink to="/register" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                    Register
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/login" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                    Login
                  </NavLink>
                </li>
              </>
            )}

            {isAuthenticated && hasRole('CUSTOMER', 'ADMIN') && (
              <>
                <li>
                  <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                    Dashboard
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/my-token" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                    My Token
                  </NavLink>
                </li>
              </>
            )}

            {isAuthenticated && hasRole('STAFF', 'ADMIN') && (
              <li>
                <NavLink to="/staff" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  Staff Desk
                </NavLink>
              </li>
            )}

            {isAuthenticated && hasRole('ADMIN') && (
              <li>
                <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  Admin Desk
                </NavLink>
              </li>
            )}

            {isAuthenticated && (
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginLeft: '0.35rem' }}>
                <span
                  className="badge badge-called"
                  style={{ textTransform: 'none', fontSize: '0.78rem' }}
                  title={`Signed in as ${user.email} (${user.role})`}
                >
                  {user.fullName?.split(' ')[0]} &bull; {user.role}
                </span>
                <button
                  onClick={handleLogout}
                  className="nav-link"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)' }}
                >
                  Logout
                </button>
              </li>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
}
