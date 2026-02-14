import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import axios from 'axios';
import Home from './pages/Home';
import ReportPage from './pages/ReportPage';
import Dashboard from './pages/Dashboard';
import AdminPanel from './pages/AdminPanel';
import Analytics from './pages/Analytics';
import Community from './pages/Community';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Profile from './pages/Profile';
import Loader from './components/Loader';
import AIChatbot from './components/AIChatbot';

export default function App(){
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  
  useEffect(()=>{ 
    const t=setTimeout(()=>setLoading(false),1600); 
    // Check for existing user
    const savedUser = localStorage.getItem('user');
    if (savedUser) setUser(JSON.parse(savedUser));
    return ()=>clearTimeout(t); 
  }, []);
  
  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
    window.location.href = '/';
  };
  
  if(loading) return <Loader />;
  return (
    <BrowserRouter>
      <AIChatbot />
      <div className="container">
        <header className="header">
          <div className="logo">
            <div className="mark" style={{
              background: 'linear-gradient(135deg, var(--accent1), var(--accent2))',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                fontSize: 24,
                fontWeight: 800
              }}>🏛️</div>
            </div>
            <div>
              <div style={{fontWeight:800,fontSize:20}}>CiviSense</div>
              <div className="small">Decentralized Civic Issue Prioritization</div>
            </div>
          </div>
          <nav style={{marginLeft:'auto', display:'flex', gap:12, flexWrap:'wrap', alignItems:'center'}}>
            <Link to="/" className="small">Home</Link>
            <Link to="/report" className="small">Report</Link>
            <Link to="/dashboard" className="small">Dashboard</Link>
            <Link to="/analytics" className="small">Analytics</Link>
            <Link to="/community" className="small">Community</Link>
            <Link to="/admin" className="small">Admin</Link>
            {user ? (
              <>
                <Link to="/profile" className="small">Profile</Link>
                <span className="small" style={{color:'var(--accent1)'}}>Hi, {user.name}</span>
                <button onClick={handleLogout} className="small" style={{background:'none', border:'1px solid var(--accent2)', padding:'4px 8px', borderRadius:'6px', color:'var(--accent2)', cursor:'pointer'}}>Logout</button>
              </>
            ) : (
              <Link to="/login" className="small">Login</Link>
            )}
          </nav>
        </header>

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/report" element={<ReportPage />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/community" element={<Community />} />
          <Route path="/admin" element={<AdminPanel />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/login" element={<Login onLogin={setUser} />} />
          <Route path="/signup" element={<Signup />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
