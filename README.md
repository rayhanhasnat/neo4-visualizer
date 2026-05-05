# Neo4j Graph Database Visualizer

A modern, full-stack application for visualizing and exploring Neo4j graph databases. Built with Python (FastAPI) backend and React frontend, featuring an intuitive dark-themed UI with interactive graph exploration capabilities.

![Neo4j Visualizer Screenshot](docs/screenshot.png)

## ✨ Features

### Core Functionality
- **Database Connection**: Secure connection to any Neo4j database with auto-reconnect support
- **Interactive Graph Visualization**: Force-directed graph rendering using vis-network with smooth physics simulation
- **Cypher Query Editor**: Execute custom Cypher queries with syntax highlighting and result visualization
- **Multi-View Data Display**: Switch between Graph, Schema, and Data (Table/JSON/Raw) views

### Graph Exploration
- **Node Click Filtering**: Click any node to focus on it and its immediate relationships
- **Go Back Navigation**: History-based navigation to return to previous graph states
- **Node Search & Highlighting**: Search nodes by label or properties with visual highlighting
- **Legend Interaction**: Click legend items to highlight all nodes of that label
- **Collapsible Legend & Search**: Minimize UI elements to maximize graph viewing area

### Filtering & Search
- **Label Filtering**: Filter nodes by one or more labels
- **Relationship Type Filtering**: Filter by specific relationship types
- **Property Filtering**: Filter nodes by property key-value pairs
- **Full-Text Search**: Search across all node and relationship properties

### Data Views
- **Graph View**: Interactive network visualization with zoom, pan, and fit controls
- **Schema View**: Visual representation of database schema patterns
- **Data View**: Tabular display with JSON and raw data export options

### UI/UX
- **Dark Theme**: Modern, eye-friendly dark interface
- **Responsive Panels**: Collapsible left (filters/query) and right (details) panels
- **Real-time Statistics**: Live display of node count, relationship count, labels, and types
- **Toast Notifications**: Informative feedback for all operations

## 📸 Screenshot

The application features a clean, modern interface with:
- **Header**: Connection status, statistics, reset, and disconnect controls
- **Left Panel**: Search, Cypher query editor, and filter options
- **Center Panel**: Main graph visualization with view toggle (Graph/Schema/Data)
- **Right Panel**: Detailed view of selected nodes or relationships
- **Graph Controls**: Zoom, fit, center, and toolbar options
- **Interactive Legend**: Color-coded node labels with click-to-highlight

## 📁 Project Structure

```
Neo4jVisualizer/
├── backend/
│   ├── main.py              # FastAPI application with all endpoints
│   └── requirements.txt     # Python dependencies
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── ConnectionForm.js/.css    # Database connection form
│   │   │   ├── GraphVisualization.js/.css # Main graph rendering component
│   │   │   ├── QueryEditor.js/.css       # Cypher query editor
│   │   │   ├── FilterPanel.js/.css       # Label/relationship filters
│   │   │   ├── DetailsPanel.js/.css      # Node/relationship details view
│   │   │   ├── DataViewer.js/.css        # Table/JSON/Raw data views
│   │   │   ├── SchemaViewer.js/.css      # Database schema visualization
│   │   │   ├── Toolbar.js/.css           # Graph control toolbar
│   │   │   └── Toast.js/.css             # Notification component
│   │   ├── api.js           # API client (Axios)
│   │   ├── App.js/.css      # Main application component
│   │   └── index.js         # Entry point
│   ├── .env                 # Environment configuration
│   └── package.json
├── docs/
│   └── screenshot.png       # Application screenshot
└── README.md
```

## 🔧 Prerequisites

- **Python 3.8+**
- **Node.js 16+**
- **Neo4j Database** (local or remote, version 4.x or 5.x)

## 🚀 Installation & Setup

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

## 📖 Usage Guide

### 1. Connect to Database
Enter your Neo4j connection details on the login screen:
- **URI**: `bolt://localhost:7687` (default for local Neo4j)
- **Username**: `neo4j`
- **Password**: Your database password

The connection persists in local storage for auto-reconnect on page refresh.

### 2. Explore the Graph
Once connected, the application loads your graph data with:
- Interactive force-directed visualization
- Color-coded nodes by label
- Directional relationship arrows

### 3. Navigate & Filter
- **Click a node**: Focus on that node and its immediate connections
- **Go Back button**: Return to previous graph state
- **Filter Panel**: Select specific labels or relationship types
- **Search**: Find nodes by property values

### 4. Run Custom Queries
Use the Cypher Query Editor for advanced queries:
```cypher
// Find all paths between two nodes
MATCH path = (a:Person)-[*1..3]-(b:Person)
WHERE a.name = 'Alice' AND b.name = 'Bob'
RETURN path

// Get node with most connections
MATCH (n)-[r]-()
RETURN n, count(r) as connections
ORDER BY connections DESC
LIMIT 10
```

### 5. View Data
Switch between views using the toggle buttons:
- **Graph**: Visual network representation
- **Schema**: Database schema patterns
- **Data**: Tabular view with JSON export

### 6. Inspect Details
Click any node or relationship to view:
- All properties
- Connected nodes
- Incoming/outgoing relationships

## 🔌 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/connect` | POST | Connect to Neo4j database |
| `/disconnect` | POST | Disconnect from database |
| `/query` | POST | Execute Cypher query |
| `/graph/all` | POST | Get all nodes and relationships |
| `/graph/labels` | POST | Get all node labels |
| `/graph/relationship-types` | POST | Get all relationship types |
| `/graph/property-keys` | POST | Get all property keys |
| `/graph/schema` | POST | Get database schema patterns |
| `/graph/nodes-by-property` | POST | Get nodes with specific property |
| `/search` | POST | Search nodes and relationships |
| `/filter` | POST | Filter graph by labels/types |
| `/node/details` | POST | Get node with its relationships |
| `/relationship/details` | POST | Get relationship with connected nodes |

## 🛠️ Technologies

### Backend
| Technology | Purpose |
|------------|---------|
| **FastAPI** | Modern async Python web framework |
| **Neo4j Python Driver** | Official Neo4j database driver |
| **Pydantic** | Data validation and serialization |
| **Uvicorn** | High-performance ASGI server |

### Frontend
| Technology | Purpose |
|------------|---------|
| **React 18** | UI component library |
| **vis-network** | Graph visualization engine |
| **vis-data** | Data management for vis-network |
| **Axios** | HTTP client for API calls |
| **Lucide React** | Modern icon library |

## 🎨 UI Components

- **ConnectionForm**: Secure login with credential storage
- **GraphVisualization**: Interactive network with physics simulation
- **QueryEditor**: Cypher query input with execution
- **FilterPanel**: Multi-select filters for labels and types
- **DetailsPanel**: Comprehensive node/relationship inspector
- **DataViewer**: Multi-format data display (Table/JSON/Raw)
- **SchemaViewer**: Visual schema pattern display
- **Toolbar**: Graph manipulation controls (zoom, fit, center)

## ⚙️ Configuration

### Frontend Environment Variables (`.env`)
```env
GENERATE_SOURCEMAP=false  # Suppress source map warnings
REACT_APP_API_URL=http://localhost:8000  # Backend API URL
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Neo4j](https://neo4j.com/) for the graph database
- [vis.js](https://visjs.org/) for the visualization library
- [FastAPI](https://fastapi.tiangolo.com/) for the backend framework
- [Lucide](https://lucide.dev/) for the beautiful icons
