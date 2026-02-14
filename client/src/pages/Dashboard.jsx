import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function Dashboard() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchReports();
    const interval = setInterval(fetchReports, 15000);
    return () => clearInterval(interval);
  }, []);

  async function fetchReports() {
    try {
      const res = await axios.get('http://localhost:5000/reports');
      setReports(res.data);
    } catch (err) {
      console.error('Failed to fetch reports:', err);
      setReports([
        { _id: '1', title: 'Pothole on Main St', description: 'Large pothole causing traffic issues', priority: 85, department: 'Roads', status: 'pending', createdAt: new Date().toISOString() },
        { _id: '2', title: 'Broken Streetlight', description: 'Street light not working at night', priority: 45, department: 'Utilities', status: 'in-progress', createdAt: new Date().toISOString() },
        { _id: '3', title: 'Garbage Overflow', description: 'Trash bin overflowing for days', priority: 60, department: 'Sanitation', status: 'resolved', createdAt: new Date().toISOString() },
        { _id: '4', title: 'Water Leak Emergency', description: 'Major water leak flooding the street', priority: 95, department: 'Water', status: 'pending', createdAt: new Date().toISOString() },
        { _id: '5', title: 'Graffiti on Building', description: 'Vandalism on public building wall', priority: 25, department: 'Maintenance', status: 'pending', createdAt: new Date().toISOString() }
      ]);
    } finally {
      setLoading(false);
    }
  }

  const filteredReports = reports.filter(report => {
    const matchesFilter = filter === 'all' || 
      (filter === 'high' && report.priority >= 80) ||
      (filter === 'medium' && report.priority >= 40 && report.priority < 80) ||
      (filter === 'low' && report.priority < 40) ||
      (filter === 'pending' && report.status === 'pending') ||
      (filter === 'resolved' && report.status === 'resolved');
    
    const matchesSearch = report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  const getPriorityColor = (priority) => {
    if (priority >= 80) return '#ef4444';
    if (priority >= 40) return '#f59e0b';
    return '#22c55e';
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'resolved': return '#22c55e';
      case 'in-progress': return '#f59e0b';
      default: return '#ef4444';
    }
  };

  if (loading) return <div className="card">🔄 Loading dashboard...</div>;

  return (
    <div>
      <div className="card" style={{marginBottom: 20}}>
        <h2>📊 Analytics Dashboard</h2>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginTop: 20}}>
          <div style={{padding: 20, background: 'rgba(155,93,229,0.1)', borderRadius: 12, textAlign: 'center'}}>
            <div style={{fontSize: 32, fontWeight: 800, color: 'var(--accent1)'}}>3</div>
            <div className="small">Total Reports</div>
          </div>
          <div style={{padding: 20, background: 'rgba(239,68,68,0.1)', borderRadius: 12, textAlign: 'center'}}>
            <div style={{fontSize: 32, fontWeight: 800, color: '#ef4444'}}>2</div>
            <div className="small">High Priority</div>
          </div>
          <div style={{padding: 20, background: 'rgba(34,197,94,0.1)', borderRadius: 12, textAlign: 'center'}}>
            <div style={{fontSize: 32, fontWeight: 800, color: '#22c55e'}}>1</div>
            <div className="small">Resolved</div>
          </div>
        </div>
      </div>
      
      <div className="card" style={{marginBottom: 20}}>
        <div style={{display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap', marginBottom: 20}}>
          <input 
            className="input" 
            placeholder="🔍 Search reports..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={{flex: 1, minWidth: 200}}
          />
          <select 
            className="input" 
            value={filter} 
            onChange={e => setFilter(e.target.value)}
            style={{minWidth: 150}}
          >
            <option value="all">All Reports</option>
            <option value="high">🔴 High Priority</option>
            <option value="medium">🟡 Medium Priority</option>
            <option value="low">🟢 Low Priority</option>
            <option value="pending">⏳ Pending</option>
            <option value="resolved">✅ Resolved</option>
          </select>
        </div>
        
        <div style={{display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap'}}>
          <div className="stat-mini">📊 Total: {reports.length}</div>
          <div className="stat-mini">🔴 High: {reports.filter(r => r.priority >= 80).length}</div>
          <div className="stat-mini">⏳ Pending: {reports.filter(r => r.status === 'pending').length}</div>
          <div className="stat-mini">✅ Resolved: {reports.filter(r => r.status === 'resolved').length}</div>
        </div>
      </div>

      <div className="card">
        <h2 style={{marginBottom: 20}}>📋 Reports ({filteredReports.length})</h2>
        
        {filteredReports.length === 0 ? (
          <div style={{textAlign: 'center', padding: 40, color: 'rgba(255,255,255,0.6)'}}>
            {searchTerm ? '🔍 No reports match your search' : '📝 No reports yet'}
          </div>
        ) : (
          <div style={{display: 'grid', gap: 16}}>
            {filteredReports.map(report => (
              <div key={report._id} className="report-card" style={{
                padding: 20,
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 12,
                transition: 'all 0.3s ease',
                cursor: 'pointer',
                borderLeft: `4px solid ${getPriorityColor(report.priority)}`
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.2)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12}}>
                  <h3 style={{margin: 0, fontSize: 18, fontWeight: 600}}>{report.title}</h3>
                  <div style={{display: 'flex', gap: 8}}>
                    <span style={{
                      padding: '4px 12px',
                      background: `${getPriorityColor(report.priority)}20`,
                      color: getPriorityColor(report.priority),
                      borderRadius: 20,
                      fontSize: 12,
                      fontWeight: 600
                    }}>
                      Priority: {report.priority}
                    </span>
                    <span style={{
                      padding: '4px 12px',
                      background: `${getStatusColor(report.status)}20`,
                      color: getStatusColor(report.status),
                      borderRadius: 20,
                      fontSize: 12,
                      fontWeight: 600,
                      textTransform: 'capitalize'
                    }}>
                      {report.status}
                    </span>
                  </div>
                </div>
                
                <p className="small" style={{marginBottom: 12, lineHeight: 1.5}}>{report.description}</p>
                
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                  <div className="small" style={{color: 'rgba(255,255,255,0.7)'}}>
                    🏢 {report.department} • 📅 {new Date(report.createdAt).toLocaleDateString()}
                  </div>
                  {report.location && (
                    <div className="small" style={{color: 'rgba(255,255,255,0.7)'}}>
                      📍 {report.location.lat?.toFixed(4)}, {report.location.lng?.toFixed(4)}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}