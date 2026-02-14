import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { sampleReports } from '../data/sampleReports';
import { addVote } from '../utils/analytics';

export default function CommunityFeed() {
  const [reports, setReports] = useState([]);
  const [votes, setVotes] = useState({});

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const res = await axios.get('http://localhost:5000/reports');
      setReports(res.data);
    } catch (err) {
      console.log('Using sample data for demo');
      setReports(sampleReports);
    }
  };

  const handleVote = async (reportId, type) => {
    try {
      await axios.post(`http://localhost:5000/reports/${reportId}/vote`, { type });
      setVotes(prev => ({ ...prev, [reportId]: type }));
      
      // Update local vote counts
      setReports(prev => prev.map(report => {
        if (report._id === reportId) {
          const newReport = { ...report };
          if (type === 'up') {
            newReport.upvotes = (newReport.upvotes || 0) + 1;
          } else {
            newReport.downvotes = (newReport.downvotes || 0) + 1;
          }
          return newReport;
        }
        return report;
      }));
    } catch (err) {
      console.error('Vote failed:', err);
      // Still update UI for demo purposes
      setVotes(prev => ({ ...prev, [reportId]: type }));
      setReports(prev => prev.map(report => {
        if (report._id === reportId) {
          const newReport = { ...report };
          if (type === 'up') {
            newReport.upvotes = (newReport.upvotes || 0) + 1;
          } else {
            newReport.downvotes = (newReport.downvotes || 0) + 1;
          }
          return newReport;
        }
        return report;
      }));
      
      // Update global vote count
      addVote();
    }
  };

  return (
    <div className="card">
      <h2>Community Feed</h2>
      {reports.map(report => (
        <div key={report._id} className="card" style={{marginBottom: 12}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'start'}}>
            <div style={{flex: 1}}>
              <h4>{report.title}</h4>
              <p className="small">{report.description}</p>
              <div className="small">Priority: {String(report.priority)} | Status: {String(report.status)}</div>
            </div>
            <div style={{display: 'flex', gap: 8}}>
              <button 
                className="btn" 
                onClick={() => handleVote(report._id, 'up')}
                style={{background: votes[report._id] === 'up' ? 'var(--accent2)' : undefined}}
              >
                ▲ {Number(report.upvotes) || 0}
              </button>
              <button 
                className="btn" 
                onClick={() => handleVote(report._id, 'down')}
                style={{background: votes[report._id] === 'down' ? 'var(--accent2)' : undefined}}
              >
                ▼ {Number(report.downvotes) || 0}
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}