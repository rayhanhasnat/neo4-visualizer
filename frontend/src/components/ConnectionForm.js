import React, { useState, useEffect } from 'react';
import { Database, User, Lock, Link, Loader2, ArrowRight } from 'lucide-react';
import './ConnectionForm.css';

function ConnectionForm({ onConnect, loading }) {
  const [uri, setUri] = useState('bolt://localhost:7687');
  const [username, setUsername] = useState('neo4j');
  const [password, setPassword] = useState('');
  const [focused, setFocused] = useState(null);

  useEffect(() => {
    const savedConnection = localStorage.getItem('neo4j_connection');
    if (savedConnection) {
      try {
        const { uri: savedUri, username: savedUsername, password: savedPassword } = JSON.parse(savedConnection);
        if (savedUri) setUri(savedUri);
        if (savedUsername) setUsername(savedUsername);
        if (savedPassword) setPassword(savedPassword);
      } catch (err) {
        console.error('Failed to parse saved connection:', err);
      }
    }
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    onConnect(uri, username, password);
  };

  return (
    <form className="connection-form" onSubmit={handleSubmit}>
      <div className="form-header">
        <h2>Connect to Database</h2>
        <p>Enter your Neo4j connection details</p>
      </div>

      <div className={`form-group ${focused === 'uri' ? 'focused' : ''}`}>
        <label>
          <Link size={14} />
          Connection URI
        </label>
        <div className="input-wrapper">
          <input
            type="text"
            value={uri}
            onChange={(e) => setUri(e.target.value)}
            onFocus={() => setFocused('uri')}
            onBlur={() => setFocused(null)}
            placeholder="bolt://localhost:7687"
            required
          />
        </div>
        <span className="input-hint">e.g., bolt://localhost:7687 or neo4j+s://xxx.databases.neo4j.io</span>
      </div>

      <div className={`form-group ${focused === 'username' ? 'focused' : ''}`}>
        <label>
          <User size={14} />
          Username
        </label>
        <div className="input-wrapper">
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onFocus={() => setFocused('username')}
            onBlur={() => setFocused(null)}
            placeholder="neo4j"
            required
          />
        </div>
      </div>

      <div className={`form-group ${focused === 'password' ? 'focused' : ''}`}>
        <label>
          <Lock size={14} />
          Password
        </label>
        <div className="input-wrapper">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onFocus={() => setFocused('password')}
            onBlur={() => setFocused(null)}
            placeholder="Enter your password"
            required
          />
        </div>
      </div>

      <button type="submit" className="btn btn-primary connect-btn" disabled={loading}>
        {loading ? (
          <>
            <Loader2 size={18} className="spinner" />
            Connecting...
          </>
        ) : (
          <>
            Connect
            <ArrowRight size={18} />
          </>
        )}
      </button>

      <div className="form-footer">
        <span>Secure connection</span>
      </div>
    </form>
  );
}

export default ConnectionForm;
