import React, { useState } from 'react';
import { Database, User, Lock, Link } from 'lucide-react';
import './ConnectionForm.css';

function ConnectionForm({ onConnect, loading, error }) {
  const [uri, setUri] = useState('bolt://localhost:7687');
  const [username, setUsername] = useState('neo4j');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onConnect(uri, username, password);
  };

  return (
    <form className="connection-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label>
          <Link size={16} />
          Connection URI
        </label>
        <input
          type="text"
          value={uri}
          onChange={(e) => setUri(e.target.value)}
          placeholder="bolt://localhost:7687"
          required
        />
      </div>

      <div className="form-group">
        <label>
          <User size={16} />
          Username
        </label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="neo4j"
          required
        />
      </div>

      <div className="form-group">
        <label>
          <Lock size={16} />
          Password
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          required
        />
      </div>

      {error && <div className="form-error">{error}</div>}

      <button type="submit" className="btn btn-primary" disabled={loading}>
        <Database size={18} />
        {loading ? 'Connecting...' : 'Connect to Database'}
      </button>
    </form>
  );
}

export default ConnectionForm;
