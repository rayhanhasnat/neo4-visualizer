import React, { useState } from 'react';
import { Play, Terminal, Loader2, Sparkles, History } from 'lucide-react';
import './QueryEditor.css';

const SAMPLE_QUERIES = [
  { label: 'All nodes & rels', query: 'MATCH (n)-[r]->(m) RETURN n, r, m LIMIT 50' },
  { label: 'All nodes', query: 'MATCH (n) RETURN n LIMIT 100' },
  { label: 'Node count', query: 'MATCH (n) RETURN count(n) as count' },
  { label: 'Labels', query: 'CALL db.labels()' },
];

function QueryEditor({ onExecute }) {
  const [query, setQuery] = useState('MATCH (n)-[r]->(m) RETURN n, r, m LIMIT 25');
  const [loading, setLoading] = useState(false);
  const [showSamples, setShowSamples] = useState(false);

  const handleExecute = async () => {
    if (!query.trim()) return;
    
    setLoading(true);
    
    try {
      await onExecute(query);
    } catch (err) {
      // Error handled by parent
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleExecute();
    }
  };

  const handleSampleClick = (sampleQuery) => {
    setQuery(sampleQuery);
    setShowSamples(false);
  };

  return (
    <div className="panel-section query-editor">
      <div className="query-header">
        <h3>
          <Terminal size={14} />
          Cypher Query
        </h3>
        <button 
          className="samples-toggle"
          onClick={() => setShowSamples(!showSamples)}
          title="Sample queries"
        >
          <Sparkles size={14} />
        </button>
      </div>

      {showSamples && (
        <div className="sample-queries">
          {SAMPLE_QUERIES.map((sample, idx) => (
            <button
              key={idx}
              className="sample-btn"
              onClick={() => handleSampleClick(sample.query)}
            >
              <History size={12} />
              {sample.label}
            </button>
          ))}
        </div>
      )}

      <div className="query-input-container">
        <textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Enter Cypher query..."
          rows={5}
          spellCheck={false}
        />
        <div className="query-actions">
          <span className="query-hint">Ctrl + Enter to run</span>
          <button
            className="btn btn-primary btn-sm execute-btn"
            onClick={handleExecute}
            disabled={loading || !query.trim()}
          >
            {loading ? (
              <>
                <Loader2 size={14} className="spinner" />
                Running...
              </>
            ) : (
              <>
                <Play size={14} />
                Run Query
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default QueryEditor;
