import React, { useState, useRef } from 'react';
import { Upload, File } from 'lucide-react';

const DocumentQA = () => {
  const [file, setFile] = useState(null);
  const [query, setQuery] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setResult('');

    const formData = new FormData();
    formData.append('file', file);
    if (query) {
      formData.append('query', query);
    }

    try {
      const response = await fetch('http://localhost:5000/api/document', {
        method: 'POST',
        body: formData, // Don't set Content-Type header, browser handles multipart boundaries
      });
      
      const data = await response.json();
      setResult(data.result || data.error || 'Error processing document');
    } catch (err) {
      setResult('Failed to connect to the backend server.');
    } finally {
      setLoading(false);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  return (
    <div className="page-container glass-panel" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
        <h2>📄 Document Q&A</h2>
        <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Upload a legal document to summarize it or ask specific questions.</p>
      </div>

      <div style={{ flexGrow: 1, display: 'flex', gap: '2rem' }}>
        <div style={{ flex: 1 }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            
            <div 
              onClick={triggerFileInput}
              style={{ 
                border: '2px dashed var(--border-color)', 
                borderRadius: '8px', 
                padding: '3rem 1rem', 
                textAlign: 'center',
                cursor: 'pointer',
                backgroundColor: 'var(--bg-secondary)',
                marginBottom: '1.5rem',
                transition: 'border-color 0.2s'
              }}
              onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--accent-gold)'}
              onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                style={{ display: 'none' }} 
                accept=".pdf,.txt,.docx"
              />
              {file ? (
                <>
                  <File size={48} style={{ color: 'var(--accent-gold)', marginBottom: '1rem' }} />
                  <p style={{ fontWeight: 'bold' }}>{file.name}</p>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </>
              ) : (
                <>
                  <Upload size={48} style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }} />
                  <p>Click or drag to drop a file</p>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Supports PDF, TXT, DOCX</p>
                </>
              )}
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Ask a question (Optional)</label>
              <textarea 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Leave blank for a general summary..."
                rows={4}
              />
            </div>

            <button type="submit" disabled={!file || loading} style={{ width: '100%', marginTop: 'auto' }}>
              {loading ? 'Processing Document...' : (query ? 'Find Answer' : 'Generate Summary')}
            </button>
          </form>
        </div>

        <div style={{ flex: 1, backgroundColor: 'var(--bg-secondary)', borderRadius: '8px', padding: '1.5rem', overflowY: 'auto' }}>
          <h3 style={{ marginTop: 0, marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Result</h3>
          {loading ? (
            <div style={{ fontStyle: 'italic', color: 'var(--text-secondary)' }}>Analyzing document...</div>
          ) : result ? (
            <div className="prose" dangerouslySetInnerHTML={{ 
              __html: result.replace(/\n/g, '<br/>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') 
            }} />
          ) : (
            <div style={{ color: 'var(--text-secondary)', textAlign: 'center', marginTop: '2rem' }}>
              Upload a document and press submit to see the analysis.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DocumentQA;
