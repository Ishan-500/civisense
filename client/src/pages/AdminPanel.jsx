import React, { useState } from 'react';
import { sampleReports } from '../data/sampleReports';
import RealMap from '../components/RealMap';
import GovernmentReports from '../components/GovernmentReports';
import { resolveReport, getGlobalStats, getResolutionRate } from '../utils/analytics';

export default function AdminPanel() {
  const [adminKey, setAdminKey] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [reports, setReports] = useState(sampleReports);
  const [activeTab, setActiveTab] = useState('reports');

  function handleAuth(e) {
    e.preventDefault();
    if (adminKey === 'Ishan_Hackathon_Admin_Only_2025') {
      setAuthenticated(true);
    } else {
      alert('Invalid admin key');
    }
  }

  const updateReportStatus = (reportId, newStatus) => {
    const oldReport = reports.find(r => r._id === reportId);
    
    setReports(prev => prev.map(report => 
      report._id === reportId ? { ...report, status: newStatus } : report
    ));
    
    // Update global analytics when resolving
    if (newStatus === 'Resolved' && oldReport?.status !== 'Resolved') {
      const newStats = resolveReport();
      // Wait for stats to update then show new rate
      setTimeout(() => {
        const updatedRate = getResolutionRate();
        alert(`Report resolved!\n\nTotal Reports: ${newStats.totalReports}\nResolved: ${newStats.resolvedReports}\nNew Resolution Rate: ${updatedRate}%`);
      }, 200);
    }
  };

  const deleteReport = (reportId) => {
    setReports(prev => prev.filter(report => report._id !== reportId));
  };

  const clearAllReports = () => {
    if (window.confirm('Are you sure you want to clear all reports? This action cannot be undone.')) {
      setReports([]);
    }
  };

  if (!authenticated) {
    return (
      <div className="card">
        <h2>🏛️ City Admin Portal</h2>
        <p className="small">Secure access for city officials and department heads</p>
        <form onSubmit={handleAuth} style={{marginTop: 20}}>
          <input
            className="input"
            type="password"
            placeholder="Enter Admin Access Key"
            value={adminKey}
            onChange={e => setAdminKey(e.target.value)}
            required
          />
          <button className="btn" style={{marginTop: 12}}>Access Admin Panel</button>
        </form>
        <div style={{marginTop: 16, padding: 12, background: 'rgba(155,93,229,0.1)', borderRadius: 8}}>
          <div className="small">Demo Key: Ishan_Hackathon_Admin_Only_2025</div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="card">
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <h2>🏛️ City Administration Dashboard</h2>
          <button className="btn" onClick={() => setAuthenticated(false)}>Logout</button>
        </div>
        
        <div style={{display: 'flex', gap: 16, marginTop: 20}}>
          <button 
            className="btn" 
            onClick={() => setActiveTab('reports')}
            style={{background: activeTab === 'reports' ? 'var(--accent1)' : 'rgba(255,255,255,0.1)'}}
          >
            Report Management
          </button>
          <button 
            className="btn" 
            onClick={() => setActiveTab('map')}
            style={{background: activeTab === 'map' ? 'var(--accent1)' : 'rgba(255,255,255,0.1)'}}
          >
            City Map
          </button>
          <button 
            className="btn" 
            onClick={() => setActiveTab('analytics')}
            style={{background: activeTab === 'analytics' ? 'var(--accent1)' : 'rgba(255,255,255,0.1)'}}
          >
            City Analytics
          </button>
          <button 
            className="btn" 
            onClick={() => setActiveTab('departments')}
            style={{background: activeTab === 'departments' ? 'var(--accent1)' : 'rgba(255,255,255,0.1)'}}
          >
            Departments
          </button>
          <button 
            className="btn" 
            onClick={() => setActiveTab('government')}
            style={{background: activeTab === 'government' ? 'var(--accent1)' : 'rgba(255,255,255,0.1)'}}
          >
            Gov Reports
          </button>
        </div>
      </div>

      {activeTab === 'reports' && (
        <div className="card">
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16}}>
            <h3>Report Management</h3>
            <button className="btn" onClick={clearAllReports} style={{background: 'var(--accent2)', fontSize: 14}}>Clear All Reports</button>
          </div>
          <div style={{display: 'grid', gap: 12}}>
            {reports.map(report => (
              <div key={report._id} className="card" style={{padding: 16}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'start'}}>
                  <div style={{flex: 1}}>
                    <h4>{report.title}</h4>
                    <p className="small">{report.description}</p>
                    <div className="small">Priority: {report.priority} | Status: {report.status} | Votes: ▲{report.upvotes} ▼{report.downvotes}</div>
                  </div>
                  <div style={{display: 'flex', gap: 8, flexDirection: 'column'}}>
                    <select 
                      value={report.status} 
                      onChange={e => updateReportStatus(report._id, e.target.value)}
                      className="input" 
                      style={{width: 'auto'}}
                    >
                      <option value="Reported">Reported</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                    <button className="btn" onClick={() => deleteReport(report._id)} style={{background: 'var(--accent2)', fontSize: 12}}>Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'map' && (
        <div className="card">
          <h3>City Issue Map</h3>
          <RealMap 
            reports={reports.filter(r => r.location)} 
            onReportSelect={() => {}}
          />
          <div style={{marginTop: 16, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12}}>
            <div style={{textAlign: 'center'}}>
              <div style={{width: 12, height: 12, background: 'var(--accent1)', borderRadius: '50%', margin: '0 auto 4px'}} />
              <div className="small">High Priority</div>
            </div>
            <div style={{textAlign: 'center'}}>
              <div style={{width: 12, height: 12, background: 'var(--accent2)', borderRadius: '50%', margin: '0 auto 4px'}} />
              <div className="small">Medium Priority</div>
            </div>
            <div style={{textAlign: 'center'}}>
              <div style={{width: 12, height: 12, background: 'var(--accent3)', borderRadius: '50%', margin: '0 auto 4px'}} />
              <div className="small">Low Priority</div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="card">
          <h3>City Performance Analytics</h3>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20}}>
            <div className="card">
              <h4>Response Metrics</h4>
              <div style={{fontSize: 24, fontWeight: 700, color: 'var(--accent1)'}}>{reports.length}</div>
              <div className="small">Total Reports</div>
              <div style={{fontSize: 20, fontWeight: 600, color: 'var(--accent2)', marginTop: 8}}>{reports.filter(r => r.status === 'Resolved').length}</div>
              <div className="small">Resolved Issues</div>
            </div>
            <div className="card">
              <h4>Department Load</h4>
              <div className="small">Public Works: {Math.floor(reports.length * 0.6)} reports</div>
              <div className="small">Parks & Rec: {Math.floor(reports.length * 0.2)} reports</div>
              <div className="small">Transportation: {Math.floor(reports.length * 0.2)} reports</div>
            </div>
            <div className="card">
              <h4>Priority Distribution</h4>
              <div className="small">High: {reports.filter(r => r.priority === 'High').length} reports</div>
              <div className="small">Medium: {reports.filter(r => r.priority === 'Medium').length} reports</div>
              <div className="small">Low: {reports.filter(r => r.priority === 'Low').length} reports</div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'departments' && (
        <div className="card">
          <h3>Department Coordination</h3>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20}}>
            <div className="card">
              <h4>🚧 Public Works</h4>
              <div className="small">Active Issues: 12</div>
              <div className="small">Avg Response: 2.1 days</div>
              <div className="small">Team Lead: Mike Johnson</div>
              <button className="btn" style={{marginTop: 8, fontSize: 12}}>Send Update Request</button>
            </div>
            <div className="card">
              <h4>🌳 Parks & Recreation</h4>
              <div className="small">Active Issues: 4</div>
              <div className="small">Avg Response: 1.8 days</div>
              <div className="small">Team Lead: Sarah Chen</div>
              <button className="btn" style={{marginTop: 8, fontSize: 12}}>Send Update Request</button>
            </div>
            <div className="card">
              <h4>🚦 Transportation</h4>
              <div className="small">Active Issues: 7</div>
              <div className="small">Avg Response: 3.2 days</div>
              <div className="small">Team Lead: David Rodriguez</div>
              <button className="btn" style={{marginTop: 8, fontSize: 12}}>Send Update Request</button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'government' && (
        <GovernmentReports />
      )}
    </div>
  );
}