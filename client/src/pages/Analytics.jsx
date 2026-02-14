import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function Analytics() {
  const [reports, setReports] = useState([]);
  const [timeRange, setTimeRange] = useState('7d');

  useEffect(() => {
    fetchReports();
  }, [timeRange]);

  const fetchReports = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/reports?range=${timeRange}`);
      setReports(res.data);
    } catch (err) {
      console.error('Failed to fetch reports:', err);
    }
  };

  const getMetrics = () => {
    const total = reports.length;
    const resolved = reports.filter(r => r.status === 'resolved').length;
    const avgPriority = reports.reduce((sum, r) => {
      const priorityMap = { Low: 1, Medium: 2, High: 3 };
      return sum + (priorityMap[r.priority] || 0);
    }, 0) / total || 0;

    return { total, resolved, avgPriority: avgPriority.toFixed(1) };
  };

  const metrics = getMetrics();

  return (
    <div>
      <div className="card">
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <h2>Advanced Analytics</h2>
          <select value={timeRange} onChange={e => setTimeRange(e.target.value)} className="input" style={{width: 'auto'}}>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
        </div>
      </div>

      <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 16}}>
        
        <div className="card">
          <h3>Key Metrics</h3>
          <div style={{display: 'grid', gap: 12}}>
            <div>
              <div style={{fontSize: 24, fontWeight: 700}}>{metrics.total}</div>
              <div className="small">Total Reports</div>
            </div>
            <div>
              <div style={{fontSize: 24, fontWeight: 700}}>{metrics.resolved}</div>
              <div className="small">Resolved Issues</div>
            </div>
            <div>
              <div style={{fontSize: 24, fontWeight: 700}}>{metrics.avgPriority}</div>
              <div className="small">Avg Priority Score</div>
            </div>
          </div>
        </div>

        <div className="card">
          <h3>Resolution Rate</h3>
          <div style={{fontSize: 32, fontWeight: 700, color: 'var(--accent2)'}}>
            {metrics.total ? Math.round((metrics.resolved / metrics.total) * 100) : 0}%
          </div>
          <div className="small">Issues Resolved</div>
        </div>

        <div className="card">
          <h3>Recent Activity</h3>
          {reports.slice(0, 5).map(report => (
            <div key={report._id} style={{marginBottom: 8, paddingBottom: 8, borderBottom: '1px solid rgba(255,255,255,0.1)'}}>
              <div className="small" style={{fontWeight: 600}}>{report.title}</div>
              <div className="small">Priority: {report.priority}</div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}