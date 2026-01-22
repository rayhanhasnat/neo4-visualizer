# Neo4j Graph Database Visualizer

A full-stack application for visualizing and exploring Neo4j graph databases, built with Python (FastAPI) backend and React frontend.

## Features

- **Database Connection**: Connect to any Neo4j database using connection URI, username, and password
- **Graph Visualization**: Interactive force-directed graph visualization of nodes and relationships
- **Cypher Query Editor**: Execute custom Cypher queries and visualize results
- **Search**: Search for nodes and relationships by property values
- **Filtering**: Filter graph by node labels and relationship types
- **Pagination**: Navigate through large datasets with pagination controls
- **Node Details**: Click on any node to view its properties and relationships
- **Relationship Details**: Click on any relationship to view its properties and connected nodes
- **Interactive Exploration**: Click on related nodes to navigate through the graph

## Project Structure

```
Neo4jVisualizer/
├── backend/
│   ├── main.py              # FastAPI application
│   └── requirements.txt     # Python dependencies
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── ConnectionForm.js/.css
│   │   │   ├── GraphVisualization.js/.css
│   │   │   ├── QueryEditor.js/.css
│   │   │   ├── SearchBar.js/.css
│   │   │   ├── FilterPanel.js/.css
│   │   │   ├── DetailsPanel.js/.css
│   │   │   └── Pagination.js/.css
│   │   ├── api.js           # API client
│   │   ├── App.js/.css      # Main application
│   │   ├── index.js         # Entry point
│   │   └── index.css        # Global styles
│   └── package.json
└── README.md
```

## Prerequisites

- Python 3.8+
- Node.js 16+
- Neo4j Database (local or remote)

## Installation & Setup

### Backend

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment (recommended):
   ```bash
   python -m venv venv
   # Windows
   venv\Scripts\activate
   # Linux/Mac
   source venv/bin/activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Start the backend server:
   ```bash
   python main.py
   ```
   
   Or using uvicorn directly:
   ```bash
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

The API will be available at `http://localhost:8000`

### Frontend

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

The application will be available at `http://localhost:3000`

## Usage

1. **Connect to Database**: Enter your Neo4j connection details:
   - URI: `bolt://localhost:7687` (default for local Neo4j)
   - Username: `neo4j`
   - Password: Your database password

2. **Explore the Graph**: Once connected, the application will load and display your graph data

3. **Run Queries**: Use the Cypher Query Editor to run custom queries:
   ```cypher
   MATCH (n)-[r]->(m) RETURN n, r, m LIMIT 50
   ```

4. **Search**: Use the search bar to find nodes/relationships by property values

5. **Filter**: Use the filter panel to show only specific node labels or relationship types

6. **View Details**: Click on any node or relationship to see its properties and connections

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/connect` | POST | Connect to Neo4j database |
| `/disconnect` | POST | Disconnect from database |
| `/query` | POST | Execute Cypher query |
| `/graph/all` | POST | Get all nodes and relationships (paginated) |
| `/graph/labels` | POST | Get all node labels |
| `/graph/relationship-types` | POST | Get all relationship types |
| `/search` | POST | Search nodes and relationships |
| `/filter` | POST | Filter graph data |
| `/node/details` | POST | Get node details with relationships |
| `/relationship/details` | POST | Get relationship details with nodes |

## Technologies Used

### Backend
- **FastAPI**: Modern Python web framework
- **Neo4j Python Driver**: Official Neo4j driver
- **Pydantic**: Data validation
- **Uvicorn**: ASGI server

### Frontend
- **React**: UI library
- **react-force-graph-2d**: Graph visualization
- **Axios**: HTTP client
- **Lucide React**: Icons

## License

MIT
