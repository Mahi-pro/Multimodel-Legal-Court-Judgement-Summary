import React, { useState } from 'react';

const Adhikaar = () => {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const sampleQueries = [
    "My landlord is not giving back my security deposit",
    "My company has not paid my salary for two months",
    "I was terminated from my job without notice"
  ];

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    const userMessage = { role: 'user', content: query };
    setMessages(prev => [...prev, userMessage]);
    setQuery('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/adhikaar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: userMessage.content })
      });
      
      const data = await response.json();
      
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: data.answer || data.error || 'Unknown error occurred'
      }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Connection error. Is the backend running?' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSampleClick = (sample) => {
    setQuery(sample);
  };

  return (
    <div className="page-container glass-panel" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div className="page-header" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1rem' }}>
        <h2>⚖️ ADHIKAAR</h2>
        <p style={{ fontStyle: 'italic', color: 'var(--accent-gold)', margin: 0 }}>"Information is the currency of democracy."</p>
      </div>

      <div className="chat-container" style={{ flexGrow: 1, overflowY: 'auto', marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem', paddingRight: '0.5rem' }}>
        {messages.length === 0 ? (
          <div style={{ textAlign: 'center', marginTop: 'auto', marginBottom: 'auto', color: 'var(--text-secondary)' }}>
            <h3>How can I help you with Indian law today?</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'center', marginTop: '1rem' }}>
              {sampleQueries.map((q, i) => (
                <button 
                  key={i} 
                  onClick={() => handleSampleClick(q)}
                  style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', fontSize: '0.9rem', width: '80%' }}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div key={idx} style={{ 
              alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
              background: msg.role === 'user' ? 'var(--nav-bg)' : 'var(--bg-secondary)',
              padding: '1rem',
              borderRadius: '8px',
              maxWidth: '80%',
              border: msg.role === 'assistant' ? '1px solid var(--border-color)' : 'none'
            }}>
              {msg.role === 'assistant' ? (
                <div className="prose" dangerouslySetInnerHTML={{ 
                  __html: msg.content.replace(/\n\n/g, '<br/><br/>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                }} />
              ) : (
                msg.content
              )}
            </div>
          ))
        )}
        {loading && (
          <div style={{ alignSelf: 'flex-start', background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '8px', fontStyle: 'italic' }}>
            Consulting legal texts...
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '0.5rem' }}>
        <input 
          type="text" 
          value={query} 
          onChange={(e) => setQuery(e.target.value)} 
          placeholder="Describe your legal issue..."
          disabled={loading}
          style={{ marginBottom: 0 }}
        />
        <button type="submit" disabled={loading || !query.trim()}>Ask</button>
      </form>
    </div>
  );
};

export default Adhikaar;
