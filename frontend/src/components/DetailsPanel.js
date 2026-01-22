import React from 'react';
import { X, Circle, ArrowRight, ArrowLeft, Info, Link2 } from 'lucide-react';
import './DetailsPanel.css';

function DetailsPanel({ selectedItem, onNodeClick, onClose }) {
  if (!selectedItem) {
    return (
      <div className="details-panel">
        <div className="empty-state">
          <Info size={48} />
          <p>Select a node or relationship to view details</p>
        </div>
      </div>
    );
  }

  const { type, data } = selectedItem;

  const renderProperties = (properties) => {
    if (!properties || Object.keys(properties).length === 0) {
      return <p className="no-properties">No properties</p>;
    }

    return (
      <div className="property-list">
        {Object.entries(properties).map(([key, value]) => (
          <div key={key} className="property-item">
            <span className="property-key">{key}</span>
            <span className="property-value">
              {typeof value === 'object' ? JSON.stringify(value) : String(value)}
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
            <Circle size={20} className="node-icon" />
            <div>
              <h2>Node Details</h2>
              <div className="labels-container">
                {node.labels.map(label => (
                  <span key={label} className="tag">{label}</span>
                ))}
              </div>
            </div>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="details-section">
          <h4>Properties</h4>
          {renderProperties(node.properties)}
        </div>

        <div className="details-section">
          <h4>
            <Link2 size={14} />
            Relationships ({total_relationships})
          </h4>

          {incoming_relationships.length > 0 && (
            <div className="relationship-group">
              <span className="relationship-direction">
                <ArrowLeft size={14} />
                Incoming ({incoming_relationships.length})
              </span>
              <div className="relationship-list">
                {incoming_relationships.map((rel, idx) => (
                  <div
                    key={idx}
                    className="relationship-item"
                    onClick={() => onNodeClick(rel.node)}
                  >
                    <span className="relationship-node">
                      {rel.node.properties.name || rel.node.labels[0] || 'Node'}
                    </span>
                    <span className="relationship-arrow">→</span>
                    <span className="relationship-type">{rel.relationship.type}</span>
                    <span className="relationship-arrow">→</span>
                    <span className="relationship-node current">this</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {outgoing_relationships.length > 0 && (
            <div className="relationship-group">
              <span className="relationship-direction">
                <ArrowRight size={14} />
                Outgoing ({outgoing_relationships.length})
              </span>
              <div className="relationship-list">
                {outgoing_relationships.map((rel, idx) => (
                  <div
                    key={idx}
                    className="relationship-item"
                    onClick={() => onNodeClick(rel.node)}
                  >
                    <span className="relationship-node current">this</span>
                    <span className="relationship-arrow">→</span>
                    <span className="relationship-type">{rel.relationship.type}</span>
                    <span className="relationship-arrow">→</span>
                    <span className="relationship-node">
                      {rel.node.properties.name || rel.node.labels[0] || 'Node'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {total_relationships === 0 && (
            <p className="no-relationships">No relationships</p>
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
            <ArrowRight size={20} className="rel-icon" />
            <div>
              <h2>Relationship Details</h2>
              <span className="tag tag-relationship">{relationship.type}</span>
            </div>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="details-section">
          <h4>Properties</h4>
          {renderProperties(relationship.properties)}
        </div>

        <div className="details-section">
          <h4>Connected Nodes</h4>
          <div className="connected-nodes">
            <div
              className="connected-node"
              onClick={() => onNodeClick(start_node)}
            >
              <span className="node-label">Start Node</span>
              <div className="node-info">
                <div className="labels-container">
                  {start_node.labels.map(label => (
                    <span key={label} className="tag">{label}</span>
                  ))}
                </div>
                <span className="node-name">
                  {start_node.properties.name || start_node.properties.title || 'Node'}
                </span>
              </div>
            </div>

            <div className="connection-arrow">
              <ArrowRight size={24} />
              <span className="connection-type">{relationship.type}</span>
            </div>

            <div
              className="connected-node"
              onClick={() => onNodeClick(end_node)}
            >
              <span className="node-label">End Node</span>
              <div className="node-info">
                <div className="labels-container">
                  {end_node.labels.map(label => (
                    <span key={label} className="tag">{label}</span>
                  ))}
                </div>
                <span className="node-name">
                  {end_node.properties.name || end_node.properties.title || 'Node'}
                </span>
              </div>
            </div>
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
