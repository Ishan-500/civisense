import React, { useState } from 'react';
import CommunityFeed from '../components/CommunityFeed';
import Comments from '../components/Comments';

export default function Community() {
  const [selectedReport, setSelectedReport] = useState(null);
  const [activeTab, setActiveTab] = useState('feed');

  return (
    <div>
      <div className="card">
        <div style={{display: 'flex', gap: 16, marginBottom: 16}}>
          <button 
            className={activeTab === 'feed' ? 'btn' : 'btn'} 
            onClick={() => setActiveTab('feed')}
            style={{background: activeTab === 'feed' ? 'var(--accent1)' : 'rgba(255,255,255,0.1)'}}
          >
            Community Feed
          </button>
          <button 
            className={activeTab === 'discussions' ? 'btn' : 'btn'} 
            onClick={() => setActiveTab('discussions')}
            style={{background: activeTab === 'discussions' ? 'var(--accent1)' : 'rgba(255,255,255,0.1)'}}
          >
            Discussions
          </button>
        </div>
      </div>

      {activeTab === 'feed' && <CommunityFeed />}
      
      {activeTab === 'discussions' && (
        <div className="card">
          <h2>Community Discussions</h2>
          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16}}>
            <div>
              <h3>Popular Topics</h3>
              {['Infrastructure Issues', 'Safety Concerns', 'Environmental Problems'].map(topic => (
                <div key={topic} className="card" style={{marginBottom: 8, cursor: 'pointer'}} onClick={() => setSelectedReport(topic)}>
                  <div style={{fontWeight: 600}}>{topic}</div>
                  <div className="small">12 discussions • 45 comments</div>
                </div>
              ))}
            </div>
            <div>
              {selectedReport && (
                <div>
                  <h3>{selectedReport}</h3>
                  <Comments reportId={selectedReport} />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}