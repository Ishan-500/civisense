import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function Comments({ reportId }) {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    fetchComments();
  }, [reportId]);

  const fetchComments = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/reports/${reportId}/comments`);
      setComments(res.data);
    } catch (err) {
      setComments([
        { id: 1, text: 'This is a serious issue that needs attention.', author: 'User1', time: '2h ago' },
        { id: 2, text: 'I reported something similar last week.', author: 'User2', time: '1h ago' }
      ]);
    }
  };

  const addComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    
    try {
      await axios.post(`http://localhost:5000/reports/${reportId}/comments`, { text: newComment });
      setComments(prev => [...prev, { id: Date.now(), text: newComment, author: 'You', time: 'now' }]);
      setNewComment('');
    } catch (err) {
      console.error('Failed to add comment:', err);
    }
  };

  return (
    <div>
      <h4>Comments ({comments.length})</h4>
      <form onSubmit={addComment} style={{marginBottom: 16}}>
        <textarea 
          className="input" 
          rows={2} 
          placeholder="Add a comment..." 
          value={newComment}
          onChange={e => setNewComment(e.target.value)}
        />
        <button className="btn" style={{marginTop: 8}}>Post Comment</button>
      </form>
      {comments.map(comment => (
        <div key={comment.id} style={{marginBottom: 12, padding: 12, background: 'rgba(255,255,255,0.03)', borderRadius: 8}}>
          <div className="small" style={{fontWeight: 600}}>{comment.author} • {comment.time}</div>
          <div style={{marginTop: 4}}>{comment.text}</div>
        </div>
      ))}
    </div>
  );
}