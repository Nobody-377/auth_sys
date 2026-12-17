import React, { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';

const TOKEN_KEY = 'auth_token';

function parseJwt(token) {
  try {
    const payload = token.split('.')[1];
    return JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
  } catch {
    return null;
  }
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [notice, setNotice] = useState(null);

  const handleLogout = useCallback((msg = 'You have been logged out.', type = 'success') => {
    const current = localStorage.getItem(TOKEN_KEY);
    if (current) {
      fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${current}` },
      }).catch(() => {});
    }
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    if (msg) setNotice({ type, text: msg });
  }, []);

  const handleAuthSuccess = (newToken) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    setToken(newToken);
    setNotice(null);
  };

  useEffect(() => {
    if (!token) return undefined;
    const decoded = parseJwt(token);
    if (!decoded?.exp) {
      handleLogout('Invalid session. Please log in again.', 'warning');
      return undefined;
    }

    const msLeft = decoded.exp * 1000 - Date.now();
    if (msLeft <= 0) {
      handleLogout('Session expired. Please log in again.', 'warning');
      return undefined;
    }

    const timer = setTimeout(() => {
      handleLogout('Session expired. Please log in again.', 'warning');
    }, msLeft);

    return () => clearTimeout(timer);
  }, [token, handleLogout]);

  const currentUser = token ? parseJwt(token) : null;

  return (
    <BrowserRouter>
      <div className="app-shell">
        <header className="navbar">
          <div className="navbar-inner">
            <Link to={token ? '/dashboard' : '/login'} className="brand">
              <svg width="26" height="18" viewBox="0 0 28 18" fill="none" aria-hidden="true">
                <defs>
                  <linearGradient id="arch" x1="0" y1="16" x2="28" y2="4" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#EF5B3A" />
                    <stop offset="100%" stopColor="#F6B73C" />
                  </linearGradient>
                </defs>
                <path
                  d="M3 15C3 8.925 7.925 4 14 4C20.075 4 25 8.925 25 15"
                  stroke="url(#arch)"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>
              <span>authapp</span>
            </Link>

            <nav className="nav-actions">
              {token ? (
                <>
                  <span className={`badge ${currentUser?.role === 'admin' ? 'admin' : ''}`}>
                    {currentUser?.role || 'user'}
                  </span>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleLogout()}>
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <NavLink to="/login" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                    Login
                  </NavLink>
                  <NavLink to="/register" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                    Sign up
                  </NavLink>
                </>
              )}
            </nav>
          </div>
        </header>

        <Routes>
          <Route
            path="/login"
            element={
              token ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <Login onLogin={handleAuthSuccess} notice={notice} clearNotice={() => setNotice(null)} />
              )
            }
          />
          <Route
            path="/register"
            element={
              token ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <Register onRegistered={(text) => setNotice({ type: 'success', text })} />
              )
            }
          />
          <Route
            path="/dashboard"
            element={
              token ? (
                <Dashboard
                  token={token}
                  onExpire={() => handleLogout('Session expired. Please log in again.', 'warning')}
                  onLogout={() => handleLogout()}
                />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route path="*" element={<Navigate to={token ? '/dashboard' : '/login'} replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
