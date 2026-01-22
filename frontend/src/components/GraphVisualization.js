import React, { useRef, useCallback, useMemo, useEffect, useState } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import './GraphVisualization.css';

const LABEL_COLORS = [
  '#60a5fa', '#a78bfa', '#34d399', '#fbbf24', '#f87171',
  '#fb923c', '#e879f9', '#22d3d8', '#84cc16', '#f472b6'
];

function GraphVisualization({ nodes, relationships, onNodeClick, onRelationshipClick }) {
  const graphRef = useRef();
  const containerRef = useRef();
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight - 50
        });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  const labelColorMap = useMemo(() => {
    const map = {};
    const allLabels = [...new Set(nodes.flatMap(n => n.labels))];
    allLabels.forEach((label, i) => {
      map[label] = LABEL_COLORS[i % LABEL_COLORS.length];
    });
    return map;
  }, [nodes]);

  const graphData = useMemo(() => {
    const nodeMap = new Map(nodes.map(n => [n.id, n]));
    
    const graphNodes = nodes.map(node => ({
      ...node,
      nodeId: node.id,
      color: labelColorMap[node.labels[0]] || '#60a5fa',
      label: node.labels[0] || 'Node',
      displayName: node.properties.name || node.properties.title || node.properties.id || node.labels[0] || 'Node'
    }));

    const graphLinks = relationships
      .filter(rel => nodeMap.has(rel.start_node_id) && nodeMap.has(rel.end_node_id))
      .map(rel => ({
        ...rel,
        source: rel.start_node_id,
        target: rel.end_node_id,
        relType: rel.type
      }));

    return { nodes: graphNodes, links: graphLinks };
  }, [nodes, relationships, labelColorMap]);

  const handleNodeClick = useCallback((node) => {
    if (onNodeClick) {
      onNodeClick(node);
    }
  }, [onNodeClick]);

  const handleLinkClick = useCallback((link) => {
    if (onRelationshipClick) {
      onRelationshipClick(link);
    }
  }, [onRelationshipClick]);

  const nodeCanvasObject = useCallback((node, ctx, globalScale) => {
    const label = node.displayName;
    const fontSize = Math.max(12 / globalScale, 4);
    ctx.font = `${fontSize}px Inter, sans-serif`;
    
    const nodeRadius = 8;
    
    // Draw node circle
    ctx.beginPath();
    ctx.arc(node.x, node.y, nodeRadius, 0, 2 * Math.PI);
    ctx.fillStyle = node.color;
    ctx.fill();
    
    // Draw border
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1.5 / globalScale;
    ctx.stroke();
    
    // Draw label
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#e4e4e7';
    
    const maxWidth = 80 / globalScale;
    let displayLabel = label;
    if (ctx.measureText(label).width > maxWidth) {
      displayLabel = label.substring(0, 10) + '...';
    }
    
    ctx.fillText(displayLabel, node.x, node.y + nodeRadius + 2);
  }, []);

  const linkCanvasObject = useCallback((link, ctx, globalScale) => {
    const start = link.source;
    const end = link.target;
    
    if (typeof start !== 'object' || typeof end !== 'object') return;
    
    // Draw line
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.5)';
    ctx.lineWidth = 1.5 / globalScale;
    ctx.stroke();
    
    // Draw arrow
    const angle = Math.atan2(end.y - start.y, end.x - start.x);
    const arrowLength = 8 / globalScale;
    const nodeRadius = 8;
    
    const arrowX = end.x - Math.cos(angle) * (nodeRadius + 2);
    const arrowY = end.y - Math.sin(angle) * (nodeRadius + 2);
    
    ctx.beginPath();
    ctx.moveTo(arrowX, arrowY);
    ctx.lineTo(
      arrowX - arrowLength * Math.cos(angle - Math.PI / 6),
      arrowY - arrowLength * Math.sin(angle - Math.PI / 6)
    );
    ctx.lineTo(
      arrowX - arrowLength * Math.cos(angle + Math.PI / 6),
      arrowY - arrowLength * Math.sin(angle + Math.PI / 6)
    );
    ctx.closePath();
    ctx.fillStyle = 'rgba(167, 139, 250, 0.8)';
    ctx.fill();
    
    // Draw relationship type label
    const midX = (start.x + end.x) / 2;
    const midY = (start.y + end.y) / 2;
    const fontSize = Math.max(10 / globalScale, 3);
    ctx.font = `${fontSize}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(167, 139, 250, 0.9)';
    ctx.fillText(link.relType, midX, midY - 5 / globalScale);
  }, []);

  useEffect(() => {
    if (graphRef.current && graphData.nodes.length > 0) {
      setTimeout(() => {
        graphRef.current.zoomToFit(400, 50);
      }, 500);
    }
  }, [graphData]);

  return (
    <div className="graph-visualization" ref={containerRef}>
      <div className="graph-legend">
        {Object.entries(labelColorMap).map(([label, color]) => (
          <div key={label} className="legend-item">
            <span className="legend-color" style={{ backgroundColor: color }}></span>
            <span className="legend-label">{label}</span>
          </div>
        ))}
      </div>
      <div className="graph-stats">
        <span>{graphData.nodes.length} nodes</span>
        <span>{graphData.links.length} relationships</span>
      </div>
      {graphData.nodes.length > 0 ? (
        <ForceGraph2D
          ref={graphRef}
          width={dimensions.width}
          height={dimensions.height}
          graphData={graphData}
          nodeCanvasObject={nodeCanvasObject}
          linkCanvasObject={linkCanvasObject}
          onNodeClick={handleNodeClick}
          onLinkClick={handleLinkClick}
          nodePointerAreaPaint={(node, color, ctx) => {
            ctx.beginPath();
            ctx.arc(node.x, node.y, 12, 0, 2 * Math.PI);
            ctx.fillStyle = color;
            ctx.fill();
          }}
          linkPointerAreaPaint={(link, color, ctx) => {
            const start = link.source;
            const end = link.target;
            if (typeof start !== 'object' || typeof end !== 'object') return;
            ctx.beginPath();
            ctx.moveTo(start.x, start.y);
            ctx.lineTo(end.x, end.y);
            ctx.strokeStyle = color;
            ctx.lineWidth = 10;
            ctx.stroke();
          }}
          backgroundColor="#0d1117"
          cooldownTicks={100}
          d3AlphaDecay={0.02}
          d3VelocityDecay={0.3}
        />
      ) : (
        <div className="graph-empty">
          <p>No data to display</p>
          <p>Run a query or load graph data to visualize</p>
        </div>
      )}
    </div>
  );
}

export default GraphVisualization;
