import React, { useState } from 'react';
import { Search } from 'lucide-react';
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

  return (
    <div className="panel-section search-bar">
      <h3>
        <Search size={16} />
        Search
      </h3>
      <form onSubmit={handleSearch}>
        <div className="search-input-container">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search nodes and relationships..."
          />
          <button type="submit" className="search-btn" disabled={!searchTerm.trim()}>
            <Search size={16} />
          </button>
        </div>
        <div className="search-type-selector">
          <label className={`radio-label ${searchType === 'all' ? 'active' : ''}`}>
            <input
              type="radio"
              name="searchType"
              value="all"
              checked={searchType === 'all'}
              onChange={(e) => setSearchType(e.target.value)}
            />
            All
          </label>
          <label className={`radio-label ${searchType === 'nodes' ? 'active' : ''}`}>
            <input
              type="radio"
              name="searchType"
              value="nodes"
              checked={searchType === 'nodes'}
              onChange={(e) => setSearchType(e.target.value)}
            />
            Nodes
          </label>
          <label className={`radio-label ${searchType === 'relationships' ? 'active' : ''}`}>
            <input
              type="radio"
              name="searchType"
              value="relationships"
              checked={searchType === 'relationships'}
              onChange={(e) => setSearchType(e.target.value)}
            />
            Relationships
          </label>
        </div>
      </form>
    </div>
  );
}

export default SearchBar;
