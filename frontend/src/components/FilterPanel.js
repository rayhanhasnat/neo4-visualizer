import React, { useState } from 'react';
import { Filter, RotateCcw } from 'lucide-react';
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

  return (
    <div className="panel-section filter-panel">
      <h3>
        <Filter size={16} />
        Filters
      </h3>

      {labels.length > 0 && (
        <div className="filter-group">
          <label className="filter-group-label">Node Labels</label>
          <div className="checkbox-group">
            {labels.map(label => (
              <label
                key={label}
                className={`checkbox-label ${selectedLabels.includes(label) ? 'checked' : ''}`}
              >
                <input
                  type="checkbox"
                  checked={selectedLabels.includes(label)}
                  onChange={() => handleLabelChange(label)}
                />
                {label}
              </label>
            ))}
          </div>
        </div>
      )}

      {relationshipTypes.length > 0 && (
        <div className="filter-group">
          <label className="filter-group-label">Relationship Types</label>
          <div className="checkbox-group">
            {relationshipTypes.map(type => (
              <label
                key={type}
                className={`checkbox-label ${selectedRelTypes.includes(type) ? 'checked' : ''}`}
              >
                <input
                  type="checkbox"
                  checked={selectedRelTypes.includes(type)}
                  onChange={() => handleRelTypeChange(type)}
                />
                {type}
              </label>
            ))}
          </div>
        </div>
      )}

      <div className="filter-actions">
        <button className="btn btn-primary btn-sm" onClick={handleApplyFilter}>
          <Filter size={14} />
          Apply Filters
        </button>
        <button className="btn btn-secondary btn-sm" onClick={handleReset}>
          <RotateCcw size={14} />
          Reset
        </button>
      </div>
    </div>
  );
}

export default FilterPanel;
