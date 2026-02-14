import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }
    
    if (password.length < 6) {
      alert('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/auth/register', { name, email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      alert('Account created successfully!');
      window.location.href = '/dashboard';
    } catch (err) {
      alert('Signup failed: ' + (err.response?.data?.error || 'Unknown error'));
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
          <h2>Join CiviSense</h2>
          <p className="small">Create your account to start reporting civic issues</p>
        </div>

        <form onSubmit={handleSignup}>
          <input
            className="input"
            type="text"
            placeholder="Full name"
            value={name}
            onChange={e => setName(e.target.value)}
            required
            style={{marginBottom: 12}}
          />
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
            placeholder="Password (min 6 characters)"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            minLength={6}
            style={{marginBottom: 12}}
          />
          <input
            className="input"
            type="password"
            placeholder="Confirm password"
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            required
            style={{marginBottom: 16}}
          />
          <button className="btn" disabled={loading} style={{width: '100%', marginBottom: 16}}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div style={{textAlign: 'center'}}>
          <p className="small">
            Already have an account? <Link to="/login" style={{color: 'var(--accent1)'}}>Sign in</Link>
          </p>
          <p className="small">
            <Link to="/" style={{color: 'var(--accent2)'}}>← Back to Home</Link>
          </p>
        </div>

        <div style={{marginTop: 20, padding: 12, background: 'rgba(0,187,249,0.1)', borderRadius: 8}}>
          <div className="small">By creating an account, you agree to help make your community better through civic engagement.</div>
        </div>
      </div>
    </div>
  );
}