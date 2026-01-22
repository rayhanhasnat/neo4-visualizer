import React, { useState } from 'react';
import { Filter, RotateCcw, Tag, GitBranch, Check } from 'lucide-react';
import './FilterPanel.css';

function FilterPanel({ labels, relationshipTypes, onFilter, onReset }) {
  const [selectedLabels, setSelectedLabels] = useState([]);
  const [selectedRelTypes, setSelectedRelTypes] = useState([]);

  const handleLabelChange = (label) => {
    setSelectedLabels(prev =>
      prev.includes(label)
        ? prev.filter(l => l !== label)
        : [...prev, label]
    );
  };

  const handleRelTypeChange = (type) => {
    setSelectedRelTypes(prev =>
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const handleApplyFilter = () => {
    onFilter({
      node_labels: selectedLabels.length > 0 ? selectedLabels : null,
      relationship_types: selectedRelTypes.length > 0 ? selectedRelTypes : null,
    });
  };

  const handleReset = () => {
    setSelectedLabels([]);
    setSelectedRelTypes([]);
    onReset();
  };

  const hasFilters = selectedLabels.length > 0 || selectedRelTypes.length > 0;

  return (
    <div className="panel-section filter-panel">
      <div className="filter-header">
        <h3>
          <Filter size={14} />
          Filters
        </h3>
        {hasFilters && (
          <span className="active-filters-badge">
            {selectedLabels.length + selectedRelTypes.length} active
          </span>
        )}
      </div>

      {labels.length > 0 && (
        <div className="filter-group">
          <div className="filter-group-header">
            <Tag size={12} />
            <span>Node Labels</span>
            <span className="filter-count">{labels.length}</span>
          </div>
          <div className="filter-chips">
            {labels.map(label => (
              <button
                key={label}
                className={`filter-chip ${selectedLabels.includes(label) ? 'selected' : ''}`}
                onClick={() => handleLabelChange(label)}
              >
                {selectedLabels.includes(label) && <Check size={12} />}
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {relationshipTypes.length > 0 && (
        <div className="filter-group">
          <div className="filter-group-header">
            <GitBranch size={12} />
            <span>Relationship Types</span>
            <span className="filter-count">{relationshipTypes.length}</span>
          </div>
          <div className="filter-chips">
            {relationshipTypes.map(type => (
              <button
                key={type}
                className={`filter-chip relationship ${selectedRelTypes.includes(type) ? 'selected' : ''}`}
                onClick={() => handleRelTypeChange(type)}
              >
                {selectedRelTypes.includes(type) && <Check size={12} />}
                {type}
              </button>
            ))}
          </div>
        </div>
      )}

      {(labels.length > 0 || relationshipTypes.length > 0) && (
        <div className="filter-actions">
          <button 
            className="btn btn-primary btn-sm" 
            onClick={handleApplyFilter}
            disabled={!hasFilters}
          >
            <Filter size={14} />
            Apply
          </button>
          <button 
            className="btn btn-secondary btn-sm" 
            onClick={handleReset}
            disabled={!hasFilters}
          >
            <RotateCcw size={14} />
            Reset
          </button>
        </div>
      )}

      {labels.length === 0 && relationshipTypes.length === 0 && (
        <div className="no-filters">
          <p>No labels or relationship types available</p>
        </div>
      )}
    </div>
  );
}

export default FilterPanel;
