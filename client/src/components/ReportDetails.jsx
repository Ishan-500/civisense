import React, { useState, useEffect } from 'react';

const ReportDetails = ({ reportId, onClose }) => {
  const [report, setReport] = useState(null);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReport();
  }, [reportId]);

  const fetchReport = async () => {
    try {
      const res = await fetch(`http://localhost:5000/report/${reportId}`);
      const data = await res.json();
      setReport(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (type) => {
    const token = localStorage.getItem('token');
    if (!token) return alert('Please login to vote');
    
    try {
      const res = await fetch(`http://localhost:5000/report/${reportId}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ type })
      });
      if (res.ok) {
        const data = await res.json();
        setReport(prev => ({ ...prev, votes: data.votes }));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleComment = async () => {
    const token = localStorage.getItem('token');
    if (!token || !comment.trim()) return;
    
    try {
      const res = await fetch(`http://localhost:5000/report/${reportId}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ text: comment })
      });
      if (res.ok) {
        const data = await res.json();
        setReport(prev => ({ ...prev, comments: data.comments }));
        setComment('');
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (!report) return <div>Report not found</div>;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{report.title}</h2>
          <button onClick={onClose}>×</button>
        </div>
        
        <div className="report-details">
          <div className="status-badge status-{report.status}">{report.status}</div>
          <div className="priority-badge priority-{Math.floor(report.priority/20)}">{report.priority}</div>
          
          <p>{report.description}</p>
          
          {report.ipfs?.url && (
            <img src={report.ipfs.url} alt="Report" className="report-image" />
          )}
          
          <div className="report-meta">
            <span>Department: {report.department}</span>
            <span>Created: {new Date(report.createdAt).toLocaleDateString()}</span>
            {report.assignedTo && <span>Assigned to: {report.assignedTo}</span>}
            {report.estimatedCost && <span>Est. Cost: ${report.estimatedCost}</span>}
          </div>
          
          <div className="voting-section">
            <button onClick={() => handleVote('up')} className="vote-btn up">
              👍 {report.votes?.upvotes || 0}
            </button>
            <button onClick={() => handleVote('down')} className="vote-btn down">
              👎 {report.votes?.downvotes || 0}
            </button>
          </div>
          
          <div className="comments-section">
            <h3>Comments ({report.comments?.length || 0})</h3>
            {report.comments?.map((c, i) => (
              <div key={i} className="comment">
                <strong>{c.name}</strong>
                <span className="comment-date">{new Date(c.createdAt).toLocaleDateString()}</span>
                <p>{c.text}</p>
              </div>
            ))}
            
            <div className="add-comment">
              <textarea 
                value={comment} 
                onChange={e => setComment(e.target.value)}
                placeholder="Add a comment..."
                rows="3"
              />
              <button onClick={handleComment} disabled={!comment.trim()}>
                Post Comment
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportDetails;