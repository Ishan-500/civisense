import React, { useState, useEffect } from 'react';
import axios from 'axios';
import MapDashboard from '../components/MapDashboard';
import AnalyticsDashboard from '../components/AnalyticsDashboard';
import SearchFilter from '../components/SearchFilter';
import ReportDetails from '../components/ReportDetails';
import { BarChart, LineChart, PieChart } from '../components/SimpleChart';
import { sampleReports } from '../data/sampleReports';

const useRealTimeReports = () => {
  const [reports, setReports] = useState(sampleReports);
  const [loading, setLoading] = useState(false);
  
  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await axios.get('http://localhost:5000/reports');
        setReports(res.data);
      } catch (err) {
        console.log('Using sample data for demo');
        setReports(sampleReports);
      }
    };
    fetchReports();
    const interval = setInterval(fetchReports, 15000);
    return () => clearInterval(interval);
  }, []);
  
  return { reports, loading };
};

export default function EnhancedDashboard() {
  const { reports, loading } = useRealTimeReports();
  const [filteredReports, setFilteredReports] = useState(reports);
  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => {
    setFilteredReports(reports);
  }, [reports]);

  const handleSearch = (query) => {
    if (!query.trim()) {
      setFilteredReports(reports);
      return;
    }
    const filtered = reports.filter(r => 
      r.title.toLowerCase().includes(query.toLowerCase()) ||
      r.description.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredReports(filtered);
  };

  const handleFilter = (filters) => {
    let filtered = reports;
    if (filters.department) filtered = filtered.filter(r => r.department === filters.department);
    if (filters.status) filtered = filtered.filter(r => r.status === filters.status);
    if (filters.priority) filtered = filtered.filter(r => (r.priority || 50) >= parseInt(filters.priority));
    setFilteredReports(filtered);
  };

  if (loading) return <div className="card">Loading reports...</div>;

  const chartData = {
    priority: [
      { label: 'High', value: filteredReports.filter(r => (r.priority || 50) >= 80).length },
      { label: 'Medium', value: filteredReports.filter(r => (r.priority || 50) >= 50 && (r.priority || 50) < 80).length },
      { label: 'Low', value: filteredReports.filter(r => (r.priority || 50) < 50).length }
    ],
    weekly: [12, 19, 15, 27, 22, 18, 24],
    categories: [
      { label: 'Infrastructure', value: Math.floor(filteredReports.length * 0.4) },
      { label: 'Safety', value: Math.floor(filteredReports.length * 0.3) },
      { label: 'Environment', value: Math.floor(filteredReports.length * 0.2) },
      { label: 'Other', value: Math.floor(filteredReports.length * 0.1) }
    ]
  };

  return (
    <div>
      <AnalyticsDashboard />
      
      <SearchFilter onSearch={handleSearch} onFilter={handleFilter} />
      
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16, marginBottom: 20}}>
        <BarChart data={chartData.priority} title="Reports by Priority" />
        <LineChart data={chartData.weekly} title="Weekly Report Trends" />
        <PieChart data={chartData.categories} title="Issue Categories" />
      </div>
      
      <MapDashboard />
      
      <div className="card">
        <h2>Reports List ({filteredReports.length})</h2>
        {filteredReports.length === 0 ? (
          <p className="small">No reports found.</p>
        ) : (
          <div style={{maxHeight:'600px', overflowY:'auto'}}>
            {filteredReports.map(report => (
              <div 
                key={report._id || report.id} 
                className="card" 
                style={{marginBottom: 16, cursor:'pointer', transition:'all 0.2s'}}
                onClick={() => setSelectedReport(report._id || report.id)}
              >
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'8px'}}>
                  <h3 style={{margin:0}}>{report.title}</h3>
                  <div style={{display:'flex', gap:'8px'}}>
                    <span className={`status-badge status-${report.status || 'pending'}`}>
                      {report.status || 'pending'}
                    </span>
                    <span className={`priority-badge priority-${Math.floor((report.priority || 50)/20)}`}>
                      {report.priority || 50}
                    </span>
                  </div>
                </div>
                <p className="small" style={{lineHeight:'1.4', marginBottom:'8px'}}>
                  {report.description.length > 120 ? report.description.substring(0, 120) + '...' : report.description}
                </p>
                <div className="small" style={{display:'flex', gap:'15px', color:'rgba(255,255,255,0.6)'}}>
                  <span>{report.department || 'General'}</span>
                  <span>👍 {report.upvotes || 0} 👎 {report.downvotes || 0}</span>
                  <span>{report.comments?.length || 0} comments</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {selectedReport && (
        <ReportDetails 
          reportId={selectedReport} 
          onClose={() => setSelectedReport(null)} 
        />
      )}
    </div>
  );
}