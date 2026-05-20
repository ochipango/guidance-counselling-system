# Teacher Management API

<cite>
**Referenced Files in This Document**
- [server.js](file://server.js)
- [database.json](file://database.json)
- [package.json](file://package.json)
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)

## Introduction
This document provides comprehensive API documentation for the teacher management endpoints in a guidance and counselling system. The API exposes CRUD operations for managing teacher records, including retrieving all teachers, fetching individual records, creating new entries, updating existing records, and deleting records. It also documents request/response schemas, validation rules, error handling, and practical examples of successful operations and common error responses.

## Project Structure
The project is a Node.js/Express application with a simple JSON-based in-memory database. The server exposes REST endpoints for teacher management and integrates with a basic HTML/CSS/JavaScript frontend for user interaction.

```mermaid
graph TB
subgraph "Server"
S["server.js<br/>Express server"]
D["database.json<br/>JSON database"]
end
subgraph "Frontend"
L["index.html<br/>Login page"]
M["main.js<br/>Login and API utilities"]
DB["dashboard.html<br/>Dashboard"]
DJ["dashboard.js<br/>Teacher management UI"]
end
L --> M
DB --> DJ
M --> S
DJ --> S
S --> D
```

**Diagram sources**
- [server.js:1-300](file://server.js#L1-L300)
- [database.json:1-185](file://database.json#L1-L185)
- [main.js:1-134](file://main.js#L1-L134)
- [dashboard.js:1-251](file://dashboard.js#L1-L251)

**Section sources**
- [server.js:1-300](file://server.js#L1-L300)
- [package.json:1-22](file://package.json#L1-L22)

## Core Components
- Express server configured with CORS and JSON body parsing middleware.
- JSON file-based database for storing teachers, users, and reports.
- Frontend pages that consume the API for authentication and teacher management.

Key implementation highlights:
- Authentication endpoint for user login.
- Teacher management endpoints: GET /api/teachers, GET /api/teachers/:id, POST /api/teachers, PUT /api/teachers/:id, DELETE /api/teachers/:id.
- Report management endpoints for related functionality.

**Section sources**
- [server.js:10-27](file://server.js#L10-L27)
- [server.js:51-139](file://server.js#L51-L139)
- [database.json:1-185](file://database.json#L1-L185)

## Architecture Overview
The system follows a client-server architecture where the frontend interacts with the backend via RESTful HTTP requests. The server reads and writes to a local JSON file acting as the database.

```mermaid
sequenceDiagram
participant Client as "Client Browser"
participant Server as "Express Server"
participant DB as "database.json"
Client->>Server : GET /api/teachers
Server->>DB : Read teachers
DB-->>Server : Teachers array
Server-->>Client : JSON { success : true, teachers : [...] }
Client->>Server : POST /api/teachers
Server->>DB : Write new teacher
DB-->>Server : Updated data
Server-->>Client : JSON { success : true, message, teacher }
Client->>Server : GET /api/teachers/ : id
Server->>DB : Find teacher by id
DB-->>Server : Teacher object or undefined
alt Found
Server-->>Client : JSON { success : true, teacher }
else Not found
Server-->>Client : JSON { success : false, message }
end
```

**Diagram sources**
- [server.js:51-139](file://server.js#L51-L139)
- [database.json:1-185](file://database.json#L1-L185)

## Detailed Component Analysis

### GET /api/teachers
Retrieves all teacher records from the database.

- Method: GET
- Path: /api/teachers
- Authentication: Not required by the endpoint definition
- Request: No body required
- Response:
  - Success: JSON object with success flag and teachers array
  - Error: JSON object with success flag set to false and message
- Status Codes:
  - 200 OK on success
  - 500 Internal Server Error on database read failure

Request Schema
- None (no body)

Response Schema
- success: boolean
- teachers: array of teacher objects

Teacher Object Schema
- id: integer
- name: string
- email: string
- specialization: string
- phone: string (optional)
- school: string (optional)
- qualification: string (optional)

Example Successful Response
- Status: 200
- Body: { "success": true, "teachers": [ { "id": 1, "name": "Mr. John Banda", "email": "john.banda@guidance.edu", "specialization": "Career Counselling", "phone": "+260971234567", "school": "Western High School", "qualification": "Masters in Counselling Psychology" }, ... ] }

Common Error Responses
- 500 Internal Server Error: { "success": false, "message": "Error reading database" }

**Section sources**
- [server.js:51-59](file://server.js#L51-L59)
- [database.json:2-57](file://database.json#L2-L57)

### GET /api/teachers/:id
Fetches a single teacher record by ID.

- Method: GET
- Path: /api/teachers/:id
- Authentication: Not required by the endpoint definition
- Request: No body required
- Response:
  - Success: JSON object with success flag and teacher object
  - Not Found: JSON object with success flag set to false and message
  - Error: JSON object with success flag set to false and message
- Status Codes:
  - 200 OK on success
  - 404 Not Found when teacher does not exist
  - 500 Internal Server Error on database read failure

Request Schema
- None (no body)

Response Schema
- success: boolean
- teacher: teacher object (or null if not found)

Example Successful Response
- Status: 200
- Body: { "success": true, "teacher": { "id": 1, "name": "Mr. John Banda", "email": "john.banda@guidance.edu", "specialization": "Career Counselling", "phone": "+260971234567", "school": "Western High School", "qualification": "Masters in Counselling Psychology" } }

Example Not Found Response
- Status: 404
- Body: { "success": false, "message": "Teacher not found" }

Common Error Responses
- 500 Internal Server Error: { "success": false, "message": "Error reading database" }

Validation Rules
- ID must be a valid integer present in the database

**Section sources**
- [server.js:61-75](file://server.js#L61-L75)
- [database.json:2-57](file://database.json#L2-L57)

### POST /api/teachers
Creates a new teacher record.

- Method: POST
- Path: /api/teachers
- Authentication: Not required by the endpoint definition
- Request: JSON body with teacher fields
- Response:
  - Success: JSON object with success flag, message, and created teacher object
  - Validation Error: JSON object with success flag set to false and message
  - Error: JSON object with success flag set to false and message
- Status Codes:
  - 201 Created on success
  - 400 Bad Request when required fields are missing
  - 500 Internal Server Error on database write failure

Required Fields
- name: string
- email: string
- specialization: string

Optional Fields
- phone: string
- school: string
- qualification: string

Request Schema
- name: string (required)
- email: string (required)
- specialization: string (required)
- phone: string (optional)
- school: string (optional)
- qualification: string (optional)

Response Schema
- success: boolean
- message: string
- teacher: teacher object

Example Successful Response
- Status: 201
- Body: { "success": true, "message": "Teacher added successfully", "teacher": { "id": 7, "name": "Dr. Jane Smith", "email": "jane.smith@example.com", "specialization": "Academic Guidance", "phone": "+260971111111", "school": "Test School", "qualification": "PhD in Education" } }

Example Validation Error Response
- Status: 400
- Body: { "success": false, "message": "Missing required fields" }

Common Error Responses
- 500 Internal Server Error: { "success": false, "message": "Error adding teacher" }

Validation Rules
- name, email, and specialization are required
- All fields are stored as provided; no additional sanitization or format validation is performed

**Section sources**
- [server.js:77-103](file://server.js#L77-L103)
- [database.json:2-57](file://database.json#L2-L57)

### PUT /api/teachers/:id
Updates an existing teacher record with partial updates.

- Method: PUT
- Path: /api/teachers/:id
- Authentication: Not required by the endpoint definition
- Request: JSON body with fields to update
- Response:
  - Success: JSON object with success flag, message, and updated teacher object
  - Not Found: JSON object with success flag set to false and message
  - Error: JSON object with success flag set to false and message
- Status Codes:
  - 200 OK on success
  - 404 Not Found when teacher does not exist
  - 500 Internal Server Error on database write failure

Request Schema
- Fields to update (any subset of teacher object fields):
  - name: string
  - email: string
  - specialization: string
  - phone: string
  - school: string
  - qualification: string

Response Schema
- success: boolean
- message: string
- teacher: teacher object

Example Successful Response
- Status: 200
- Body: { "success": true, "message": "Teacher updated successfully", "teacher": { "id": 1, "name": "Updated Name", "email": "john.banda@guidance.edu", "specialization": "Career Counselling", "phone": "+260971234567", "school": "Western High School", "qualification": "Masters in Counselling Psychology" } }

Example Not Found Response
- Status: 404
- Body: { "success": false, "message": "Teacher not found" }

Common Error Responses
- 500 Internal Server Error: { "success": false, "message": "Error updating teacher" }

Validation Rules
- ID must be a valid integer present in the database
- Partial updates are supported; only provided fields are changed

**Section sources**
- [server.js:105-121](file://server.js#L105-L121)
- [database.json:2-57](file://database.json#L2-L57)

### DELETE /api/teachers/:id
Deletes a teacher record by ID.

- Method: DELETE
- Path: /api/teachers/:id
- Authentication: Not required by the endpoint definition
- Request: No body required
- Response:
  - Success: JSON object with success flag, message, and deleted teacher object
  - Not Found: JSON object with success flag set to false and message
  - Error: JSON object with success flag set to false and message
- Status Codes:
  - 200 OK on success
  - 404 Not Found when teacher does not exist
  - 500 Internal Server Error on database write failure

Request Schema
- None (no body)

Response Schema
- success: boolean
- message: string
- teacher: deleted teacher object

Example Successful Response
- Status: 200
- Body: { "success": true, "message": "Teacher deleted successfully", "teacher": { "id": 1, "name": "Mr. John Banda", "email": "john.banda@guidance.edu", "specialization": "Career Counselling", "phone": "+260971234567", "school": "Western High School", "qualification": "Masters in Counselling Psychology" } }

Example Not Found Response
- Status: 404
- Body: { "success": false, "message": "Teacher not found" }

Common Error Responses
- 500 Internal Server Error: { "success": false, "message": "Error deleting teacher" }

Validation Rules
- ID must be a valid integer present in the database

**Section sources**
- [server.js:123-139](file://server.js#L123-L139)
- [database.json:2-57](file://database.json#L2-L57)

### Request/Response Flow for Teacher Operations
```mermaid
sequenceDiagram
participant Client as "Client"
participant Server as "server.js"
participant DB as "database.json"
Client->>Server : POST /api/teachers
Server->>Server : Validate required fields
alt Missing required fields
Server-->>Client : 400 Bad Request
else Valid
Server->>DB : Append new teacher
DB-->>Server : Updated data
Server-->>Client : 201 Created
end
Client->>Server : PUT /api/teachers/ : id
Server->>DB : Find teacher by id
alt Not found
Server-->>Client : 404 Not Found
else Found
Server->>DB : Merge updates
DB-->>Server : Updated data
Server-->>Client : 200 OK
end
Client->>Server : DELETE /api/teachers/ : id
Server->>DB : Find and remove teacher
alt Not found
Server-->>Client : 404 Not Found
else Found
DB-->>Server : Updated data
Server-->>Client : 200 OK
end
```

**Diagram sources**
- [server.js:77-139](file://server.js#L77-L139)
- [database.json:2-57](file://database.json#L2-L57)

## Dependency Analysis
The server depends on Express, CORS, and body-parser middleware. The database is a JSON file located at the project root. The frontend pages depend on the server endpoints for authentication and teacher management.

```mermaid
graph LR
P["package.json<br/>Dependencies"] --> E["Express"]
P --> C["CORS"]
P --> B["Body Parser"]
S["server.js"] --> E
S --> C
S --> B
S --> D["database.json"]
F1["main.js"] --> S
F2["dashboard.js"] --> S
```

**Diagram sources**
- [package.json:13-17](file://package.json#L13-L17)
- [server.js:1-13](file://server.js#L1-L13)
- [database.json:1-185](file://database.json#L1-L185)
- [main.js:1-134](file://main.js#L1-L134)
- [dashboard.js:1-251](file://dashboard.js#L1-L251)

**Section sources**
- [package.json:13-17](file://package.json#L13-L17)
- [server.js:1-13](file://server.js#L1-L13)

## Performance Considerations
- The database is a JSON file read/written synchronously, which is suitable for small datasets but not optimal for high concurrency or large volumes.
- Consider implementing:
  - Asynchronous file operations
  - In-memory caching for frequent reads
  - Pagination for GET /api/teachers when the dataset grows
  - Indexing by ID for faster lookups
  - Input sanitization and validation libraries
  - Rate limiting and request size limits

## Troubleshooting Guide
Common issues and resolutions:
- Server not running: Ensure the server is started and listening on the expected port.
- Database read/write failures: Verify file permissions and disk space.
- Missing required fields on creation: Ensure name, email, and specialization are provided.
- Not found errors: Confirm the teacher ID exists in the database.
- CORS errors: Verify CORS middleware is enabled and configured correctly.

Error Handling Patterns
- Validation errors return 400 with a descriptive message.
- Not found errors return 404 with a descriptive message.
- Server errors return 500 with a descriptive message.

**Section sources**
- [server.js:30-49](file://server.js#L30-L49)
- [server.js:51-59](file://server.js#L51-L59)
- [server.js:61-75](file://server.js#L61-L75)
- [server.js:77-103](file://server.js#L77-L103)
- [server.js:105-121](file://server.js#L105-L121)
- [server.js:123-139](file://server.js#L123-L139)

## Conclusion
The teacher management API provides essential CRUD operations for managing teacher records with straightforward request/response schemas and clear error handling. While functional for small deployments, consider enhancements for scalability, validation, and performance as the system grows.