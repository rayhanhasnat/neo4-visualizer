import React, { useState } from 'react';
import { X, Circle, ArrowRight, ArrowLeft, Info, Link2, ChevronRight, Hash, FileText, ExternalLink } from 'lucide-react';
import './DetailsPanel.css';

function DetailsPanel({ selectedItem, onNodeClick, onClose }) {
  const [activeTab, setActiveTab] = useState('properties');

  if (!selectedItem) {
    return (
      <div className="details-panel">
        <div className="empty-state">
          <div className="empty-icon-wrapper">
            <Info size={40} />
          </div>
          <h3>No Selection</h3>
          <p>Click on a node or relationship in the graph to view its details</p>
        </div>
      </div>
    );
  }

  const { type, data } = selectedItem;

  const renderProperties = (properties) => {
    if (!properties || Object.keys(properties).length === 0) {
      return (
        <div className="no-data">
          <FileText size={20} />
          <span>No properties</span>
        </div>
      );
    }

    return (
      <div className="property-list">
        {Object.entries(properties).map(([key, value]) => (
          <div key={key} className="property-item">
            <div className="property-header">
              <Hash size={12} />
              <span className="property-key">{key}</span>
            </div>
            <span className="property-value">
              {typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)}
            </span>
          </div>
        ))}
      </div>
    );
  };

  const renderNodeDetails = () => {
    const { node, incoming_relationships, outgoing_relationships, total_relationships } = data;

    return (
      <>
        <div className="details-header">
          <div className="details-title">
            <div className="icon-badge node">
              <Circle size={16} />
            </div>
            <div>
              <span className="details-type">Node</span>
              <h2>{node.properties.name || node.properties.title || node.labels[0] || 'Node'}</h2>
              <div className="labels-container">
                {node.labels.map(label => (
                  <span key={label} className="tag">{label}</span>
                ))}
              </div>
            </div>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="details-tabs">
          <button 
            className={`tab-btn ${activeTab === 'properties' ? 'active' : ''}`}
            onClick={() => setActiveTab('properties')}
          >
            <FileText size={14} />
            Properties
            <span className="tab-count">{Object.keys(node.properties).length}</span>
          </button>
          <button 
            className={`tab-btn ${activeTab === 'relationships' ? 'active' : ''}`}
            onClick={() => setActiveTab('relationships')}
          >
            <Link2 size={14} />
            Relationships
            <span className="tab-count">{total_relationships}</span>
          </button>
        </div>

        <div className="details-content">
          {activeTab === 'properties' && (
            <div className="tab-content">
              {renderProperties(node.properties)}
            </div>
          )}

          {activeTab === 'relationships' && (
            <div className="tab-content">
              {incoming_relationships.length > 0 && (
                <div className="relationship-group">
                  <div className="relationship-direction">
                    <ArrowLeft size={14} />
                    <span>Incoming</span>
                    <span className="count-badge">{incoming_relationships.length}</span>
                  </div>
                  <div className="relationship-list">
                    {incoming_relationships.map((rel, idx) => (
                      <div
                        key={idx}
                        className="relationship-item"
                        onClick={() => onNodeClick(rel.node)}
                      >
                        <div className="rel-content">
                          <span className="relationship-node">
                            {rel.node.properties.name || rel.node.labels[0] || 'Node'}
                          </span>
                          <ChevronRight size={14} className="rel-arrow" />
                          <span className="relationship-type">{rel.relationship.type}</span>
                          <ChevronRight size={14} className="rel-arrow" />
                          <span className="relationship-node current">this</span>
                        </div>
                        <ExternalLink size={14} className="rel-link-icon" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {outgoing_relationships.length > 0 && (
                <div className="relationship-group">
                  <div className="relationship-direction">
                    <ArrowRight size={14} />
                    <span>Outgoing</span>
                    <span className="count-badge">{outgoing_relationships.length}</span>
                  </div>
                  <div className="relationship-list">
                    {outgoing_relationships.map((rel, idx) => (
                      <div
                        key={idx}
                        className="relationship-item"
                        onClick={() => onNodeClick(rel.node)}
                      >
                        <div className="rel-content">
                          <span className="relationship-node current">this</span>
                          <ChevronRight size={14} className="rel-arrow" />
                          <span className="relationship-type">{rel.relationship.type}</span>
                          <ChevronRight size={14} className="rel-arrow" />
                          <span className="relationship-node">
                            {rel.node.properties.name || rel.node.labels[0] || 'Node'}
                          </span>
                        </div>
                        <ExternalLink size={14} className="rel-link-icon" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {total_relationships === 0 && (
                <div className="no-data">
                  <Link2 size={20} />
                  <span>No relationships</span>
                </div>
              )}
            </div>
          )}
        </div>
      </>
    );
  };

  const renderRelationshipDetails = () => {
    const { relationship, start_node, end_node } = data;

    return (
      <>
        <div className="details-header">
          <div className="details-title">
            <div className="icon-badge relationship">
              <ArrowRight size={16} />
            </div>
            <div>
              <span className="details-type">Relationship</span>
              <h2>{relationship.type}</h2>
            </div>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="details-content">
          <div className="connected-nodes-visual">
            <div
              className="connected-node-card"
              onClick={() => onNodeClick(start_node)}
            >
              <span className="node-role">Source</span>
              <div className="node-card-content">
                <div className="labels-container">
                  {start_node.labels.map(label => (
                    <span key={label} className="tag">{label}</span>
                  ))}
                </div>
                <span className="node-name">
                  {start_node.properties.name || start_node.properties.title || 'Node'}
                </span>
              </div>
              <ExternalLink size={14} className="card-link-icon" />
            </div>

            <div className="connection-visual">
              <div className="connection-line"></div>
              <span className="connection-type-badge">{relationship.type}</span>
              <div className="connection-line"></div>
              <ArrowRight size={16} className="connection-arrow-icon" />
            </div>

            <div
              className="connected-node-card"
              onClick={() => onNodeClick(end_node)}
            >
              <span className="node-role">Target</span>
              <div className="node-card-content">
                <div className="labels-container">
                  {end_node.labels.map(label => (
                    <span key={label} className="tag">{label}</span>
                  ))}
                </div>
                <span className="node-name">
                  {end_node.properties.name || end_node.properties.title || 'Node'}
                </span>
              </div>
              <ExternalLink size={14} className="card-link-icon" />
            </div>
          </div>

          <div className="section-divider"></div>

          <div className="properties-section">
            <h4>
              <FileText size={14} />
              Properties
              <span className="count-badge">{Object.keys(relationship.properties).length}</span>
            </h4>
            {renderProperties(relationship.properties)}
          </div>
        </div>
      </>
    );
  };

  return (
    <div className="details-panel">
      {type === 'node' ? renderNodeDetails() : renderRelationshipDetails()}
    </div>
  );
}

export default DetailsPanel;
