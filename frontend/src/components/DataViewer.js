import React, { useState, useMemo } from 'react';
import { Code, Table, FileText, Copy, Check, ChevronDown, ChevronRight, Search, X } from 'lucide-react';
import './DataViewer.css';

function DataViewer({ nodes, relationships, queryResult, onNodeClick, onRelationshipClick }) {
  const [activeTab, setActiveTab] = useState('json');
  const [copied, setCopied] = useState(false);
  const [expandedNodes, setExpandedNodes] = useState(new Set());
  const [tableSearch, setTableSearch] = useState('');

  const toggleExpand = (key) => {
    setExpandedNodes(prev => {
      const newSet = new Set(prev);
      if (newSet.has(key)) {
        newSet.delete(key);
      } else {
        newSet.add(key);
      }
      return newSet;
    });
  };

  const jsonData = useMemo(() => ({
    nodes: nodes.map(n => ({
      id: n.id,
      labels: n.labels,
      properties: n.properties
    })),
    relationships: relationships.map(r => ({
      id: r.id,
      type: r.type,
      startNodeId: r.start_node_id,
      endNodeId: r.end_node_id,
      properties: r.properties
    }))
  }), [nodes, relationships]);

  const rawData = useMemo(() => {
    if (queryResult?.records) {
      return queryResult.records;
    }
    return { nodes, relationships };
  }, [nodes, relationships, queryResult]);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const renderJsonValue = (value, key, depth = 0) => {
    if (value === null) return <span className="json-null">null</span>;
    if (typeof value === 'boolean') return <span className="json-boolean">{value.toString()}</span>;
    if (typeof value === 'number') return <span className="json-number">{value}</span>;
    if (typeof value === 'string') return <span className="json-string">"{value}"</span>;
    
    if (Array.isArray(value)) {
      if (value.length === 0) return <span className="json-bracket">[]</span>;
      const isExpanded = expandedNodes.has(key);
      return (
        <span className="json-array">
          <button className="expand-btn" onClick={() => toggleExpand(key)}>
            {isExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          </button>
          <span className="json-bracket">[</span>
          {!isExpanded && <span className="json-collapsed">{value.length} items</span>}
          {isExpanded && (
            <div className="json-content" style={{ marginLeft: (depth + 1) * 16 }}>
              {value.map((item, i) => (
                <div key={i} className="json-item">
                  {renderJsonValue(item, `${key}-${i}`, depth + 1)}
                  {i < value.length - 1 && <span className="json-comma">,</span>}
                </div>
              ))}
            </div>
          )}
          <span className="json-bracket">]</span>
        </span>
      );
    }
    
    if (typeof value === 'object') {
      const keys = Object.keys(value);
      if (keys.length === 0) return <span className="json-bracket">{'{}'}</span>;
      const isExpanded = expandedNodes.has(key);
      return (
        <span className="json-object">
          <button className="expand-btn" onClick={() => toggleExpand(key)}>
            {isExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          </button>
          <span className="json-bracket">{'{'}</span>
          {!isExpanded && <span className="json-collapsed">{keys.length} keys</span>}
          {isExpanded && (
            <div className="json-content" style={{ marginLeft: (depth + 1) * 16 }}>
              {keys.map((k, i) => (
                <div key={k} className="json-item">
                  <span className="json-key">"{k}"</span>
                  <span className="json-colon">: </span>
                  {renderJsonValue(value[k], `${key}-${k}`, depth + 1)}
                  {i < keys.length - 1 && <span className="json-comma">,</span>}
                </div>
              ))}
            </div>
          )}
          <span className="json-bracket">{'}'}</span>
        </span>
      );
    }
    
    return <span>{String(value)}</span>;
  };

  const renderJsonView = () => (
    <div className="json-view">
      <div className="view-header">
        <span className="view-info">{nodes.length} nodes, {relationships.length} relationships</span>
        <button 
          className="copy-btn"
          onClick={() => copyToClipboard(JSON.stringify(jsonData, null, 2))}
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <div className="json-content-wrapper">
        <pre className="json-tree">
          {renderJsonValue(jsonData, 'root', 0)}
        </pre>
      </div>
    </div>
  );

  const renderTableView = () => {
    const searchTerm = tableSearch.toLowerCase();
    
    const filteredNodes = nodes.filter(node => {
      if (!searchTerm) return true;
      const labelMatch = node.labels.some(l => l.toLowerCase().includes(searchTerm));
      const propMatch = Object.values(node.properties || {}).some(v => 
        String(v).toLowerCase().includes(searchTerm)
      );
      return labelMatch || propMatch;
    });
    
    const filteredRels = relationships.filter(rel => {
      if (!searchTerm) return true;
      const typeMatch = rel.type.toLowerCase().includes(searchTerm);
      const propMatch = Object.values(rel.properties || {}).some(v => 
        String(v).toLowerCase().includes(searchTerm)
      );
      return typeMatch || propMatch;
    });

    const nodeColumns = filteredNodes.length > 0 
      ? ['id', 'labels', ...new Set(filteredNodes.flatMap(n => Object.keys(n.properties || {})))]
      : [];
    
    const relColumns = filteredRels.length > 0
      ? ['id', 'type', 'startNodeId', 'endNodeId', ...new Set(filteredRels.flatMap(r => Object.keys(r.properties || {})))]
      : [];

    return (
      <div className="table-view">
        <div className="table-search">
          <Search size={16} className="table-search-icon" />
          <input
            type="text"
            value={tableSearch}
            onChange={(e) => setTableSearch(e.target.value)}
            placeholder="Search in table..."
            className="table-search-input"
          />
          {tableSearch && (
            <button className="table-search-clear" onClick={() => setTableSearch('')}>
              <X size={14} />
            </button>
          )}
        </div>
        {filteredNodes.length > 0 && (
          <div className="table-section">
            <h4>Nodes ({filteredNodes.length}{searchTerm && ` / ${nodes.length}`})</h4>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    {nodeColumns.map(col => (
                      <th key={col}>{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredNodes.map(node => (
                    <tr key={node.id} onClick={() => onNodeClick?.(node)} className="clickable-row">
                      <td className="cell-id">{node.id}</td>
                      <td className="cell-labels">
                        {node.labels.map(l => (
                          <span key={l} className="label-badge">{l}</span>
                        ))}
                      </td>
                      {nodeColumns.slice(2).map(col => (
                        <td key={col} className="cell-value">
                          {node.properties?.[col] !== undefined 
                            ? (typeof node.properties[col] === 'object' 
                                ? JSON.stringify(node.properties[col]) 
                                : String(node.properties[col]))
                            : '-'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {filteredRels.length > 0 && (
          <div className="table-section">
            <h4>Relationships ({filteredRels.length}{searchTerm && ` / ${relationships.length}`})</h4>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    {relColumns.map(col => (
                      <th key={col}>{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredRels.map(rel => (
                    <tr key={rel.id} onClick={() => onRelationshipClick?.(rel)} className="clickable-row">
                      <td className="cell-id">{rel.id}</td>
                      <td className="cell-type">
                        <span className="type-badge">{rel.type}</span>
                      </td>
                      <td className="cell-id">{rel.start_node_id}</td>
                      <td className="cell-id">{rel.end_node_id}</td>
                      {relColumns.slice(4).map(col => (
                        <td key={col} className="cell-value">
                          {rel.properties?.[col] !== undefined 
                            ? (typeof rel.properties[col] === 'object' 
                                ? JSON.stringify(rel.properties[col]) 
                                : String(rel.properties[col]))
                            : '-'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {filteredNodes.length === 0 && filteredRels.length === 0 && (
          <div className="no-data">
            <p>{searchTerm ? 'No matching results' : 'No data to display'}</p>
          </div>
        )}
      </div>
    );
  };

  const renderRawView = () => (
    <div className="raw-view">
      <div className="view-header">
        <span className="view-info">Raw query result</span>
        <button 
          className="copy-btn"
          onClick={() => copyToClipboard(JSON.stringify(rawData, null, 2))}
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <div className="raw-content-wrapper">
        <pre className="raw-content">
          {JSON.stringify(rawData, null, 2)}
        </pre>
      </div>
    </div>
  );

  return (
    <div className="data-viewer">
      <div className="data-viewer-tabs">
        <button 
          className={`tab-btn ${activeTab === 'json' ? 'active' : ''}`}
          onClick={() => setActiveTab('json')}
        >
          <Code size={14} />
          JSON
        </button>
        <button 
          className={`tab-btn ${activeTab === 'table' ? 'active' : ''}`}
          onClick={() => setActiveTab('table')}
        >
          <Table size={14} />
          Table
        </button>
        <button 
          className={`tab-btn ${activeTab === 'raw' ? 'active' : ''}`}
          onClick={() => setActiveTab('raw')}
        >
          <FileText size={14} />
          Raw
        </button>
      </div>

      <div className="data-viewer-content">
        {activeTab === 'json' && renderJsonView()}
        {activeTab === 'table' && renderTableView()}
        {activeTab === 'raw' && renderRawView()}
      </div>
    </div>
  );
}

export default DataViewer;
