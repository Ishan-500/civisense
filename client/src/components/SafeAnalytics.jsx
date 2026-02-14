import React from 'react';

export default function SafeAnalytics() {
  return (
    <div className="card" style={{marginBottom: 20}}>
      <h2>📊 Analytics Dashboard</h2>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginTop: 20}}>
        <div style={{padding: 20, background: 'rgba(155,93,229,0.1)', borderRadius: 12, textAlign: 'center'}}>
          <div style={{fontSize: 32, fontWeight: 800, color: 'var(--accent1)'}}>47</div>
          <div className="small">Total Reports</div>
        </div>
        <div style={{padding: 20, background: 'rgba(239,68,68,0.1)', borderRadius: 12, textAlign: 'center'}}>
          <div style={{fontSize: 32, fontWeight: 800, color: '#ef4444'}}>12</div>
          <div className="small">High Priority</div>
        </div>
        <div style={{padding: 20, background: 'rgba(34,197,94,0.1)', borderRadius: 12, textAlign: 'center'}}>
          <div style={{fontSize: 32, fontWeight: 800, color: '#22c55e'}}>32</div>
          <div className="small">Resolved</div>
        </div>
      </div>
    </div>
  );
}