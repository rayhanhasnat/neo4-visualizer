import React, { useState } from 'react';
import { Search, X, Circle, ArrowRightLeft, Layers } from 'lucide-react';
import './SearchBar.css';

function SearchBar({ onSearch }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchType, setSearchType] = useState('all');

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      onSearch(searchTerm, searchType);
    }
  };

  const clearSearch = () => {
    setSearchTerm('');
  };

  return (
    <div className="panel-section search-bar">
      <h3>
        <Search size={14} />
        Search
      </h3>
      <form onSubmit={handleSearch}>
        <div className="search-input-container">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by property value..."
          />
          {searchTerm && (
            <button type="button" className="clear-btn" onClick={clearSearch}>
              <X size={14} />
            </button>
          )}
          <button type="submit" className="search-btn" disabled={!searchTerm.trim()}>
            Search
          </button>
        </div>
        <div className="search-type-selector">
          <button
            type="button"
            className={`type-btn ${searchType === 'all' ? 'active' : ''}`}
            onClick={() => setSearchType('all')}
          >
            <Layers size={14} />
            All
          </button>
          <button
            type="button"
            className={`type-btn ${searchType === 'nodes' ? 'active' : ''}`}
            onClick={() => setSearchType('nodes')}
          >
            <Circle size={14} />
            Nodes
          </button>
          <button
            type="button"
            className={`type-btn ${searchType === 'relationships' ? 'active' : ''}`}
            onClick={() => setSearchType('relationships')}
          >
            <ArrowRightLeft size={14} />
            Rels
          </button>
        </div>
      </form>
    </div>
  );
}

export default SearchBar;
