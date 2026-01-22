import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const connect = async (uri, username, password) => {
  const response = await api.post('/connect', { uri, username, password });
  return response.data;
};

export const disconnect = async (connectionId) => {
  const response = await api.post(`/disconnect?connection_id=${connectionId}`);
  return response.data;
};

export const executeQuery = async (connectionId, query) => {
  const response = await api.post('/query', { connection_id: connectionId, query });
  return response.data;
};

export const getAllGraph = async (connectionId, limit = 500) => {
  const response = await api.post('/graph/all', { connection_id: connectionId, limit });
  return response.data;
};

export const getLabels = async (connectionId) => {
  const response = await api.post(`/graph/labels?connection_id=${connectionId}`);
  return response.data;
};

export const getRelationshipTypes = async (connectionId) => {
  const response = await api.post(`/graph/relationship-types?connection_id=${connectionId}`);
  return response.data;
};

export const getPropertyKeys = async (connectionId) => {
  const response = await api.post(`/graph/property-keys?connection_id=${connectionId}`);
  return response.data;
};

export const getSchema = async (connectionId) => {
  const response = await api.post(`/graph/schema?connection_id=${connectionId}`);
  return response.data;
};

export const getNodesByProperty = async (connectionId, propertyKey, limit = 500) => {
  const response = await api.post('/graph/nodes-by-property', {
    connection_id: connectionId,
    property_key: propertyKey,
    limit,
  });
  return response.data;
};

export const search = async (connectionId, searchTerm, searchType = 'all') => {
  const response = await api.post('/search', {
    connection_id: connectionId,
    search_term: searchTerm,
    search_type: searchType,
  });
  return response.data;
};

export const filterGraph = async (connectionId, filters) => {
  const response = await api.post('/filter', {
    connection_id: connectionId,
    ...filters,
  });
  return response.data;
};

export const getNodeDetails = async (connectionId, nodeId) => {
  const response = await api.post('/node/details', {
    connection_id: connectionId,
    node_id: nodeId,
  });
  return response.data;
};

export const getRelationshipDetails = async (connectionId, relationshipId) => {
  const response = await api.post('/relationship/details', {
    connection_id: connectionId,
    relationship_id: relationshipId,
  });
  return response.data;
};

export default api;
