import React, { useState, useEffect } from 'react';

const Profile = () => {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({});
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    
    try {
      const res = await fetch('http://localhost:5000/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setUser(data.user);
      setStats(data.stats);
      setName(data.user.name);
    } catch (e) {
      console.error(e);
    }
  };

  const updateProfile = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch('http://localhost:5000/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name })
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setEditing(false);
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (!user) return <div className="loading">Loading...</div>;

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div className="avatar">
          {user.name?.charAt(0)?.toUpperCase() || 'U'}
        </div>
        <div className="user-info">
          {editing ? (
            <div className="edit-form">
              <input 
                value={name} 
                onChange={e => setName(e.target.value)}
                placeholder="Your name"
              />
              <button onClick={updateProfile}>Save</button>
              <button onClick={() => setEditing(false)}>Cancel</button>
            </div>
          ) : (
            <div>
              <h2>{user.name}</h2>
              <p>{user.email}</p>
              <button onClick={() => setEditing(true)}>Edit Profile</button>
            </div>
          )}
        </div>
      </div>
      
      <div className="profile-stats">
        <div className="stat-card">
          <h3>{stats.reportCount || 0}</h3>
          <p>Reports Submitted</p>
        </div>
        <div className="stat-card">
          <h3>{stats.resolvedCount || 0}</h3>
          <p>Issues Resolved</p>
        </div>
        <div className="stat-card">
          <h3>{user.points || 0}</h3>
          <p>Civic Points</p>
        </div>
        <div className="stat-card">
          <h3>{user.badges?.length || 0}</h3>
          <p>Badges Earned</p>
        </div>
      </div>
      
      {user.badges?.length > 0 && (
        <div className="badges-section">
          <h3>Badges</h3>
          <div className="badges">
            {user.badges.map((badge, i) => (
              <div key={i} className="badge">{badge}</div>
            ))}
          </div>
        </div>
      )}
      
      <div className="achievement-progress">
        <h3>Achievements</h3>
        <div className="progress-item">
          <span>First Report</span>
          <div className={`progress ${stats.reportCount > 0 ? 'complete' : ''}`}>
            {stats.reportCount > 0 ? '✓' : '○'}
          </div>
        </div>
        <div className="progress-item">
          <span>Community Helper (5 reports)</span>
          <div className={`progress ${stats.reportCount >= 5 ? 'complete' : ''}`}>
            {stats.reportCount >= 5 ? '✓' : `${stats.reportCount}/5`}
          </div>
        </div>
        <div className="progress-item">
          <span>Civic Champion (10 reports)</span>
          <div className={`progress ${stats.reportCount >= 10 ? 'complete' : ''}`}>
            {stats.reportCount >= 10 ? '✓' : `${stats.reportCount}/10`}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;