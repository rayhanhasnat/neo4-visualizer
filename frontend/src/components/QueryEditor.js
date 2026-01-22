import React, { useState } from 'react';
import { Play, Terminal } from 'lucide-react';
import './QueryEditor.css';

function QueryEditor({ onExecute }) {
  const [query, setQuery] = useState('MATCH (n)-[r]->(m) RETURN n, r, m LIMIT 25');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleExecute = async () => {
    if (!query.trim()) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const res = await onExecute(query);
      setResult(res);
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      handleExecute();
    }
  };

  return (
    <div className="panel-section query-editor">
      <h3>
        <Terminal size={16} />
        Cypher Query
      </h3>
      <div className="query-input-container">
        <textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Enter Cypher query..."
          rows={4}
          spellCheck={false}
        />
        <button
          className="btn btn-primary btn-sm execute-btn"
          onClick={handleExecute}
          disabled={loading || !query.trim()}
        >
          <Play size={14} />
          {loading ? 'Running...' : 'Run (Ctrl+Enter)'}
        </button>
      </div>
      
      {error && (
        <div className="query-error">
          {error}
        </div>
      )}
      
      {result && (
        <div className="query-result">
          <div className="result-stats">
            <span>{result.nodes?.length || 0} nodes</span>
            <span>{result.relationships?.length || 0} relationships</span>
            <span>{result.records?.length || 0} records</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default QueryEditor;
