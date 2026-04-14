import React, { useState } from 'react';

const Predictor = () => {
  const [formData, setFormData] = useState({
    case_description: '',
    court_level: 'District',
    case_category: 'Civil'
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch('http://localhost:5000/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      setResult(data);
    } catch (err) {
      setResult({ error: "Failed to connect to predictor API." });
    } finally {
      setLoading(false);
    }
  };

  const getResultColor = (decision) => {
    if (decision === 'Won') return 'var(--success)';
    if (decision === 'Lost') return 'var(--danger)';
    return 'var(--warning)';
  };

  return (
    <div className="page-container" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="glass-panel" style={{ marginBottom: '2rem' }}>
        <h2 style={{ marginBottom: '1.5rem' }}>📊 Case Outcome Predictor</h2>
        
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Case Description</label>
            <textarea 
              rows={6}
              value={formData.case_description}
              onChange={(e) => setFormData({...formData, case_description: e.target.value})}
              placeholder="Describe the facts of the case..."
              required
            />
          </div>
          
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Court Level</label>
              <select 
                value={formData.court_level}
                onChange={(e) => setFormData({...formData, court_level: e.target.value})}
              >
                <option value="District">District Court</option>
                <option value="High Court">High Court</option>
                <option value="Supreme Court">Supreme Court</option>
              </select>
            </div>
            
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Case Category</label>
              <select 
                value={formData.case_category}
                onChange={(e) => setFormData({...formData, case_category: e.target.value})}
              >
                <option value="Civil">Civil</option>
                <option value="Criminal">Criminal</option>
                <option value="Constitutional">Constitutional</option>
                <option value="Administrative">Administrative</option>
              </select>
            </div>
          </div>
          
          <button type="submit" disabled={loading || !formData.case_description} style={{ width: '100%' }}>
            {loading ? 'Analyzing Case...' : 'Predict Outcome'}
          </button>
        </form>
      </div>

      {result && !result.error && (
        <div className="glass-panel result-card" style={{ 
          borderTop: `4px solid ${getResultColor(result.predicted_decision)}`,
          textAlign: 'center' 
        }}>
          <h3 style={{ color: getResultColor(result.predicted_decision) }}>{result.predicted_decision}</h3>
          
          <div style={{ display: 'flex', justifyContent: 'space-around', margin: '2rem 0' }}>
            <div>
              <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{result.confidence_score * 100}%</div>
              <div style={{ color: 'var(--text-secondary)' }}>Confidence ({result.confidence_tier})</div>
            </div>
            <div>
              <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{result.predicted_probability * 100}%</div>
              <div style={{ color: 'var(--text-secondary)' }}>Win Probability</div>
            </div>
          </div>
          
          <div style={{ width: '100%', backgroundColor: 'var(--bg-secondary)', height: '10px', borderRadius: '5px', overflow: 'hidden' }}>
            <div style={{ 
              height: '100%', 
              backgroundColor: getResultColor(result.predicted_decision),
              width: `${result.predicted_probability * 100}%`,
              transition: 'width 1s ease-in-out'
            }}></div>
          </div>
        </div>
      )}
      
      {result && result.error && (
        <div className="glass-panel" style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}>
          {result.error}
        </div>
      )}
    </div>
  );
};

export default Predictor;
