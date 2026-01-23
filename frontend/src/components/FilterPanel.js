import React, { useState } from 'react';
import { Filter, RotateCcw, Tag, GitBranch, Check, Key, ChevronDown } from 'lucide-react';
import './FilterPanel.css';

function FilterPanel({ labels, relationshipTypes, propertyKeys, onFilter, onReset, onPropertyKeySelect }) {
  const [selectedLabels, setSelectedLabels] = useState([]);
  const [selectedRelTypes, setSelectedRelTypes] = useState([]);
  const [selectedPropertyKey, setSelectedPropertyKey] = useState(null);
  const [expandedSections, setExpandedSections] = useState({
    labels: true,
    relationships: true,
    propertyKeys: true,
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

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
    setSelectedPropertyKey(null);
    onReset();
  };

  const handlePropertyKeyClick = (key) => {
    if (selectedPropertyKey === key) {
      setSelectedPropertyKey(null);
    } else {
      setSelectedPropertyKey(key);
      if (onPropertyKeySelect) {
        onPropertyKeySelect(key);
      }
    }
  };

  const hasFilters = selectedLabels.length > 0 || selectedRelTypes.length > 0;

  return (
    <div className="filter-panel">
      {hasFilters && (
        <div className="active-filters-indicator">
          <span className="active-filters-badge">
            {selectedLabels.length + selectedRelTypes.length} active
          </span>
        </div>
      )}

      {labels.length > 0 && (
        <div className={`filter-group ${expandedSections.labels ? 'expanded' : 'collapsed'}`}>
          <button className="filter-group-header" onClick={() => toggleSection('labels')}>
            <Tag size={12} />
            <span>Node Labels</span>
            <span className="filter-count">{labels.length}</span>
            <ChevronDown size={14} className="filter-chevron" />
          </button>
          {expandedSections.labels && (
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
          )}
        </div>
      )}

      {relationshipTypes.length > 0 && (
        <div className={`filter-group ${expandedSections.relationships ? 'expanded' : 'collapsed'}`}>
          <button className="filter-group-header" onClick={() => toggleSection('relationships')}>
            <GitBranch size={12} />
            <span>Relationship Types</span>
            <span className="filter-count">{relationshipTypes.length}</span>
            <ChevronDown size={14} className="filter-chevron" />
          </button>
          {expandedSections.relationships && (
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
          )}
        </div>
      )}

      {propertyKeys && propertyKeys.length > 0 && (
        <div className={`filter-group ${expandedSections.propertyKeys ? 'expanded' : 'collapsed'}`}>
          <button className="filter-group-header" onClick={() => toggleSection('propertyKeys')}>
            <Key size={12} />
            <span>Property Keys</span>
            <span className="filter-count">{propertyKeys.length}</span>
            <ChevronDown size={14} className="filter-chevron" />
          </button>
          {expandedSections.propertyKeys && (
            <div className="filter-chips">
              {propertyKeys.map(key => (
                <button
                  key={key}
                  className={`filter-chip property-key ${selectedPropertyKey === key ? 'selected' : ''}`}
                  onClick={() => handlePropertyKeyClick(key)}
                >
                  {selectedPropertyKey === key && <Check size={12} />}
                  {key}
                </button>
              ))}
            </div>
          )}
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

      {labels.length === 0 && relationshipTypes.length === 0 && (!propertyKeys || propertyKeys.length === 0) && (
        <div className="no-filters">
          <p>No labels, relationship types, or property keys available</p>
        </div>
      )}
    </div>
  );
}

export default FilterPanel;
