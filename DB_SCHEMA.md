# APIForge Project - Comprehensive Database Schema

## Overview
The APIForge application uses a client-side storage approach with localStorage for persisting project data. The schema is structured around projects, which contain various components like API nodes, database entities, and configuration settings.

## Core Entities and Relationships

### 1. Projects
The main container for all API development work.

**Attributes:**
- `id` (String) - Unique identifier for the project
- `name` (String) - Project name
- `description` (String) - Project description
- `type` (String) - Project type (rest, graphql, microservices)
- `status` (String) - Project status (active, draft, archived)
- `createdAt` (DateTime) - Project creation timestamp
- `updatedAt` (DateTime) - Project last update timestamp
- `metadata` (Object) - Project metadata including:
  - `version` (String) - Project version
  - `framework` (String) - Development framework
  - `language` (String) - Programming language
  - `database` (String) - Database technology

**Relationships:**
- One-to-Many with Nodes
- One-to-Many with Entities (in schema canvas)
- One-to-Many with Tables (in database designer)

### 2. Nodes (API Designer)
Components representing API endpoints, services, or middleware.

**Attributes:**
- `id` (String) - Unique identifier for the node
- `type` (String) - Node type (get, post, put, patch, delete, jwt, query, mutation, subscription, service, gateway, queue)
- `name` (String) - Node name
- `color` (String) - UI color representation
- `icon` (String) - UI icon representation
- `position` (Object) - Canvas position with x, y coordinates
- `data` (Object) - Node-specific data including:
  - `method` (String) - HTTP method or node type
  - `endpoint` (String) - API endpoint path
  - `description` (String) - Node description
  - `parameters` (Array) - Request parameters
  - `responses` (Object) - Response definitions
  - `graphqlType` (String) - GraphQL type (for GraphQL nodes)
  - `microserviceType` (String) - Microservice type (for microservice nodes)
  - `databaseType` (String) - Database type (for database nodes)
  - `timeout` (Number) - Request timeout in seconds
  - `retries` (Number) - Number of retry attempts
  - `cacheDuration` (Number) - Cache duration in seconds
  - `rateLimit` (Number) - Rate limit (requests per minute)
  - `contentType` (String) - Content type for requests
  - `httpVersion` (String) - HTTP version (1.1, 2, 3)
  - `compression` (String) - Compression type (none, gzip, deflate, br)
  - `enableMetrics` (Boolean) - Enable metrics collection
  - `enableTracing` (Boolean) - Enable request tracing
  - `enableLogging` (Boolean) - Enable request logging
  - `loadBalancingStrategy` (String) - Load balancing strategy
  - `priority` (String) - Priority level (low, normal, high, critical)
  - `authType` (String) - Authentication type (none, basic, bearer, apikey, oauth2, jwt)
  - `tokenFormat` (String) - Token format for bearer auth
  - `apiKeyLocation` (String) - API key location (header, query, cookie)
  - `apiKeyName` (String) - API key name
  - `oauth2Flow` (String) - OAuth 2.0 flow type
  - `authorizationUrl` (String) - Authorization URL for OAuth
  - `tokenUrl` (String) - Token URL for OAuth
  - `requiredScopes` (Array) - Required authorization scopes
  - `customScopes` (Array) - Custom authorization scopes
  - `enableRateLimit` (Boolean) - Enable rate limiting
  - `burstLimit` (Number) - Burst limit for rate limiting
  - `rateLimitStrategy` (String) - Rate limit strategy
  - `enableCors` (Boolean) - Enable CORS
  - `allowedOrigins` (Array) - Allowed origins for CORS
  - `allowedMethods` (Array) - Allowed methods for CORS
  - `allowCredentials` (Boolean) - Allow credentials for CORS
  - `enableHSTS` (Boolean) - Enable HSTS
  - `enableCSP` (Boolean) - Enable Content Security Policy
  - `enableXSSProtection` (Boolean) - Enable XSS protection
  - `enableFrameOptions` (Boolean) - Enable frame options
  - `enableContentTypeNoSniff` (Boolean) - Enable content type no sniff
  - `codeLanguage` (String) - Code language for generation
  - `includeValidation` (Boolean) - Include validation in code
  - `includeAuth` (Boolean) - Include auth in code
  - `includeLogging` (Boolean) - Include logging in code
  - `includeSwagger` (Boolean) - Include Swagger in code
  - `requestContentType` (String) - Request content type
  - `requestSchema` (String) - Request schema (JSON)
  - `responseSchema` (String) - Response schema (JSON)
  - `errorSchema` (String) - Error schema (JSON)
  - `responseCodes` (Array) - Response status codes
  - `enableValidation` (Boolean) - Enable request validation
  - `strictValidation` (Boolean) - Strict validation mode

**Relationships:**
- Many-to-One with Projects
- Many-to-Many with other Nodes (through connections)

### 3. Node Connections
Relationships between nodes in the API designer.

**Attributes:**
- `id` (String) - Unique identifier for the connection
- `sourceId` (String) - Source node ID
- `targetId` (String) - Target node ID
- `type` (String) - Connection type
- `color` (String) - Connection color
- `animated` (Boolean) - Whether connection is animated

**Relationships:**
- Many-to-One with Nodes (source)
- Many-to-One with Nodes (target)

### 4. Node Parameters
Request parameters for API endpoints.

**Attributes:**
- `id` (String/Number) - Unique identifier
- `name` (String) - Parameter name
- `type` (String) - Data type (string, number, boolean, array, object, file)
- `required` (Boolean) - Whether parameter is required
- `description` (String) - Parameter description
- `in` (String) - Location (query, path, header, body, formData)

**Relationships:**
- Many-to-One with Nodes

### 5. Entities (Schema Canvas)
Database entities for schema design.

**Attributes:**
- `id` (String) - Unique identifier
- `name` (String) - Entity name
- `type` (String) - Entity type (table, view, etc.)
- `position` (Object) - Canvas position with x, y coordinates
- `fields` (Array) - Entity fields/columns
- `width` (Number) - Width of the entity block on canvas
- `height` (Number) - Height of the entity block on canvas

**Relationships:**
- Many-to-One with Projects
- Many-to-Many with other Entities (through connections)

### 6. Entity Fields
Columns/fields in database entities.

**Attributes:**
- `id` (Number) - Unique identifier
- `name` (String) - Field name
- `type` (String) - Data type (varchar, text, int, bigint, decimal, float, boolean, date, datetime, timestamp, json, uuid)
- `length` (String) - Field length/size
- `nullable` (Boolean) - Whether field can be null
- `primaryKey` (Boolean) - Whether field is primary key
- `unique` (Boolean) - Whether field has unique constraint
- `autoIncrement` (Boolean) - Whether field auto-increments
- `defaultValue` (String) - Default value
- `comment` (String) - Field comment
- `precision` (String) - Precision for decimal types
- `scale` (String) - Scale for decimal types
- `collation` (String) - Collation for string types
- `charset` (String) - Character set for string types
- `unsigned` (Boolean) - Whether numeric field is unsigned
- `zerofill` (Boolean) - Whether numeric field is zerofill
- `foreignKey` (Boolean) - Whether field is a foreign key

**Relationships:**
- Many-to-One with Entities

### 7. Entity Connections
Relationships between entities in the schema canvas.

**Attributes:**
- `id` (String) - Unique identifier
- `from` (String) - Source entity ID
- `to` (String) - Target entity ID
- `type` (String) - Relationship type (one-to-one, one-to-many, many-to-one, many-to-many)
- `fromField` (String) - Source field name
- `toField` (String) - Target field name
- `junction` (String) - Junction table name (for many-to-many relationships)

**Relationships:**
- Many-to-One with Entities (source)
- Many-to-One with Entities (target)

### 8. Tables (Database Designer)
Database tables for the database designer module.

**Attributes:**
- `id` (String) - Unique identifier
- `name` (String) - Table name
- `position` (Object) - Canvas position with x, y coordinates
- `fields` (Array) - Table fields/columns
- `width` (Number) - Width of the table block on canvas
- `height` (Number) - Height of the table block on canvas

**Relationships:**
- Many-to-One with Projects

### 9. Table Fields
Columns/fields in database tables.

**Attributes:**
- `id` (Number) - Unique identifier
- `name` (String) - Field name
- `type` (String) - Data type (VARCHAR(255), TEXT, INT, BIGINT, DECIMAL, FLOAT, BOOLEAN, DATE, DATETIME, TIMESTAMP, JSON, UUID)
- `nullable` (Boolean) - Whether field can be null
- `primaryKey` (Boolean) - Whether field is primary key
- `unique` (Boolean) - Whether field has unique constraint
- `defaultValue` (String) - Default value

**Relationships:**
- Many-to-One with Tables

## Schema Visualization

```mermaid
erDiagram
    PROJECTS ||--o{ NODES : contains
    PROJECTS ||--o{ ENTITIES : contains
    PROJECTS ||--o{ TABLES : contains
    NODES ||--o{ PARAMETERS : has
    NODES }o--o{ NODES : connects
    ENTITIES ||--o{ FIELDS : has
    ENTITIES }o--o{ ENTITIES : relates
    TABLES ||--o{ TABLE_FIELDS : has

    PROJECTS {
        string id PK
        string name
        string description
        string type
        string status
        datetime createdAt
        datetime updatedAt
        object metadata
    }

    NODES {
        string id PK
        string type
        string name
        string color
        string icon
        object position
        object data
    }

    PARAMETERS {
        string id PK
        string name
        string type
        boolean required
        string description
        string in
    }

    ENTITIES {
        string id PK
        string name
        string type
        object position
        array fields
        number width
        number height
    }

    FIELDS {
        number id PK
        string name
        string type
        string length
        boolean nullable
        boolean primaryKey
        boolean unique
        boolean autoIncrement
        string defaultValue
        string comment
        string precision
        string scale
        string collation
        string charset
        boolean unsigned
        boolean zerofill
        boolean foreignKey
    }

    ENTITY_CONNECTIONS {
        string id PK
        string from
        string to
        string type
        string fromField
        string toField
        string junction
    }

    TABLES {
        string id PK
        string name
        object position
        array fields
        number width
        number height
    }

    TABLE_FIELDS {
        number id PK
        string name
        string type
        boolean nullable
        boolean primaryKey
        boolean unique
        string defaultValue
    }
```

## Storage Implementation
All data is stored in the browser's localStorage:
- `apiforge_projects` - Stores all project data as JSON
- `apiforge_current_project` - Stores the ID of the currently selected project

## Relationship Types
1. **Project ↔ Nodes**: One-to-Many (a project contains multiple nodes)
2. **Project ↔ Entities**: One-to-Many (a project contains multiple entities)
3. **Project ↔ Tables**: One-to-Many (a project contains multiple tables)
4. **Node ↔ Parameters**: One-to-Many (a node has multiple parameters)
5. **Node ↔ Node**: Many-to-Many (nodes can be connected to multiple other nodes)
6. **Entity ↔ Fields**: One-to-Many (an entity has multiple fields)
7. **Entity ↔ Entity**: Many-to-Many (entities can be related to multiple other entities)
8. **Table ↔ Table Fields**: One-to-Many (a table has multiple fields)

This comprehensive schema supports the full functionality of the APIForge application, including API design, database schema modeling, and project management.