from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from neo4j import GraphDatabase
import json

app = FastAPI(title="Neo4j Visualizer API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Store active connections
connections: Dict[str, Any] = {}


class ConnectionRequest(BaseModel):
    uri: str
    username: str
    password: str


class QueryRequest(BaseModel):
    connection_id: str
    query: str


class GraphRequest(BaseModel):
    connection_id: str
    limit: int = 500


class SearchRequest(BaseModel):
    connection_id: str
    search_term: str
    search_type: str = "all"  # "nodes", "relationships", "all"


class FilterRequest(BaseModel):
    connection_id: str
    node_labels: Optional[List[str]] = None
    relationship_types: Optional[List[str]] = None
    property_filters: Optional[Dict[str, Any]] = None
    limit: int = 500


class NodeDetailsRequest(BaseModel):
    connection_id: str
    node_id: int


class RelationshipDetailsRequest(BaseModel):
    connection_id: str
    relationship_id: int


class PropertyKeyRequest(BaseModel):
    connection_id: str
    property_key: str
    limit: int = 500


def serialize_neo4j_value(value):
    """Serialize Neo4j values to JSON-compatible format"""
    if hasattr(value, '__iter__') and not isinstance(value, (str, dict)):
        return list(value)
    return value


def node_to_dict(node):
    """Convert Neo4j node to dictionary"""
    return {
        "id": node.element_id,
        "internal_id": node.id,
        "labels": list(node.labels),
        "properties": {k: serialize_neo4j_value(v) for k, v in dict(node).items()}
    }


def relationship_to_dict(rel):
    """Convert Neo4j relationship to dictionary"""
    return {
        "id": rel.element_id,
        "internal_id": rel.id,
        "type": rel.type,
        "start_node_id": rel.start_node.element_id,
        "end_node_id": rel.end_node.element_id,
        "properties": {k: serialize_neo4j_value(v) for k, v in dict(rel).items()}
    }


@app.post("/connect")
async def connect(request: ConnectionRequest):
    """Establish connection to Neo4j database"""
    try:
        driver = GraphDatabase.driver(
            request.uri,
            auth=(request.username, request.password)
        )
        # Test connection
        driver.verify_connectivity()
        
        connection_id = f"{request.username}@{request.uri}"
        connections[connection_id] = driver
        
        return {"connection_id": connection_id, "status": "connected"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/disconnect")
async def disconnect(connection_id: str):
    """Close connection to Neo4j database"""
    if connection_id in connections:
        connections[connection_id].close()
        del connections[connection_id]
        return {"status": "disconnected"}
    raise HTTPException(status_code=404, detail="Connection not found")


@app.post("/query")
async def execute_query(request: QueryRequest):
    """Execute a Cypher query"""
    if request.connection_id not in connections:
        raise HTTPException(status_code=404, detail="Connection not found")
    
    driver = connections[request.connection_id]
    
    try:
        with driver.session() as session:
            result = session.run(request.query)
            records = []
            nodes = {}
            relationships = {}
            
            for record in result:
                record_data = {}
                for key in record.keys():
                    value = record[key]
                    if hasattr(value, 'labels'):  # Node
                        node_dict = node_to_dict(value)
                        nodes[node_dict["id"]] = node_dict
                        record_data[key] = node_dict
                    elif hasattr(value, 'type') and hasattr(value, 'start_node'):  # Relationship
                        rel_dict = relationship_to_dict(value)
                        relationships[rel_dict["id"]] = rel_dict
                        # Also capture the connected nodes
                        start_node = node_to_dict(value.start_node)
                        end_node = node_to_dict(value.end_node)
                        nodes[start_node["id"]] = start_node
                        nodes[end_node["id"]] = end_node
                        record_data[key] = rel_dict
                    elif hasattr(value, '__iter__') and not isinstance(value, (str, dict)):
                        # Handle paths or lists
                        items = []
                        for item in value:
                            if hasattr(item, 'labels'):
                                node_dict = node_to_dict(item)
                                nodes[node_dict["id"]] = node_dict
                                items.append(node_dict)
                            elif hasattr(item, 'type') and hasattr(item, 'start_node'):
                                rel_dict = relationship_to_dict(item)
                                relationships[rel_dict["id"]] = rel_dict
                                items.append(rel_dict)
                            else:
                                items.append(serialize_neo4j_value(item))
                        record_data[key] = items
                    else:
                        record_data[key] = serialize_neo4j_value(value)
                records.append(record_data)
            
            return {
                "records": records,
                "nodes": list(nodes.values()),
                "relationships": list(relationships.values())
            }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/graph/all")
async def get_all_graph(request: GraphRequest):
    """Get all nodes and relationships"""
    if request.connection_id not in connections:
        raise HTTPException(status_code=404, detail="Connection not found")
    
    driver = connections[request.connection_id]
    
    try:
        with driver.session() as session:
            # Get nodes
            node_query = "MATCH (n) RETURN n LIMIT $limit"
            node_result = session.run(node_query, limit=request.limit)
            nodes = [node_to_dict(record["n"]) for record in node_result]
            
            # Get relationships for the fetched nodes
            if nodes:
                node_ids = [n["internal_id"] for n in nodes]
                rel_query = """
                MATCH (a)-[r]->(b) 
                WHERE id(a) IN $node_ids OR id(b) IN $node_ids
                RETURN r
                """
                rel_result = session.run(rel_query, node_ids=node_ids)
                relationships = [relationship_to_dict(record["r"]) for record in rel_result]
            else:
                relationships = []
            
            return {
                "nodes": nodes,
                "relationships": relationships
            }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/graph/labels")
async def get_labels(connection_id: str):
    """Get all node labels"""
    if connection_id not in connections:
        raise HTTPException(status_code=404, detail="Connection not found")
    
    driver = connections[connection_id]
    
    try:
        with driver.session() as session:
            result = session.run("CALL db.labels()")
            labels = [record["label"] for record in result]
            return {"labels": labels}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/graph/relationship-types")
async def get_relationship_types(connection_id: str):
    """Get all relationship types"""
    if connection_id not in connections:
        raise HTTPException(status_code=404, detail="Connection not found")
    
    driver = connections[connection_id]
    
    try:
        with driver.session() as session:
            result = session.run("CALL db.relationshipTypes()")
            types = [record["relationshipType"] for record in result]
            return {"relationship_types": types}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/graph/schema")
async def get_schema(connection_id: str):
    """Get relationship schema patterns showing (NodeLabel)-[REL_TYPE]->(NodeLabel)"""
    if connection_id not in connections:
        raise HTTPException(status_code=404, detail="Connection not found")
    
    driver = connections[connection_id]
    
    try:
        with driver.session() as session:
            # Query to get unique relationship patterns
            query = """
            MATCH (a)-[r]->(b)
            WITH labels(a) AS startLabels, type(r) AS relType, labels(b) AS endLabels
            UNWIND startLabels AS startLabel
            UNWIND endLabels AS endLabel
            RETURN DISTINCT startLabel, relType, endLabel
            ORDER BY startLabel, relType, endLabel
            """
            result = session.run(query)
            patterns = []
            for record in result:
                patterns.append({
                    "start_label": record["startLabel"],
                    "relationship_type": record["relType"],
                    "end_label": record["endLabel"],
                    "pattern": f"(:{record['startLabel']})-[:{record['relType']}]->(:{record['endLabel']})"
                })
            return {"schema_patterns": patterns}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/graph/property-keys")
async def get_property_keys(connection_id: str):
    """Get all property keys"""
    if connection_id not in connections:
        raise HTTPException(status_code=404, detail="Connection not found")
    
    driver = connections[connection_id]
    
    try:
        with driver.session() as session:
            result = session.run("CALL db.propertyKeys()")
            keys = [record["propertyKey"] for record in result]
            return {"property_keys": keys}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/graph/nodes-by-property")
async def get_nodes_by_property(request: PropertyKeyRequest):
    """Get all nodes that have a specific property key, with their labels"""
    if request.connection_id not in connections:
        raise HTTPException(status_code=404, detail="Connection not found")
    
    driver = connections[request.connection_id]
    
    try:
        with driver.session() as session:
            # Get nodes that have this property key
            query = """
            MATCH (n)
            WHERE n[$property_key] IS NOT NULL
            RETURN n LIMIT $limit
            """
            result = session.run(query, property_key=request.property_key, limit=request.limit)
            nodes = [node_to_dict(record["n"]) for record in result]
            
            # Get relationships between these nodes
            relationships = []
            if nodes:
                node_ids = [n["internal_id"] for n in nodes]
                rel_query = """
                MATCH (a)-[r]->(b) 
                WHERE id(a) IN $node_ids AND id(b) IN $node_ids
                RETURN r
                """
                rel_result = session.run(rel_query, node_ids=node_ids)
                relationships = [relationship_to_dict(record["r"]) for record in rel_result]
            
            return {
                "nodes": nodes,
                "relationships": relationships,
                "property_key": request.property_key
            }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/search")
async def search(request: SearchRequest):
    """Search for nodes and relationships"""
    if request.connection_id not in connections:
        raise HTTPException(status_code=404, detail="Connection not found")
    
    driver = connections[request.connection_id]
    search_term = request.search_term.lower()
    
    try:
        with driver.session() as session:
            nodes = []
            relationships = []
            
            if request.search_type in ["nodes", "all"]:
                # Search nodes by properties (handle both scalar and array values)
                node_query = """
                MATCH (n)
                WHERE any(key in keys(n) WHERE 
                    CASE 
                        WHEN n[key] IS :: LIST<ANY> THEN any(item IN n[key] WHERE toLower(toString(item)) CONTAINS $search_term)
                        ELSE toLower(toString(n[key])) CONTAINS $search_term
                    END
                )
                OR any(label IN labels(n) WHERE toLower(label) CONTAINS $search_term)
                RETURN n LIMIT 50
                """
                node_result = session.run(node_query, search_term=search_term)
                nodes = [node_to_dict(record["n"]) for record in node_result]
            
            if request.search_type in ["relationships", "all"]:
                # Search relationships by properties (handle both scalar and array values)
                rel_query = """
                MATCH ()-[r]->()
                WHERE any(key in keys(r) WHERE 
                    CASE 
                        WHEN r[key] IS :: LIST<ANY> THEN any(item IN r[key] WHERE toLower(toString(item)) CONTAINS $search_term)
                        ELSE toLower(toString(r[key])) CONTAINS $search_term
                    END
                )
                OR toLower(type(r)) CONTAINS $search_term
                RETURN r LIMIT 50
                """
                rel_result = session.run(rel_query, search_term=search_term)
                relationships = [relationship_to_dict(record["r"]) for record in rel_result]
            
            return {"nodes": nodes, "relationships": relationships}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/filter")
async def filter_graph(request: FilterRequest):
    """Filter nodes and relationships"""
    if request.connection_id not in connections:
        raise HTTPException(status_code=404, detail="Connection not found")
    
    driver = connections[request.connection_id]
    
    try:
        with driver.session() as session:
            params = {"limit": request.limit}
            
            # If only relationship types are selected (no node labels), find nodes connected by those relationships
            if request.relationship_types and not request.node_labels and not request.property_filters:
                type_conditions = " OR ".join([f"type(r) = '{t}'" for t in request.relationship_types])
                rel_query = f"MATCH (a)-[r]->(b) WHERE {type_conditions} RETURN DISTINCT a, r, b LIMIT $limit"
                
                result = session.run(rel_query, **params)
                nodes_map = {}
                relationships = []
                
                for record in result:
                    node_a = node_to_dict(record["a"])
                    node_b = node_to_dict(record["b"])
                    nodes_map[node_a["internal_id"]] = node_a
                    nodes_map[node_b["internal_id"]] = node_b
                    relationships.append(relationship_to_dict(record["r"]))
                
                return {"nodes": list(nodes_map.values()), "relationships": relationships}
            
            # Build node query with filters
            node_conditions = []
            
            if request.node_labels:
                label_conditions = " OR ".join([f"n:{label}" for label in request.node_labels])
                node_conditions.append(f"({label_conditions})")
            
            if request.property_filters:
                for key, value in request.property_filters.items():
                    param_name = f"prop_{key}"
                    node_conditions.append(f"n.{key} = ${param_name}")
                    params[param_name] = value
            
            where_clause = " AND ".join(node_conditions) if node_conditions else "true"
            node_query = f"MATCH (n) WHERE {where_clause} RETURN n LIMIT $limit"
            
            node_result = session.run(node_query, **params)
            nodes = [node_to_dict(record["n"]) for record in node_result]
            
            # Get relationships for filtered nodes
            relationships = []
            if nodes:
                node_ids = [n["internal_id"] for n in nodes]
                rel_conditions = ["id(a) IN $node_ids OR id(b) IN $node_ids"]
                
                if request.relationship_types:
                    type_conditions = " OR ".join([f"type(r) = '{t}'" for t in request.relationship_types])
                    rel_conditions.append(f"({type_conditions})")
                
                rel_where = " AND ".join(rel_conditions)
                rel_query = f"MATCH (a)-[r]->(b) WHERE {rel_where} RETURN r"
                
                rel_result = session.run(rel_query, node_ids=node_ids)
                relationships = [relationship_to_dict(record["r"]) for record in rel_result]
            
            return {"nodes": nodes, "relationships": relationships}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/node/details")
async def get_node_details(request: NodeDetailsRequest):
    """Get detailed information about a node including its relationships"""
    if request.connection_id not in connections:
        raise HTTPException(status_code=404, detail="Connection not found")
    
    driver = connections[request.connection_id]
    
    try:
        with driver.session() as session:
            # Get node
            node_query = "MATCH (n) WHERE id(n) = $node_id RETURN n"
            node_result = session.run(node_query, node_id=request.node_id)
            node_record = node_result.single()
            
            if not node_record:
                raise HTTPException(status_code=404, detail="Node not found")
            
            node = node_to_dict(node_record["n"])
            
            # Get incoming relationships
            incoming_query = """
            MATCH (other)-[r]->(n) WHERE id(n) = $node_id
            RETURN r, other
            """
            incoming_result = session.run(incoming_query, node_id=request.node_id)
            incoming = []
            for record in incoming_result:
                incoming.append({
                    "relationship": relationship_to_dict(record["r"]),
                    "node": node_to_dict(record["other"])
                })
            
            # Get outgoing relationships
            outgoing_query = """
            MATCH (n)-[r]->(other) WHERE id(n) = $node_id
            RETURN r, other
            """
            outgoing_result = session.run(outgoing_query, node_id=request.node_id)
            outgoing = []
            for record in outgoing_result:
                outgoing.append({
                    "relationship": relationship_to_dict(record["r"]),
                    "node": node_to_dict(record["other"])
                })
            
            return {
                "node": node,
                "incoming_relationships": incoming,
                "outgoing_relationships": outgoing,
                "total_relationships": len(incoming) + len(outgoing)
            }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/relationship/details")
async def get_relationship_details(request: RelationshipDetailsRequest):
    """Get detailed information about a relationship including connected nodes"""
    if request.connection_id not in connections:
        raise HTTPException(status_code=404, detail="Connection not found")
    
    driver = connections[request.connection_id]
    
    try:
        with driver.session() as session:
            query = """
            MATCH (start)-[r]->(end) WHERE id(r) = $rel_id
            RETURN r, start, end
            """
            result = session.run(query, rel_id=request.relationship_id)
            record = result.single()
            
            if not record:
                raise HTTPException(status_code=404, detail="Relationship not found")
            
            return {
                "relationship": relationship_to_dict(record["r"]),
                "start_node": node_to_dict(record["start"]),
                "end_node": node_to_dict(record["end"])
            }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8001, reload=True)
