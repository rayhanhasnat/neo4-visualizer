import React, { useState, useCallback } from 'react';
import ConnectionForm from './components/ConnectionForm';
import GraphVisualization from './components/GraphVisualization';
import QueryEditor from './components/QueryEditor';
import SearchBar from './components/SearchBar';
import FilterPanel from './components/FilterPanel';
import DetailsPanel from './components/DetailsPanel';
import Pagination from './components/Pagination';
import { Database, LogOut } from 'lucide-react';
import * as api from './api';
import './App.css';

function App() {
  const [connectionId, setConnectionId] = useState(null);
  const [graphData, setGraphData] = useState({ nodes: [], relationships: [] });
  const [selectedItem, setSelectedItem] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [labels, setLabels] = useState([]);
  const [relationshipTypes, setRelationshipTypes] = useState([]);
  const [pagination, setPagination] = useState({
    skip: 0,
    limit: 100,
    totalNodes: 0,
    totalRelationships: 0,
  });

  const handleConnect = async (uri, username, password) => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.connect(uri, username, password);
      setConnectionId(result.connection_id);
      
      // Fetch initial data
      const [graphResult, labelsResult, typesResult] = await Promise.all([
        api.getAllGraph(result.connection_id, 0, 100),
        api.getLabels(result.connection_id),
        api.getRelationshipTypes(result.connection_id),
      ]);
      
      setGraphData({
        nodes: graphResult.nodes,
        relationships: graphResult.relationships,
      });
      setPagination({
        skip: 0,
        limit: 100,
        totalNodes: graphResult.total_nodes,
        totalRelationships: graphResult.total_relationships,
      });
      setLabels(labelsResult.labels);
      setRelationshipTypes(typesResult.relationship_types);
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
    } finally {
      setLoading(false);
    }
  };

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
    }
  };

  const handleQueryExecute = async (query) => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.executeQuery(connectionId, query);
      if (result.nodes.length > 0 || result.relationships.length > 0) {
        setGraphData({
          nodes: result.nodes,
          relationships: result.relationships,
        });
      }
      return result;
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (searchTerm, searchType) => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.search(connectionId, searchTerm, searchType);
      setGraphData({
        nodes: result.nodes,
        relationships: result.relationships,
      });
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = async (filters) => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.filterGraph(connectionId, {
        ...filters,
        skip: pagination.skip,
        limit: pagination.limit,
      });
      setGraphData({
        nodes: result.nodes,
        relationships: result.relationships,
      });
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetFilters = async () => {
    setLoading(true);
    try {
      const result = await api.getAllGraph(connectionId, 0, 100);
      setGraphData({
        nodes: result.nodes,
        relationships: result.relationships,
      });
      setPagination({
        skip: 0,
        limit: 100,
        totalNodes: result.total_nodes,
        totalRelationships: result.total_relationships,
      });
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleNodeClick = useCallback(async (node) => {
    try {
      const details = await api.getNodeDetails(connectionId, node.internal_id);
      setSelectedItem({ type: 'node', data: details });
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
    }
  }, [connectionId]);

  const handleRelationshipClick = useCallback(async (relationship) => {
    try {
      const details = await api.getRelationshipDetails(connectionId, relationship.internal_id);
      setSelectedItem({ type: 'relationship', data: details });
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
    }
  }, [connectionId]);

  const handlePageChange = async (newSkip) => {
    setLoading(true);
    try {
      const result = await api.getAllGraph(connectionId, newSkip, pagination.limit);
      setGraphData({
        nodes: result.nodes,
        relationships: result.relationships,
      });
      setPagination(prev => ({ ...prev, skip: newSkip }));
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!connectionId) {
    return (
      <div className="app-container">
        <div className="login-page">
          <div className="login-header">
            <Database size={48} className="logo-icon" />
            <h1>Neo4j Visualizer</h1>
            <p>Connect to your Neo4j database to visualize and explore your graph data</p>
          </div>
          <ConnectionForm onConnect={handleConnect} loading={loading} error={error} />
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-left">
          <Database size={28} className="logo-icon" />
          <h1>Neo4j Visualizer</h1>
        </div>
        <div className="header-right">
          <span className="connection-status">
            Connected: {connectionId}
          </span>
          <button onClick={handleDisconnect} className="disconnect-btn">
            <LogOut size={18} />
            Disconnect
          </button>
        </div>
      </header>

      <div className="main-content">
        <aside className="left-panel">
          <SearchBar onSearch={handleSearch} />
          <FilterPanel
            labels={labels}
            relationshipTypes={relationshipTypes}
            onFilter={handleFilter}
            onReset={handleResetFilters}
          />
          <QueryEditor onExecute={handleQueryExecute} />
        </aside>

        <main className="center-panel">
          {error && (
            <div className="error-banner">
              {error}
              <button onClick={() => setError(null)}>×</button>
            </div>
          )}
          {loading && <div className="loading-overlay">Loading...</div>}
          <GraphVisualization
            nodes={graphData.nodes}
            relationships={graphData.relationships}
            onNodeClick={handleNodeClick}
            onRelationshipClick={handleRelationshipClick}
          />
          <Pagination
            skip={pagination.skip}
            limit={pagination.limit}
            total={pagination.totalNodes}
            onPageChange={handlePageChange}
          />
        </main>

        <aside className="right-panel">
          <DetailsPanel
            selectedItem={selectedItem}
            onNodeClick={handleNodeClick}
            onClose={() => setSelectedItem(null)}
          />
        </aside>
      </div>
    </div>
  );
}

export default App;
