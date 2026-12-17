import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Register({ onRegistered }) {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const hasMinLen = password.length >= 6;
  const hasUppercase = /[A-Z]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), password, role }),
      });
      const data = await res.json();
      if (!res.ok || !data.user) {
        throw new Error(data.message || 'Registration failed.');
      }
      onRegistered('Account created! Please log in.');
      navigate('/login');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-heading">
        <h1>
          Create <span>Account</span>
        </h1>
        <p>Sign up with bcrypt password hashing.</p>
      </div>

      <section className="auth-card">
        <form className="form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="reg-name">Full Name</label>
            <input
              id="reg-name"
              type="text"
              className="input"
              placeholder="John Appleseed"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={2}
            />
          </div>

          <div className="field">
            <label htmlFor="reg-email">Email</label>
            <input
              id="reg-email"
              type="email"
              className="input"
              placeholder="johnappleased14@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="reg-password">Password</label>
            <div className="input-wrap">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                className="input has-toggle"
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
              <button
                type="button"
                className="show-btn"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <div className="rule-pills">
              <span className={`rule-pill${hasMinLen ? ' met' : ''}`}>✓ Minimum 6 characters</span>
              <span className={`rule-pill${hasUppercase ? ' met' : ''}`}>✓ 1 uppercase</span>
              <span className={`rule-pill${hasSpecial ? ' met' : ''}`}>✓ At least 1 special character</span>
            </div>
          </div>

          <div className="field">
            <label htmlFor="reg-role">Role (Authorization)</label>
            <select
              id="reg-role"
              className="input"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="user">User (Standard)</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          {error && <span className="error-text">{error}</span>}

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Creating account...' : 'Sign up'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Login</Link>
        </div>
      </section>
    </main>
  );
}
