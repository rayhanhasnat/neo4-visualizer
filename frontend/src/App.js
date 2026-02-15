import React, { useState, useCallback, useRef, useEffect } from 'react';
import ConnectionForm from './components/ConnectionForm';
import GraphVisualization from './components/GraphVisualization';
import DataViewer from './components/DataViewer';
import QueryEditor from './components/QueryEditor';
import SearchBar from './components/SearchBar';
import FilterPanel from './components/FilterPanel';
import SchemaViewer from './components/SchemaViewer';
import CollapsibleSection from './components/CollapsibleSection';
import DetailsPanel from './components/DetailsPanel';
import Toolbar from './components/Toolbar';
import StatsBar from './components/StatsBar';
import Toast from './components/Toast';
import { Database, LogOut, PanelLeftClose, PanelRightClose, PanelLeftOpen, PanelRightOpen, Loader2, Network, Code, RotateCcw, Search, Filter, Terminal, ArrowLeft } from 'lucide-react';
import * as api from './api';
import './App.css';

function App() {
  // Check if we have saved credentials to determine initial state
  const hasSavedConnection = () => {
    try {
      const saved = localStorage.getItem('neo4j_connection');
      if (saved) {
        const { uri, username, password } = JSON.parse(saved);
        return !!(uri && username && password);
      }
    } catch (e) {}
    return false;
  };

  const [connectionId, setConnectionId] = useState(null);
  const [isReconnecting, setIsReconnecting] = useState(hasSavedConnection());
  const [graphData, setGraphData] = useState({ nodes: [], relationships: [] });
  const [selectedItem, setSelectedItem] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [labels, setLabels] = useState([]);
  const [relationshipTypes, setRelationshipTypes] = useState([]);
  const [propertyKeys, setPropertyKeys] = useState([]);
  const [schemaPatterns, setSchemaPatterns] = useState([]);
  const [leftPanelOpen, setLeftPanelOpen] = useState(true);
  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  const [highlightedNodes, setHighlightedNodes] = useState(new Set());
  const [viewMode, setViewMode] = useState('graph'); // 'graph' or 'data'
  const [queryResult, setQueryResult] = useState(null);
  const [graphHistory, setGraphHistory] = useState([]); // Stack of previous graph states for "go back" feature
  const [graphSearchTerm, setGraphSearchTerm] = useState(''); // Search term for highlighting nodes in graph view
  const graphRef = useRef();

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleConnect = async (uri, username, password) => {
    setLoading(true);
    try {
      const result = await api.connect(uri, username, password);
      setConnectionId(result.connection_id);
      
      // Save connection details to localStorage
      localStorage.setItem('neo4j_connection', JSON.stringify({ uri, username, password }));
      
      const [graphResult, labelsResult, typesResult, propertyKeysResult, schemaResult] = await Promise.all([
        api.getAllGraph(result.connection_id),
        api.getLabels(result.connection_id),
        api.getRelationshipTypes(result.connection_id),
        api.getPropertyKeys(result.connection_id),
        api.getSchema(result.connection_id),
      ]);
      
      const initialGraphData = {
        nodes: graphResult.nodes,
        relationships: graphResult.relationships,
      };
      setGraphData(initialGraphData);
      setGraphHistory([]);
      setLabels(labelsResult.labels);
      setRelationshipTypes(typesResult.relationship_types);
      setPropertyKeys(propertyKeysResult.property_keys);
      setSchemaPatterns(schemaResult.schema_patterns);
      showToast('Connected successfully!', 'success');
    } catch (err) {
      showToast(err.response?.data?.detail || err.message, 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Auto-reconnect on page load if saved credentials exist
  useEffect(() => {
    const savedConnection = localStorage.getItem('neo4j_connection');
    if (savedConnection && !connectionId) {
      try {
        const { uri, username, password } = JSON.parse(savedConnection);
        if (uri && username && password) {
          handleConnect(uri, username, password).catch(() => {
            // If auto-reconnect fails, clear saved credentials and show login
            localStorage.removeItem('neo4j_connection');
            setIsReconnecting(false);
          });
        } else {
          setIsReconnecting(false);
        }
      } catch (err) {
        console.error('Failed to auto-reconnect:', err);
        localStorage.removeItem('neo4j_connection');
        setIsReconnecting(false);
      }
    } else if (!savedConnection) {
      setIsReconnecting(false);
    }
  }, []);

  const handleDisconnect = async () => {
    if (connectionId) {
      try {
        await api.disconnect(connectionId);
      } catch (err) {
        console.error('Disconnect error:', err);
      }
      setConnectionId(null);
      setGraphData({ nodes: [], relationships: [] });
      setSelectedItem(null);
      setLabels([]);
      setRelationshipTypes([]);
      setPropertyKeys([]);
      setSchemaPatterns([]);
      setIsReconnecting(false);
      
      // Remove connection details from localStorage
      localStorage.removeItem('neo4j_connection');
    }
  };

  const handleQueryExecute = async (query) => {
    setLoading(true);
    try {
      const result = await api.executeQuery(connectionId, query);
      setQueryResult(result);
      if (result.nodes.length > 0 || result.relationships.length > 0) {
        setGraphData({
          nodes: result.nodes,
          relationships: result.relationships,
        });
        showToast(`Query returned ${result.nodes.length} nodes and ${result.relationships.length} relationships`, 'success');
      } else {
        showToast('Query executed successfully (no graph data returned)', 'info');
      }
      return result;
    } catch (err) {
      showToast(err.response?.data?.detail || err.message, 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (searchTerm, searchType) => {
    setLoading(true);
    try {
      const result = await api.search(connectionId, searchTerm, searchType);
      setGraphData({
        nodes: result.nodes,
        relationships: result.relationships,
      });
      setHighlightedNodes(new Set(result.nodes.map(n => n.id)));
      showToast(`Found ${result.nodes.length} nodes and ${result.relationships.length} relationships`, 'success');
    } catch (err) {
      showToast(err.response?.data?.detail || err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = async (filters) => {
    setLoading(true);
    try {
      const result = await api.filterGraph(connectionId, filters);
      setGraphData({
        nodes: result.nodes,
        relationships: result.relationships,
      });
      showToast(`Filter applied: ${result.nodes.length} nodes`, 'success');
    } catch (err) {
      showToast(err.response?.data?.detail || err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleResetFilters = async () => {
    setLoading(true);
    try {
      const result = await api.getAllGraph(connectionId);
      setGraphData({
        nodes: result.nodes,
        relationships: result.relationships,
      });
      setHighlightedNodes(new Set());
      showToast('Filters reset', 'info');
    } catch (err) {
      showToast(err.response?.data?.detail || err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleResetAll = async () => {
    setLoading(true);
    try {
      const result = await api.getAllGraph(connectionId);
      const resetData = {
        nodes: result.nodes,
        relationships: result.relationships,
      };
      setGraphData(resetData);
      setGraphHistory([]);
      setSelectedItem(null);
      setHighlightedNodes(new Set());
      setViewMode('graph');
      setQueryResult(null);
      showToast('View reset to initial state', 'success');
    } catch (err) {
      showToast(err.response?.data?.detail || err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGoBack = () => {
    if (graphHistory.length > 0) {
      const newHistory = [...graphHistory];
      const previousState = newHistory.pop();
      setGraphHistory(newHistory);
      setGraphData(previousState);
      setSelectedItem(null);
      setHighlightedNodes(new Set());
    }
  };

  const handleNodeClick = useCallback(async (node) => {
    try {
      const details = await api.getNodeDetails(connectionId, node.internal_id);
      setSelectedItem({ type: 'node', data: details });
      setRightPanelOpen(true);
      
      // Filter graph to show only clicked node and its related nodes
      const clickedNode = details.node;
      const relatedNodes = [
        ...details.incoming_relationships.map(r => r.node),
        ...details.outgoing_relationships.map(r => r.node),
      ];
      const relatedRelationships = [
        ...details.incoming_relationships.map(r => r.relationship),
        ...details.outgoing_relationships.map(r => r.relationship),
      ];
      
      // Create unique nodes set (clicked node + related nodes)
      const nodesMap = new Map();
      nodesMap.set(clickedNode.id, clickedNode);
      relatedNodes.forEach(n => nodesMap.set(n.id, n));
      
      const newGraphData = {
        nodes: Array.from(nodesMap.values()),
        relationships: relatedRelationships,
      };
      
      // Push current state to history before changing
      setGraphHistory(prev => [...prev, graphData]);
      setGraphData(newGraphData);
      setHighlightedNodes(new Set([clickedNode.id]));
    } catch (err) {
      showToast(err.response?.data?.detail || err.message, 'error');
    }
  }, [connectionId, graphData]);

  const handleRelationshipClick = useCallback(async (relationship) => {
    try {
      const details = await api.getRelationshipDetails(connectionId, relationship.internal_id);
      setSelectedItem({ type: 'relationship', data: details });
      setRightPanelOpen(true);
    } catch (err) {
      showToast(err.response?.data?.detail || err.message, 'error');
    }
  }, [connectionId]);

  const handlePropertyKeySelect = async (propertyKey) => {
    setLoading(true);
    try {
      const result = await api.getNodesByProperty(connectionId, propertyKey);
      setGraphData({
        nodes: result.nodes,
        relationships: result.relationships,
      });
      setHighlightedNodes(new Set(result.nodes.map(n => n.id)));
      showToast(`Found ${result.nodes.length} nodes with property "${propertyKey}"`, 'success');
    } catch (err) {
      showToast(err.response?.data?.detail || err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSchemaPatternClick = async (pattern) => {
    setLoading(true);
    try {
      const result = await api.filterGraph(connectionId, {
        node_labels: [pattern.start_label, pattern.end_label],
        relationship_types: [pattern.relationship_type],
      });
      setGraphData({
        nodes: result.nodes,
        relationships: result.relationships,
      });
      setHighlightedNodes(new Set(result.nodes.map(n => n.id)));
      showToast(`Showing pattern: ${pattern.pattern}`, 'success');
    } catch (err) {
      showToast(err.response?.data?.detail || err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleZoomIn = () => graphRef.current?.zoomIn();
  const handleZoomOut = () => graphRef.current?.zoomOut();
  const handleZoomFit = () => graphRef.current?.zoomToFit();
  const handleCenterGraph = () => graphRef.current?.centerAt(0, 0, 1000);

  // Handle graph search - highlight nodes matching the search term
  const handleGraphSearch = useCallback((searchTerm) => {
    setGraphSearchTerm(searchTerm);
    if (!searchTerm.trim()) {
      setHighlightedNodes(new Set());
      return;
    }
    const term = searchTerm.toLowerCase();
    const matchingNodeIds = graphData.nodes
      .filter(node => {
        // Search in labels
        if (node.labels.some(label => label.toLowerCase().includes(term))) return true;
        // Search in title (name, first_name, last_name, title, display or id property)
        const title = node.properties.name || node.properties.first_name || node.properties.last_name || node.properties.title || node.properties.display || node.properties.id || '';
        return String(title).toLowerCase().includes(term);
      })
      .map(node => node.id);
    setHighlightedNodes(new Set(matchingNodeIds));
  }, [graphData.nodes]);

  // Handle legend label click - highlight all nodes with that label
  const handleLabelClick = useCallback((label) => {
    const matchingNodeIds = graphData.nodes
      .filter(node => node.labels.includes(label))
      .map(node => node.id);
    setHighlightedNodes(new Set(matchingNodeIds));
    setGraphSearchTerm(''); // Clear search box when clicking legend
  }, [graphData.nodes]);

  // Show login page only if not connected AND not reconnecting
  if (!connectionId && !isReconnecting) {
    return (
      <div className="app-container">
        <div className="login-page">
          <div className="login-header">
            <div className="logo-container">
              <Database size={56} className="logo-icon" />
              <div className="logo-glow"></div>
            </div>
            <h1>Neo4j Visualizer</h1>
            <p>Connect to your Neo4j database to visualize and explore your graph data</p>
          </div>
          <ConnectionForm onConnect={handleConnect} loading={loading} />
          {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-left">
          <Database size={24} className="logo-icon" />
          <h1>Neo4j Visualizer</h1>
          <div className="connection-badge">
            <span className="connection-dot"></span>
            Connected
          </div>
        </div>
        <div className="header-center">
          <StatsBar
            nodeCount={graphData.nodes.length}
            relationshipCount={graphData.relationships.length}
            labels={labels}
            relationshipTypes={relationshipTypes}
          />
        </div>
        <div className="header-right">
          <button onClick={handleResetAll} className="reset-btn" title="Reset to initial state">
            <RotateCcw size={16} />
            Reset
          </button>
          <button onClick={handleDisconnect} className="disconnect-btn">
            <LogOut size={16} />
            Disconnect
          </button>
        </div>
      </header>

      <div className="main-content">
        <aside className={`left-panel ${leftPanelOpen ? 'open' : 'closed'}`}>
          <button 
            className="panel-toggle left"
            onClick={() => setLeftPanelOpen(!leftPanelOpen)}
            title={leftPanelOpen ? 'Collapse panel' : 'Expand panel'}
          >
            {leftPanelOpen ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
          </button>
          {leftPanelOpen && (
            <div className="panel-content">
              <CollapsibleSection title="Search" icon={Search} defaultOpen={true}>
                <SearchBar onSearch={handleSearch} />
              </CollapsibleSection>
              <CollapsibleSection title="Filters" icon={Filter} defaultOpen={true} badge={labels.length + relationshipTypes.length}>
                <FilterPanel
                  labels={labels}
                  relationshipTypes={relationshipTypes}
                  propertyKeys={propertyKeys}
                  onFilter={handleFilter}
                  onReset={handleResetFilters}
                  onPropertyKeySelect={handlePropertyKeySelect}
                />
              </CollapsibleSection>
              <CollapsibleSection title="Query Editor" icon={Terminal} defaultOpen={false}>
                <QueryEditor onExecute={handleQueryExecute} />
              </CollapsibleSection>
            </div>
          )}
        </aside>

        <main className="center-panel">
          {loading && (
            <div className="loading-overlay">
              <Loader2 size={32} className="spinner" />
              <span>Loading...</span>
            </div>
          )}
          <div className="view-toggle">
            <button
              className={`view-toggle-btn ${viewMode === 'graph' ? 'active' : ''}`}
              onClick={() => setViewMode('graph')}
            >
              <Network size={16} />
              Graph
            </button>
            <button
              className={`view-toggle-btn ${viewMode === 'schema' ? 'active' : ''}`}
              onClick={() => setViewMode('schema')}
            >
              <Network size={16} />
              Schema
            </button>
            <button
              className={`view-toggle-btn ${viewMode === 'data' ? 'active' : ''}`}
              onClick={() => setViewMode('data')}
            >
              <Code size={16} />
              Data
            </button>
          </div>
          {viewMode === 'graph' ? (
            <>
              {graphHistory.length > 0 && (
                <button className="go-back-btn" onClick={handleGoBack}>
                  <ArrowLeft size={16} />
                  Go Back
                </button>
              )}
              <Toolbar
                onZoomIn={handleZoomIn}
                onZoomOut={handleZoomOut}
                onZoomFit={handleZoomFit}
                onCenter={handleCenterGraph}
              />
              <GraphVisualization
                ref={graphRef}
                nodes={graphData.nodes}
                relationships={graphData.relationships}
                onNodeClick={handleNodeClick}
                onRelationshipClick={handleRelationshipClick}
                onLabelClick={handleLabelClick}
                highlightedNodes={highlightedNodes}
                selectedItem={selectedItem}
                searchTerm={graphSearchTerm}
                onSearchChange={handleGraphSearch}
              />
            </>
          ) : viewMode === 'schema' ? (
            <div className="schema-panel">
              <SchemaViewer
                schemaPatterns={schemaPatterns}
                onPatternClick={handleSchemaPatternClick}
              />
            </div>
          ) : (
            <>
              {graphHistory.length > 0 && (
                <button className="go-back-btn" onClick={handleGoBack}>
                  <ArrowLeft size={16} />
                  Go Back
                </button>
              )}
              <DataViewer
                nodes={graphData.nodes}
                relationships={graphData.relationships}
                queryResult={queryResult}
                onNodeClick={handleNodeClick}
                onRelationshipClick={handleRelationshipClick}
              />
            </>
          )}
        </main>

        <aside className={`right-panel ${rightPanelOpen ? 'open' : 'closed'}`}>
          <button 
            className="panel-toggle right"
            onClick={() => setRightPanelOpen(!rightPanelOpen)}
            title={rightPanelOpen ? 'Collapse panel' : 'Expand panel'}
          >
            {rightPanelOpen ? <PanelRightClose size={18} /> : <PanelRightOpen size={18} />}
          </button>
          {rightPanelOpen && (
            <div className="panel-content">
              <DetailsPanel
                selectedItem={selectedItem}
                onNodeClick={handleNodeClick}
                onClose={() => setSelectedItem(null)}
              />
            </div>
          )}
        </aside>
      </div>
      
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

export default App;
