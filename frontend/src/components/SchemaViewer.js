import React, { useState } from 'react';
import { Network, ChevronRight, Circle, ArrowRight, Search, X } from 'lucide-react';
import './SchemaViewer.css';

function SchemaViewer({ schemaPatterns, onPatternClick }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedLabels, setExpandedLabels] = useState(new Set());

  if (!schemaPatterns || schemaPatterns.length === 0) {
    return (
      <div className="panel-section schema-viewer">
        <div className="schema-header">
          <h3>
            <Network size={14} />
            Schema Overview
          </h3>
        </div>
        <div className="no-schema">
          <p>No schema patterns available</p>
        </div>
      </div>
    );
  }

  // Group patterns by start label
  const groupedPatterns = schemaPatterns.reduce((acc, pattern) => {
    if (!acc[pattern.start_label]) {
      acc[pattern.start_label] = [];
    }
    acc[pattern.start_label].push(pattern);
    return acc;
  }, {});

  const filteredGroups = Object.entries(groupedPatterns).filter(([label, patterns]) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      label.toLowerCase().includes(term) ||
      patterns.some(p => 
        p.relationship_type.toLowerCase().includes(term) ||
        p.end_label.toLowerCase().includes(term)
      )
    );
  });

  const toggleLabel = (label) => {
    setExpandedLabels(prev => {
      const newSet = new Set(prev);
      if (newSet.has(label)) {
        newSet.delete(label);
      } else {
        newSet.add(label);
      }
      return newSet;
    });
  };

  const expandAll = () => {
    setExpandedLabels(new Set(Object.keys(groupedPatterns)));
  };

  const collapseAll = () => {
    setExpandedLabels(new Set());
  };

  return (
    <div className="panel-section schema-viewer">
      <div className="schema-header">
        <h3>
          <Network size={14} />
          Schema Overview
        </h3>
        <span className="schema-count">{schemaPatterns.length} patterns</span>
      </div>

      <div className="schema-search">
        <Search size={14} className="schema-search-icon" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search patterns..."
          className="schema-search-input"
        />
        {searchTerm && (
          <button className="schema-search-clear" onClick={() => setSearchTerm('')}>
            <X size={12} />
          </button>
        )}
      </div>

      <div className="schema-actions">
        <button className="schema-action-btn" onClick={expandAll}>Expand All</button>
        <button className="schema-action-btn" onClick={collapseAll}>Collapse All</button>
      </div>

      <div className="schema-patterns">
        {filteredGroups.map(([startLabel, patterns]) => (
          <div key={startLabel} className="schema-group">
            <button 
              className={`schema-group-header ${expandedLabels.has(startLabel) ? 'expanded' : ''}`}
              onClick={() => toggleLabel(startLabel)}
            >
              <ChevronRight size={14} className="expand-icon" />
              <Circle size={10} className="node-icon start" />
              <span className="label-name">{startLabel}</span>
              <span className="pattern-count">{patterns.length}</span>
            </button>
            
            {expandedLabels.has(startLabel) && (
              <div className="schema-group-content">
                {patterns.map((pattern, idx) => (
                  <div 
                    key={idx} 
                    className="schema-pattern"
                    onClick={() => onPatternClick && onPatternClick(pattern)}
                  >
                    <div className="pattern-visual">
                      <span className="pattern-start">
                        <Circle size={8} className="node-dot start" />
                        {pattern.start_label}
                      </span>
                      <span className="pattern-rel">
                        <span className="rel-line"></span>
                        <ArrowRight size={12} className="rel-arrow" />
                        <span className="rel-type">{pattern.relationship_type}</span>
                      </span>
                      <span className="pattern-end">
                        <Circle size={8} className="node-dot end" />
                        {pattern.end_label}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

        {filteredGroups.length === 0 && (
          <div className="no-results">
            <p>No patterns match "{searchTerm}"</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default SchemaViewer;
