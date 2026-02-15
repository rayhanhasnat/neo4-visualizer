import React, { useRef, useMemo, useEffect, useState, forwardRef, useImperativeHandle } from 'react';
import { Network } from 'vis-network';
import { DataSet } from 'vis-data';
import { Database, ChevronDown, ChevronUp, Search, X } from 'lucide-react';
import './GraphVisualization.css';

const LABEL_COLORS = [
  '#60a5fa', '#a78bfa', '#34d399', '#fbbf24', '#f87171',
  '#fb923c', '#e879f9', '#22d3d8', '#84cc16', '#f472b6'
];

const GraphVisualization = forwardRef(({ nodes, relationships, onNodeClick, onRelationshipClick, onLabelClick, highlightedNodes = new Set(), selectedItem, searchTerm = '', onSearchChange }, ref) => {
  const containerRef = useRef();
  const networkRef = useRef(null);
  const nodesDataSetRef = useRef(null);
  const edgesDataSetRef = useRef(null);
  const [legendCollapsed, setLegendCollapsed] = useState(false);
  const [searchCollapsed, setSearchCollapsed] = useState(false);

  useImperativeHandle(ref, () => ({
    zoomIn: () => {
      if (networkRef.current) {
        const scale = networkRef.current.getScale();
        networkRef.current.moveTo({ scale: scale * 1.3 });
      }
    },
    zoomOut: () => {
      if (networkRef.current) {
        const scale = networkRef.current.getScale();
        networkRef.current.moveTo({ scale: scale / 1.3 });
      }
    },
    zoomToFit: () => {
      if (networkRef.current) {
        networkRef.current.fit({ animation: true });
      }
    },
    centerAt: () => {
      if (networkRef.current) {
        networkRef.current.fit({ animation: true });
      }
    },
  }));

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
    
    const visNodes = nodes.map(node => ({
      id: node.id,
      label: node.properties.name || node.properties.first_name || node.properties.last_name || node.properties.title || node.properties.display|| node.properties.id || node.labels[0] || 'Node',
      title: `${node.labels.join(', ')}\n${Object.entries(node.properties).map(([k, v]) => `${k}: ${v}`).join('\n')}`,
      color: {
        background: labelColorMap[node.labels[0]] || '#60a5fa',
        border: 'rgba(255, 255, 255, 0.3)',
        highlight: {
          background: labelColorMap[node.labels[0]] || '#60a5fa',
          border: '#60a5fa',
        },
        hover: {
          background: labelColorMap[node.labels[0]] || '#60a5fa',
          border: '#ffffff',
        },
      },
      font: {
        color: '#e5e7eb',
        size: 12,
        face: 'Inter, sans-serif',
      },
      borderWidth: 2,
      borderWidthSelected: 3,
      originalData: node,
    }));

    const visEdges = relationships
      .filter(rel => nodeMap.has(rel.start_node_id) && nodeMap.has(rel.end_node_id))
      .map(rel => ({
        id: rel.id,
        from: rel.start_node_id,
        to: rel.end_node_id,
        label: rel.type,
        title: `${rel.type}\n${Object.entries(rel.properties || {}).map(([k, v]) => `${k}: ${v}`).join('\n')}`,
        arrows: {
          to: {
            enabled: true,
            scaleFactor: 0.8,
          },
        },
        color: {
          color: 'rgba(167, 139, 250, 0.6)',
          highlight: '#60a5fa',
          hover: '#c4b5fd',
        },
        font: {
          color: '#a78bfa',
          size: 10,
          face: 'Inter, sans-serif',
          background: 'rgba(13, 17, 23, 0.95)',
          strokeWidth: 0,
        },
        smooth: {
          type: 'curvedCW',
          roundness: 0.2,
        },
        width: 2,
        selectionWidth: 3,
        hoverWidth: 3,
        originalData: rel,
      }));

    return { nodes: visNodes, edges: visEdges };
  }, [nodes, relationships, labelColorMap]);

  const options = useMemo(() => ({
    nodes: {
      shape: 'dot',
      size: 20,
      shadow: {
        enabled: true,
        color: 'rgba(0, 0, 0, 0.3)',
        size: 10,
        x: 2,
        y: 2,
      },
    },
    edges: {
      smooth: {
        type: 'curvedCW',
        roundness: 0.2,
      },
      shadow: {
        enabled: true,
        color: 'rgba(0, 0, 0, 0.2)',
        size: 5,
        x: 1,
        y: 1,
      },
    },
    physics: {
      enabled: true,
      solver: 'forceAtlas2Based',
      forceAtlas2Based: {
        gravitationalConstant: -50,
        centralGravity: 0.01,
        springLength: 150,
        springConstant: 0.08,
        damping: 0.4,
        avoidOverlap: 0.5,
      },
      stabilization: {
        enabled: true,
        iterations: 200,
        updateInterval: 25,
      },
    },
    interaction: {
      hover: true,
      tooltipDelay: 200,
      hideEdgesOnDrag: false,
      hideEdgesOnZoom: false,
      navigationButtons: false,
      keyboard: {
        enabled: true,
        speed: { x: 10, y: 10, zoom: 0.02 },
        bindToWindow: false,
      },
      zoomView: true,
      dragView: true,
    },
    layout: {
      improvedLayout: true,
      randomSeed: 42,
    },
  }), []);

  useEffect(() => {
    if (!containerRef.current || graphData.nodes.length === 0) return;

    // Create DataSets
    nodesDataSetRef.current = new DataSet(graphData.nodes);
    edgesDataSetRef.current = new DataSet(graphData.edges);

    const data = {
      nodes: nodesDataSetRef.current,
      edges: edgesDataSetRef.current,
    };

    // Create network
    networkRef.current = new Network(containerRef.current, data, options);

    // Event handlers
    networkRef.current.on('click', (params) => {
      if (params.nodes.length > 0) {
        const nodeId = params.nodes[0];
        const nodeData = nodesDataSetRef.current.get(nodeId);
        if (nodeData && onNodeClick) {
          onNodeClick(nodeData.originalData);
        }
      } else if (params.edges.length > 0) {
        const edgeId = params.edges[0];
        const edgeData = edgesDataSetRef.current.get(edgeId);
        if (edgeData && onRelationshipClick) {
          onRelationshipClick(edgeData.originalData);
        }
      }
    });

    // Fit after stabilization
    networkRef.current.once('stabilizationIterationsDone', () => {
      networkRef.current.fit({ animation: true });
    });

    return () => {
      if (networkRef.current) {
        networkRef.current.destroy();
        networkRef.current = null;
      }
    };
  }, [graphData, options, onNodeClick, onRelationshipClick]);

  // Handle highlighted nodes
  useEffect(() => {
    if (!nodesDataSetRef.current || !networkRef.current) return;

    const updates = [];
    nodesDataSetRef.current.forEach((node) => {
      const isHighlighted = highlightedNodes.has(node.id);
      // Get original color from the node's label
      const originalLabel = node.originalData?.labels?.[0];
      const originalColor = labelColorMap[originalLabel] || '#60a5fa';
      
      updates.push({
        id: node.id,
        size: isHighlighted ? 35 : 20,
        borderWidth: isHighlighted ? 4 : 2,
        font: {
          ...node.font,
          size: isHighlighted ? 16 : 12,
          bold: isHighlighted,
        },
        color: {
          ...node.color,
          border: isHighlighted ? '#fbbf24' : 'rgba(255, 255, 255, 0.3)',
          background: isHighlighted ? '#fbbf24' : originalColor,
        },
        shadow: isHighlighted ? {
          enabled: true,
          color: 'rgba(251, 191, 36, 0.5)',
          size: 20,
          x: 0,
          y: 0,
        } : {
          enabled: true,
          color: 'rgba(0, 0, 0, 0.3)',
          size: 10,
          x: 2,
          y: 2,
        },
      });
    });
    nodesDataSetRef.current.update(updates);
  }, [highlightedNodes, labelColorMap]);

  // Handle selected item
  useEffect(() => {
    if (!networkRef.current) return;

    if (selectedItem) {
      if (selectedItem.type === 'node') {
        networkRef.current.selectNodes([selectedItem.data.node.id]);
      } else if (selectedItem.type === 'relationship') {
        networkRef.current.selectEdges([selectedItem.data.relationship.id]);
      }
    } else {
      networkRef.current.unselectAll();
    }
  }, [selectedItem]);

  return (
    <div className="graph-visualization">
      <div className="graph-controls">
        <div className={`graph-legend ${legendCollapsed ? 'collapsed' : ''}`}>
          <button 
            className="legend-toggle"
            onClick={() => setLegendCollapsed(!legendCollapsed)}
            title={legendCollapsed ? 'Expand legend' : 'Collapse legend'}
          >
            <span>Legend</span>
            {legendCollapsed ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          {!legendCollapsed && (
            <div className="legend-items">
              {Object.entries(labelColorMap).map(([label, color]) => (
                <div 
                  key={label} 
                  className="legend-item clickable"
                  onClick={() => onLabelClick && onLabelClick(label)}
                  title={`Click to highlight ${label} nodes`}
                >
                  <span className="legend-color" style={{ backgroundColor: color }}></span>
                  <span className="legend-label">{label}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className={`graph-search-box ${searchCollapsed ? 'collapsed' : ''}`}>
          <button 
            className="search-toggle"
            onClick={() => setSearchCollapsed(!searchCollapsed)}
            title={searchCollapsed ? 'Expand search' : 'Collapse search'}
          >
            <Search size={14} />
            <span>Search</span>
            {searchCollapsed ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          {!searchCollapsed && (
            <div className="search-content">
              <input
                type="text"
                placeholder="Search nodes..."
                value={searchTerm}
                onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
                className="graph-search-input"
              />
              {searchTerm && (
                <button 
                  className="graph-search-clear" 
                  onClick={() => onSearchChange && onSearchChange('')}
                >
                  <X size={14} />
                </button>
              )}
              {searchTerm && highlightedNodes.size > 0 && (
                <span className="graph-search-count">{highlightedNodes.size} found</span>
              )}
            </div>
          )}
        </div>
      </div>
      {graphData.nodes.length > 0 ? (
        <div 
          ref={containerRef} 
          className="vis-network-container"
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

export default GraphVisualization;
