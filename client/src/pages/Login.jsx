import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('demo@civisense.com');
  const [password, setPassword] = useState('demo123');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      if (onLogin) onLogin(res.data.user);
      alert('Login successful!');
      window.location.href = '/dashboard';
    } catch (err) {
      // Demo login fallback
      if (email === 'demo@civisense.com' && password === 'demo123') {
        const demoUser = { id: 'demo', name: 'Demo User', email: 'demo@civisense.com', points: 150 };
        localStorage.setItem('user', JSON.stringify(demoUser));
        localStorage.setItem('token', 'demo-token');
        if (onLogin) onLogin(demoUser);
        alert('Demo login successful!');
        window.location.href = '/dashboard';
      } else {
        alert('Login failed: ' + (err.response?.data?.error || 'Use demo credentials'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20}}>
      <div className="card" style={{maxWidth: 400, width: '100%'}}>
        <div style={{textAlign: 'center', marginBottom: 24}}>
          <div style={{
            width: 48, height: 48, borderRadius: 12,
            background: 'linear-gradient(135deg, var(--accent1), var(--accent2))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 24, margin: '0 auto 16px'
          }}>🏛️</div>
          <h2>Welcome Back</h2>
          <p className="small">Sign in to your CiviSense account</p>
        </div>

        <form onSubmit={handleLogin}>
          <input
            className="input"
            type="email"
            placeholder="Email address"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            style={{marginBottom: 12}}
          />
          <input
            className="input"
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            style={{marginBottom: 16}}
          />
          <button className="btn" disabled={loading} style={{width: '100%', marginBottom: 16}}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div style={{textAlign: 'center'}}>
          <p className="small">
            Don't have an account? <Link to="/signup" style={{color: 'var(--accent1)'}}>Sign up</Link>
          </p>
          <p className="small">
            <Link to="/" style={{color: 'var(--accent2)'}}>← Back to Home</Link>
          </p>
        </div>

        <div style={{marginTop: 20, padding: 16, background: 'rgba(155,93,229,0.15)', borderRadius: 12, border: '1px solid rgba(155,93,229,0.3)'}}>
          <div className="small" style={{fontWeight: 600, color: 'var(--accent1)', marginBottom: 8}}>✨ Demo Account (Pre-filled):</div>
          <div className="small">Email: demo@civisense.com</div>
          <div className="small">Password: demo123</div>
          <div className="small" style={{marginTop: 8, fontStyle: 'italic'}}>Just click "Sign In" to continue</div>
        </div>
      </div>
    </div>
  );
}