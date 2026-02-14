import React, { useState, useEffect } from 'react';

export default function NotificationSystem() {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const interval = setInterval(() => {
      fetch('http://localhost:5000/notifications')
        .then(res => res.json())
        .then(data => setNotifications(data))
        .catch(err => console.error('Failed to fetch notifications:', err));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <div style={{position:'fixed', top:20, right:20, zIndex:1000, maxWidth:300}}>
      {notifications.map(notif => (
        <div key={notif.id} className="card" style={{marginBottom:8, background:'var(--accent1)', color:'white'}}>
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'start'}}>
            <div>
              <div style={{fontWeight:600, fontSize:14}}>{notif.title}</div>
              <div className="small">{notif.message}</div>
            </div>
            <button onClick={() => removeNotification(notif.id)} style={{background:'none', border:'none', color:'white', cursor:'pointer'}}>×</button>
          </div>
        </div>
      ))}
    </div>
  );
}