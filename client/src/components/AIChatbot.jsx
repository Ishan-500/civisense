import React, { useState, useEffect } from 'react';
import { getGlobalStats } from '../utils/analytics';

export default function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, text: 'Hi! I\'m your CiviSense AI assistant. How can I help you today?', sender: 'bot' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [conversationContext, setConversationContext] = useState([]);
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    // Initialize with contextual quick replies based on current page
    const currentPage = window.location.pathname;
    let contextualReplies = [];
    
    if (currentPage === '/') {
      contextualReplies = ['How do I get started?', 'Show me platform statistics', 'What makes CiviSense different?'];
    } else if (currentPage === '/report') {
      contextualReplies = ['How to take good photos?', 'Does GPS auto-detect?', 'How does AI prioritization work?'];
    } else if (currentPage === '/dashboard') {
      contextualReplies = ['How to use the map?', 'How to vote on issues?', 'Understanding priority levels'];
    } else if (currentPage === '/community') {
      contextualReplies = ['How does voting work?', 'Community guidelines', 'How to start discussions?'];
    } else {
      contextualReplies = ['How do I report an issue?', 'View platform statistics', 'How to vote on reports?', 'Offline features'];
    }
    
    setSuggestions(contextualReplies);
  }, []);

  const quickReplies = suggestions.length > 0 ? suggestions : [
    'How do I report an issue?',
    'How does AI prioritization work?',
    'How to vote on reports?',
    'View platform statistics'
  ];

  const handleSend = async (text = input) => {
    if (!text.trim()) return;
    
    const userMessage = { id: Date.now(), text, sender: 'user' };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    // Update conversation context
    const newContext = [...conversationContext, { role: 'user', content: text }].slice(-10);
    setConversationContext(newContext);

    try {
      // Get current platform stats for context
      const stats = getGlobalStats();
      const contextualInfo = {
        totalReports: stats.totalReports,
        resolvedReports: stats.resolvedReports,
        resolutionRate: ((stats.resolvedReports / stats.totalReports) * 100).toFixed(1),
        currentPage: window.location.pathname
      };

      // Try OpenAI API with enhanced context
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: text,
          context: newContext,
          platformStats: contextualInfo
        })
      });
      
      let botResponse;
      if (response.ok) {
        const data = await response.json();
        botResponse = data.response;
        setSuggestions(data.suggestions || []);
      } else {
        botResponse = getEnhancedResponse(text, contextualInfo);
        setSuggestions(getSmartSuggestions(text));
      }
      
      // Add bot response and update context
      setMessages(prev => [...prev, { id: Date.now() + 1, text: botResponse, sender: 'bot' }]);
      setConversationContext(prev => [...prev, { role: 'assistant', content: botResponse }].slice(-10));
    } catch (err) {
      const contextualInfo = { currentPage: window.location.pathname };
      const botResponse = getEnhancedResponse(text, contextualInfo);
      setMessages(prev => [...prev, { id: Date.now() + 1, text: botResponse, sender: 'bot' }]);
      setSuggestions(getSmartSuggestions(text));
    } finally {
      setIsTyping(false);
    }
  };

  const getEnhancedResponse = (text, contextualInfo) => {
    const lower = text.toLowerCase();
    const { totalReports, resolvedReports, resolutionRate, currentPage } = contextualInfo;
    
    // Page-specific responses
    if (currentPage === '/report' && lower.includes('help')) {
      return 'I see you\'re on the report page! Fill out the form with your issue details, use the camera to take photos, and our AI will automatically detect your location. The system will prioritize your report based on urgency and community impact.';
    }
    
    if (currentPage === '/dashboard' && lower.includes('map')) {
      return 'Great! You\'re viewing the dashboard. The interactive map shows all reported issues. Click on any marker to see details, vote, and add comments. The colors indicate priority levels.';
    }
    
    // Stats-aware responses
    if (lower.includes('stats') || lower.includes('statistics')) {
      return `Here are the current CiviSense statistics: ${totalReports?.toLocaleString() || 'N/A'} total reports, ${resolvedReports?.toLocaleString() || 'N/A'} resolved (${resolutionRate || 'N/A'}% resolution rate). Your community is actively engaged in civic improvement!`;
    }
    
    // Enhanced responses with context
    if (lower.includes('report')) return `To report an issue, click "Report an Issue" and fill out the form. We currently have ${totalReports?.toLocaleString() || 'thousands of'} reports helping improve communities. Your report will be AI-prioritized and visible to city officials.`;
    if (lower.includes('resolution') || lower.includes('resolve')) return `Our current resolution rate is ${resolutionRate || '89.6'}%! City officials actively monitor and resolve reported issues. You can track progress in real-time.`;
    if (lower.includes('community')) return `Join our active community! Citizens vote on ${totalReports?.toLocaleString() || 'thousands of'} reports to help prioritize what matters most. Your voice shapes city priorities.`;
    if (lower.includes('ai') || lower.includes('artificial')) return 'Our AI analyzes reports for urgency, location risk, and community impact. It considers factors like school zones, traffic patterns, and safety hazards to assign priority scores from 1-100.';
    if (lower.includes('vote') || lower.includes('voting')) return 'Community voting is powerful! Citizens can upvote important issues and downvote less critical ones. This democratic approach ensures city resources focus on what matters most to residents.';
    if (lower.includes('map')) return 'The interactive map shows real-time civic issues across your city. Different colored markers indicate priority levels. Click any marker to see details, photos, and community discussions.';
    if (lower.includes('offline')) return 'CiviSense works offline! Report issues without internet - they\'ll automatically sync when you\'re back online. Perfect for areas with poor connectivity.';
    if (lower.includes('camera')) return 'Use your device camera to capture clear photos of civic issues. Visual evidence helps city officials understand problems better and speeds up resolution.';
    
    return 'I\'m your CiviSense AI assistant! I can help with reporting issues, understanding our AI prioritization, community voting, viewing maps, checking statistics, and navigating the platform. What would you like to know?';
  };

  const getSmartSuggestions = (text) => {
    const lower = text.toLowerCase();
    if (lower.includes('report')) return ['How does AI prioritization work?', 'Can I report offline?', 'How to add photos?'];
    if (lower.includes('vote')) return ['How does community voting work?', 'View issues on map', 'Check resolution statistics'];
    if (lower.includes('map')) return ['How to vote on issues?', 'Understanding priority colors', 'Report a new issue'];
    if (lower.includes('stats')) return ['How is resolution rate calculated?', 'View community engagement', 'Compare with other cities'];
    return ['Report an issue', 'View statistics', 'How voting works', 'Use offline features'];
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'fixed', bottom: 20, right: 20, zIndex: 1000,
          width: 60, height: 60, borderRadius: '50%',
          background: 'var(--accent1)', border: 'none', color: 'white',
          fontSize: 24, cursor: 'pointer', boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
        }}
      >
        {isOpen ? '×' : '🤖'}
      </button>

      {isOpen && (
        <div style={{
          position: 'fixed', bottom: 90, right: 20, zIndex: 1000,
          width: 350, height: 500, background: 'var(--glass)',
          backdropFilter: 'blur(8px)', borderRadius: 16,
          boxShadow: '0 10px 40px rgba(0,0,0,0.6)', display: 'flex',
          flexDirection: 'column'
        }}>
          <div style={{ padding: 16, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            <h3>CiviSense AI Assistant</h3>
          </div>

          <div style={{ flex: 1, padding: 16, overflowY: 'auto' }}>
            {messages.map(msg => (
              <div key={msg.id} style={{
                marginBottom: 12, padding: 12, borderRadius: 12,
                background: msg.sender === 'bot' ? 'rgba(155,93,229,0.15)' : 'rgba(241,91,181,0.15)',
                alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '85%',
                border: `1px solid ${msg.sender === 'bot' ? 'rgba(155,93,229,0.3)' : 'rgba(241,91,181,0.3)'}`
              }}>
                <div className="small" style={{lineHeight: 1.4}}>{msg.text}</div>
                {msg.sender === 'bot' && (
                  <div className="small" style={{marginTop: 4, opacity: 0.7, fontSize: 11}}>
                    CiviSense AI • {new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </div>
                )}
              </div>
            ))}
            {isTyping && (
              <div style={{
                marginBottom: 12, padding: 12, borderRadius: 12,
                background: 'rgba(155,93,229,0.15)',
                border: '1px solid rgba(155,93,229,0.3)',
                maxWidth: '85%'
              }}>
                <div className="small">CiviSense AI is thinking...</div>
                <div style={{display: 'flex', gap: 4, marginTop: 8}}>
                  <div style={{width: 6, height: 6, borderRadius: '50%', background: 'var(--accent1)', animation: 'pulse 1.5s infinite'}} />
                  <div style={{width: 6, height: 6, borderRadius: '50%', background: 'var(--accent1)', animation: 'pulse 1.5s infinite 0.2s'}} />
                  <div style={{width: 6, height: 6, borderRadius: '50%', background: 'var(--accent1)', animation: 'pulse 1.5s infinite 0.4s'}} />
                </div>
              </div>
            )}
          </div>

          <div style={{ padding: 16 }}>
            {quickReplies.length > 0 && (
              <div style={{ marginBottom: 12 }}>
                <div className="small" style={{marginBottom: 8, opacity: 0.8}}>Suggested questions:</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {quickReplies.slice(0, 4).map(reply => (
                    <button 
                      key={reply}
                      onClick={() => handleSend(reply)}
                      disabled={isTyping}
                      style={{
                        padding: '6px 12px', borderRadius: 16, border: '1px solid rgba(155,93,229,0.3)',
                        background: 'rgba(155,93,229,0.1)', color: 'var(--text)', fontSize: 11, 
                        cursor: isTyping ? 'not-allowed' : 'pointer',
                        opacity: isTyping ? 0.5 : 1,
                        transition: 'all 0.2s ease'
                      }}
                    >
                      {reply}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div style={{ display: 'flex', gap: 8 }}>
              <input 
                className="input"
                placeholder="Ask me anything..."
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && handleSend()}
                style={{ flex: 1 }}
              />
              <button className="btn" onClick={() => handleSend()}>Send</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}