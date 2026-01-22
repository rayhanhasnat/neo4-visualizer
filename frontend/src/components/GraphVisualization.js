import React, { useRef, useCallback, useMemo, useEffect, useState, forwardRef, useImperativeHandle } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { Database } from 'lucide-react';
import './GraphVisualization.css';

const LABEL_COLORS = [
  '#60a5fa', '#a78bfa', '#34d399', '#fbbf24', '#f87171',
  '#fb923c', '#e879f9', '#22d3d8', '#84cc16', '#f472b6'
];

const GraphVisualization = forwardRef(({ nodes, relationships, onNodeClick, onRelationshipClick, highlightedNodes = new Set(), selectedItem }, ref) => {
  const graphRef = useRef();
  const containerRef = useRef();
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [hoveredNode, setHoveredNode] = useState(null);
  const [hoveredLink, setHoveredLink] = useState(null);

  useImperativeHandle(ref, () => ({
    zoomIn: () => graphRef.current?.zoom(graphRef.current.zoom() * 1.3, 300),
    zoomOut: () => graphRef.current?.zoom(graphRef.current.zoom() / 1.3, 300),
    zoomToFit: () => graphRef.current?.zoomToFit(400, 50),
    centerAt: (x, y, ms) => graphRef.current?.centerAt(x, y, ms),
  }));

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
    
    // Use ResizeObserver to detect container size changes (e.g., panel collapse)
    const resizeObserver = new ResizeObserver(() => {
      updateDimensions();
    });
    
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    
    return () => {
      window.removeEventListener('resize', updateDimensions);
      resizeObserver.disconnect();
    };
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

  const isNodeSelected = useCallback((node) => {
    if (!selectedItem) return false;
    if (selectedItem.type === 'node') {
      return selectedItem.data.node.id === node.id;
    }
    if (selectedItem.type === 'relationship') {
      return selectedItem.data.start_node.id === node.id || selectedItem.data.end_node.id === node.id;
    }
    return false;
  }, [selectedItem]);

  const nodeCanvasObject = useCallback((node, ctx, globalScale) => {
    // Skip rendering if coordinates are not yet defined
    if (!Number.isFinite(node.x) || !Number.isFinite(node.y)) return;
    
    const label = node.displayName;
    const fontSize = Math.max(12 / globalScale, 4);
    ctx.font = `600 ${fontSize}px Inter, sans-serif`;
    
    const isHovered = hoveredNode === node;
    const isHighlighted = highlightedNodes.has(node.id);
    const isSelected = isNodeSelected(node);
    const baseRadius = 10;
    const nodeRadius = isHovered || isSelected ? baseRadius * 1.3 : baseRadius;
    
    // Draw glow for highlighted/selected nodes
    if (isHighlighted || isSelected || isHovered) {
      ctx.beginPath();
      ctx.arc(node.x, node.y, nodeRadius + 6, 0, 2 * Math.PI);
      const gradient = ctx.createRadialGradient(node.x, node.y, nodeRadius, node.x, node.y, nodeRadius + 8);
      gradient.addColorStop(0, isSelected ? 'rgba(96, 165, 250, 0.4)' : 'rgba(255, 255, 255, 0.2)');
      gradient.addColorStop(1, 'transparent');
      ctx.fillStyle = gradient;
      ctx.fill();
    }
    
    // Draw node circle with gradient
    ctx.beginPath();
    ctx.arc(node.x, node.y, nodeRadius, 0, 2 * Math.PI);
    const nodeGradient = ctx.createRadialGradient(
      node.x - nodeRadius * 0.3, node.y - nodeRadius * 0.3, 0,
      node.x, node.y, nodeRadius
    );
    nodeGradient.addColorStop(0, lightenColor(node.color, 30));
    nodeGradient.addColorStop(1, node.color);
    ctx.fillStyle = nodeGradient;
    ctx.fill();
    
    // Draw border
    ctx.strokeStyle = isSelected ? '#60a5fa' : isHovered ? '#ffffff' : 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = (isSelected || isHovered ? 2.5 : 1.5) / globalScale;
    ctx.stroke();
    
    // Draw label with background
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    
    const maxWidth = 100 / globalScale;
    let displayLabel = label;
    const textWidth = ctx.measureText(label).width;
    if (textWidth > maxWidth) {
      displayLabel = label.substring(0, 12) + '...';
    }
    
    const labelY = node.y + nodeRadius + 4;
    const padding = 3 / globalScale;
    const labelWidth = ctx.measureText(displayLabel).width;
    
    // Label background
    ctx.fillStyle = 'rgba(13, 17, 23, 0.85)';
    ctx.beginPath();
    ctx.roundRect(
      node.x - labelWidth / 2 - padding,
      labelY - padding,
      labelWidth + padding * 2,
      fontSize + padding * 2,
      3 / globalScale
    );
    ctx.fill();
    
    // Label text
    ctx.fillStyle = isHovered || isSelected ? '#ffffff' : '#e4e4e7';
    ctx.fillText(displayLabel, node.x, labelY);
  }, [hoveredNode, highlightedNodes, isNodeSelected]);

  const isLinkSelected = useCallback((link) => {
    if (!selectedItem || selectedItem.type !== 'relationship') return false;
    return selectedItem.data.relationship.id === link.id;
  }, [selectedItem]);

  const linkCanvasObject = useCallback((link, ctx, globalScale) => {
    const start = link.source;
    const end = link.target;
    
    if (typeof start !== 'object' || typeof end !== 'object') return;
    // Skip rendering if coordinates are not yet defined
    if (!Number.isFinite(start.x) || !Number.isFinite(start.y) || 
        !Number.isFinite(end.x) || !Number.isFinite(end.y)) return;
    
    const isHovered = hoveredLink === link;
    const isSelected = isLinkSelected(link);
    const lineWidth = (isHovered || isSelected ? 3 : 1.5) / globalScale;
    const linkColor = isSelected ? '#60a5fa' : isHovered ? '#c4b5fd' : 'rgba(167, 139, 250, 0.5)';
    
    // Draw line with curve for better visibility
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.strokeStyle = linkColor;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
    
    // Draw arrow
    const angle = Math.atan2(end.y - start.y, end.x - start.x);
    const arrowLength = (isHovered || isSelected ? 10 : 8) / globalScale;
    const nodeRadius = 12;
    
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
    ctx.fillStyle = isSelected ? '#60a5fa' : isHovered ? '#c4b5fd' : 'rgba(167, 139, 250, 0.8)';
    ctx.fill();
    
    // Draw relationship type label with background
    const midX = (start.x + end.x) / 2;
    const midY = (start.y + end.y) / 2;
    const fontSize = Math.max((isHovered || isSelected ? 11 : 9) / globalScale, 3);
    ctx.font = `500 ${fontSize}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    const labelText = link.relType;
    const textWidth = ctx.measureText(labelText).width;
    const padding = 4 / globalScale;
    
    // Label background
    ctx.fillStyle = 'rgba(13, 17, 23, 0.9)';
    ctx.beginPath();
    ctx.roundRect(
      midX - textWidth / 2 - padding,
      midY - fontSize / 2 - padding - 2 / globalScale,
      textWidth + padding * 2,
      fontSize + padding * 2,
      3 / globalScale
    );
    ctx.fill();
    
    ctx.fillStyle = isSelected ? '#60a5fa' : isHovered ? '#c4b5fd' : 'rgba(167, 139, 250, 0.95)';
    ctx.fillText(labelText, midX, midY - 2 / globalScale);
  }, [hoveredLink, isLinkSelected]);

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
          onNodeHover={setHoveredNode}
          onLinkHover={setHoveredLink}
          nodePointerAreaPaint={(node, color, ctx) => {
            ctx.beginPath();
            ctx.arc(node.x, node.y, 16, 0, 2 * Math.PI);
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
            ctx.lineWidth = 12;
            ctx.stroke();
          }}
          backgroundColor="#0a0e14"
          cooldownTicks={100}
          d3AlphaDecay={0.02}
          d3VelocityDecay={0.3}
          enableNodeDrag={true}
          enableZoomInteraction={true}
          enablePanInteraction={true}
        />
      ) : (
        <div className="graph-empty">
          <Database size={64} className="empty-icon" />
          <h3>No Graph Data</h3>
          <p>Run a Cypher query or load data to visualize your graph</p>
        </div>
      )}
    </div>
  );
});

function lightenColor(color, percent) {
  const num = parseInt(color.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = (num >> 16) + amt;
  const G = (num >> 8 & 0x00FF) + amt;
  const B = (num & 0x0000FF) + amt;
  return '#' + (
    0x1000000 +
    (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
    (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
    (B < 255 ? (B < 1 ? 0 : B) : 255)
  ).toString(16).slice(1);
}

export default GraphVisualization;
