import React, { useEffect, useState } from 'react';

function formatTimer(sec) {
    let s = Math.max(0, sec);
    let mins = String(Math.floor(s / 60)).padStart(2, '0');
    let rem = String(s % 60).padStart(2, '0');
    return `${mins}:${rem}`;
}

export default function Dashboard({ token, onExpire, onLogout }) {
    const [data, setData] = useState(null);
    const [secondsLeft, setSecondsLeft] = useState(0);
    const [adminState, setAdminState] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        async function loadDashboard() {
            try {
                let res = await fetch('/api/auth/dashboard', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                let body = await res.json();

                if (res.status === 401 || body.authError || body.expired) {
                    onExpire();
                    return;
                }
                if (!res.ok || !body.user) {
                    setError(body.message || 'Failed to load dashboard.');
                    return;
                }
                setData(body);
            } catch (err) {
                console.log(err);
                setError('Failed to load dashboard.');
            }
        }

        loadDashboard();
    }, [token, onExpire]);

    useEffect(() => {
        if (!data?.tokenInfo?.expiresAt) return;

        let tick = () => {
            setSecondsLeft(Math.max(0, Math.floor((data.tokenInfo.expiresAt - Date.now()) / 1000)));
        };
        tick();
        let id = setInterval(tick, 1000);
        return () => clearInterval(id);
    }, [data?.tokenInfo?.expiresAt]);

    async function checkAdminRoute() {
        setAdminState(null);
        try {
            let res = await fetch('/api/auth/admin', {
                headers: { Authorization: `Bearer ${token}` }
            });
            let body = await res.json();

            if (res.status === 401 || body.authError || body.expired) {
                onExpire();
                return;
            }
            setAdminState({ ok: res.ok && Boolean(body.users), body });
        } catch (err) {
            console.log(err);
        }
    }

    if (error) {
        return (
            <main className="dashboard">
                <div className="card">
                    <span className="error-text">{error}</span>
                </div>
            </main>
        );
    }

    if (!data) {
        return (
            <main className="dashboard">
                <div className="card">Loading dashboard...</div>
            </main>
        );
    }

    let { user, tokenInfo } = data;

    return (
        <main className="dashboard">
            <section className="card dash-header">
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <h1>{user.name}</h1>
                        <span className={`badge ${user.role === 'admin' ? 'admin' : ''}`}>{user.role}</span>
                    </div>
                    <p style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>{user.email}</p>
                </div>

                <button type="button" className="btn btn-danger" onClick={onLogout}>
                    Logout
                </button>
            </section>

            <div className="dash-grid">
                <section className="card">
                    <h2>User Information</h2>
                    <div style={{ marginTop: '0.75rem' }}>
                        <div className="info-row">
                            <span className="info-label">Name</span>
                            <span className="info-value">{user.name}</span>
                        </div>
                        <div className="info-row">
                            <span className="info-label">Email</span>
                            <span className="info-value">{user.email}</span>
                        </div>
                        <div className="info-row">
                            <span className="info-label">Role</span>
                            <span className="info-value">{user.role}</span>
                        </div>
                        <div className="info-row">
                            <span className="info-label">User ID</span>
                            <span className="info-value">{user.id}</span>
                        </div>
                        <div className="info-row">
                            <span className="info-label">Joined</span>
                            <span className="info-value">{new Date(user.createdAt).toLocaleString()}</span>
                        </div>
                    </div>
                </section>

                <section className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h2>JWT Token Expiration</h2>
                        <span className="badge active">Active</span>
                    </div>
                    <div className="countdown">{formatTimer(secondsLeft)}</div>
                    <div className="info-row">
                        <span className="info-label">Issued At</span>
                        <span className="info-value">{new Date(tokenInfo.issuedAt).toLocaleString()}</span>
                    </div>
                    <div className="info-row">
                        <span className="info-label">Expires At</span>
                        <span className="info-value">{new Date(tokenInfo.expiresAt).toLocaleString()}</span>
                    </div>
                </section>
            </div>

            <section className="card">
                <div className="dash-header">
                    <div>
                        <h2>Role Authorization</h2>
                        <p style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>
                            Test the admin-only protected route (<code>GET /api/auth/admin</code>).
                        </p>
                    </div>
                    <button type="button" className="btn btn-primary btn-sm" onClick={checkAdminRoute}>
                        Test Admin Access
                    </button>
                </div>

                {adminState && !adminState.ok && (
                    <p className="error-text" style={{ marginTop: '0.9rem' }}>
                        {adminState.body.message || 'Access denied'}
                    </p>
                )}

                {adminState && adminState.ok && (
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                            </tr>
                        </thead>
                        <tbody>
                            {adminState.body.users.map((u) => (
                                <tr key={u.id}>
                                    <td>{u.name}</td>
                                    <td>{u.email}</td>
                                    <td>
                                        <span className={`badge ${u.role === 'admin' ? 'admin' : ''}`}>{u.role}</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </section>
        </main>
    );
}
