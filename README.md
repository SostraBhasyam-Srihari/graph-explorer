# Graph Explorer

A simple web application for exploring application services, service dependencies, and potential service impact using **Spring Boot, Neo4j, and React + TypeScript**.

The application is designed for a user: select an application to understand its service connections, or select a service to see which downstream services could be affected.

## 1. Problem

Modern applications are made up of connected services, databases, teams, and external APIs. Understanding these relationships becomes difficult when they are viewed only as separate lists.

Graph Explorer models those relationships as a graph so users can answer questions such as:

- Which services does an application use?
- Which services does each service depend on?
- If a service changes or stops working, which downstream services could be affected?
- Which databases and external APIs are connected to services?

The current frontend focuses on the two main user journeys: **exploring application service dependencies** and **checking service impact**. Databases and external APIs are part of the graph model and seed data and can be queried from the graph even though they are not separate screens in the current UI.

## 2. Architecture

```text
+----------------------+     REST      +----------------------+
|  React + TypeScript  | ------------> |  Spring Boot API     |
|      Frontend        |               |                      |
+----------------------+               +----------+-----------+
                                                  |
                                            Neo4j Java Driver
                                                  |
                                                  v
                                         +------------------+
                                         |   Neo4j Cloud    |
                                         |   Graph Database |
                                         +------------------+
```

The frontend does not connect directly to Neo4j. It communicates with the Spring Boot REST API, and the backend uses the official Neo4j Java Driver to query the live Neo4j database.

## 3. Graph data model

The graph is intentionally small but represents the important relationships in a software architecture.

```text
Team
  |
  | OWNS
  v
Application
  |
  | USES
  v
Service
  |---------------------> Database
  | READS_FROM
  |
  |---------------------> External API
  | CALLS
  |
  | DEPENDS_ON
  v
Service
```

### Main nodes

| Node | Example properties |
|---|---|
| `Team` | `id`, `name` |
| `Application` | `id`, `name`, `description`, `criticality`, `environment` |
| `Service` | `id`, `name`, `version`, `type`, `status` |
| `Database` | `id`, `name`, `engine`, `environment` |
| `ExternalAPI` | `id`, `name`, `provider` |

### Main relationships

| Relationship | Meaning |
|---|---|
| `OWNS` | A team owns an application |
| `USES` | An application uses a service |
| `DEPENDS_ON` | A service depends on another service |
| `READS_FROM` | A service reads from a database |
| `CALLS` | A service calls an external API |

`DEPENDS_ON` relationships also have properties such as `criticality` and `dependencyType`.

## 4. Seed data

Realistic sample graph data is stored in:

```text
src/main/resources/cypher/seed.cypher
```

The seed includes:

- 4 teams
- 3 applications
- 6 services
- 3 databases
- 2 external APIs
- relationships connecting those entities

Example:

```text
Payment Platform
      |
     USES
      v
Payment Service
      |
 DEPENDS_ON
      v
Authentication Service
      |
 DEPENDS_ON
      v
Customer Service
```

The seed script is included in the repository and is loaded by the Spring Boot application.

## 5. Cypher queries

The backend uses parameterized Cypher through the official Neo4j Java Driver.

### Get applications

```cypher
MATCH (a:Application)
RETURN a.id AS id,
       a.name AS name,
       a.criticality AS criticality,
       a.environment AS environment
ORDER BY a.name
```

### Multi-hop application dependency traversal

```cypher
MATCH (a:Application {id: $applicationId})
      -[:USES]->
      (s:Service)
      -[:DEPENDS_ON*1..4]->
      (d:Service)
RETURN a.name AS application,
       s.name AS service,
       d.name AS dependency
```

The `*1..4` pattern follows between one and four `DEPENDS_ON` relationships.

For example:

```text
Payment Service
      |
      v
Authentication Service
      |
      v
Customer Service
```

This means the query can return both direct and indirect dependencies.

### Service impact traversal

```cypher
MATCH (s:Service {id: $serviceId})
      -[:DEPENDS_ON*1..4]->
      (affected:Service)
RETURN s.name AS service,
       affected.name AS affectedService
ORDER BY affected.name
```

This answers:

> If a service changes or stops working, which downstream services could potentially be affected?

### Why this is awkward in a relational model

A relational database can solve the same problem, but multi-level dependency traversal commonly requires repeated joins or a recursive query over a relationship table.

Neo4j expresses the traversal directly as a graph path:

```cypher
(:Service)-[:DEPENDS_ON*1..4]->(:Service)
```

This is a natural fit for dependency and impact analysis.

## 6. Parameterized Neo4j queries

User-supplied values are not concatenated into Cypher.

For example:

```java
session.run(
    cypher,
    org.neo4j.driver.Values.parameters(
        "applicationId", applicationId
    )
)
```

The Cypher uses:

```cypher
{id: $applicationId}
```

This keeps query structure separate from user-supplied values.

## 7. REST API

### Get applications

```http
GET /api/applications
```

Used by the React application selector.

### Get application dependencies

```http
GET /api/applications/{applicationId}/dependencies
```

Example:

```http
GET /api/applications/APP-PAYMENTS/dependencies
```

Returns the direct and multi-hop service dependency paths for the selected application.

### Get affected services

```http
GET /api/services/{serviceId}/affected
```

Example:

```http
GET /api/services/SVC-PAYMENT/affected
```

Returns downstream services that can be reached through the dependency graph.

## 8. Frontend

The frontend is a separate **React + TypeScript** application created with Vite.

### Main user journeys

#### Explore applications

1. Select an application.
2. Choose **Explore dependencies**.
3. View the services used by the application and their dependency connections.

#### Check service impact

1. Open the service impact section from the navigation.
2. Select a service.
3. Choose **Show affected services**.
4. View the downstream services that could potentially be affected.

The UI includes loading, empty, and error states and uses plain-language labels so a non-technical user can understand the main actions.

### Current frontend scope

The current UI intentionally focuses on:

```text
Application exploration
        |
        +--> Service dependencies

Service impact analysis
        |
        +--> Downstream affected services
```

`Database` and `ExternalAPI` nodes are included in the graph model and seed data. They are not separate navigation screens in the current version because the main user goal is dependency and impact exploration.

## 9. Project structure

### Spring Boot backend

```text
src/main/java/com/example/graph_explorer/
├── controller/
│   └── GraphController.java
├── service/
│   └── GraphQueryService.java
├── CorsConfig.java
└── GraphExplorerApplication.java
```

Seed data:

```text
src/main/resources/cypher/seed.cypher
```

### React frontend

```text
src/
├── components/
│   ├── Header.tsx
│   ├── ApplicationSelector.tsx
│   ├── DependencyView.tsx
│   └── ImpactAnalysisView.tsx
├── services/
│   └── app.ts
├── types/
│   ├── application.ts
│   └── service.ts
├── App.tsx
├── App.css
├── index.css
└── main.tsx
```

## 10. Configuration

Do not commit Neo4j credentials to GitHub.

Configure the backend using environment variables or local configuration:

```text
NEO4J_URI=<your Neo4j Cloud URI>
NEO4J_USERNAME=<your Neo4j username>
NEO4J_PASSWORD=<your Neo4j password>
```

The backend should read these values through Spring configuration instead of hardcoding secrets in Java source code.

The frontend calls the Spring Boot REST API, for example:

```text
http://localhost:8080/api
```

During development, the backend allows the Vite frontend origin through CORS configuration.

## 11. Running the project

### Backend

From the Spring Boot project:

```bash
mvn spring-boot:run
```

Backend:

```text
http://localhost:8080
```

Make sure the required Neo4j environment variables are configured first.

### Frontend

From the React project:

```bash
npm install
npm run dev
```

Vite normally starts the frontend at:

```text
http://localhost:5173
```

Open that URL in a browser.

## 12. Live Neo4j instance

The backend is designed to connect to the configured Neo4j Cloud instance. The frontend explores graph data through the Spring Boot API.

If the project is being evaluated against live data, keep the configured Neo4j Cloud instance available.

## 13. Git and security

Do not commit:

```text
.env
node_modules/
target/
dist/
```

Do not commit passwords, private connection strings, or other secrets.

The repository should contain the source code, seed script, documentation, and configuration structure needed to reproduce the application.

## 14. Summary

Graph Explorer demonstrates a small but realistic graph-based application architecture explorer.

It combines:

- A labeled graph data model
- Typed relationships and node/relationship properties
- Realistic seed data stored in the repository
- Parameterized Cypher queries using the official Neo4j Java Driver
- Multi-hop dependency traversal
- Service impact analysis
- Spring Boot REST APIs
- A React + TypeScript UI designed for non-technical users

The core idea is simple:

```text
Explore how applications connect.
Understand what services rely on each other.
See what could be affected.
```
