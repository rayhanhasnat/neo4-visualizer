import React from 'react';
import { Circle, ArrowRightLeft, Tag, GitBranch } from 'lucide-react';
import './StatsBar.css';

function StatsBar({ nodeCount, relationshipCount, labels, relationshipTypes }) {
  return (
    <div className="stats-bar">
      <div className="stat-item" title="Nodes">
        <Circle size={14} className="stat-icon nodes" />
        <span className="stat-value">{nodeCount}</span>
        <span className="stat-label">nodes</span>
      </div>
      <div className="stat-item" title="Relationships">
        <ArrowRightLeft size={14} className="stat-icon relationships" />
        <span className="stat-value">{relationshipCount}</span>
        <span className="stat-label">rels</span>
      </div>
      <div className="stat-item" title="Node labels">
        <Tag size={14} className="stat-icon labels" />
        <span className="stat-value">{labels.length}</span>
        <span className="stat-label">labels</span>
      </div>
      <div className="stat-item" title="Relationship types">
        <GitBranch size={14} className="stat-icon types" />
        <span className="stat-value">{relationshipTypes.length}</span>
        <span className="stat-label">types</span>
      </div>
    </div>
  );
}

export default StatsBar;
