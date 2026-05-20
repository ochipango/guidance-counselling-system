# API Reference

<cite>
**Referenced Files in This Document**
- [server.js](file://server.js)
- [package.json](file://package.json)
- [database.json](file://database.json)
- [index.html](file://index.html)
- [main.js](file://main.js)
- [dashboard.html](file://dashboard.html)
- [dashboard.js](file://dashboard.js)
- [reports.html](file://reports.html)
- [reports.js](file://reports.js)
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
10. [Appendices](#appendices)

## Introduction
This document provides comprehensive API documentation for the Guidance and Counselling System. It covers authentication, teacher management, reporting, and analytics endpoints. The backend is a Node.js/Express server serving a JSON-based in-memory database, while the frontend is a browser-based admin interface that consumes these APIs.

## Project Structure
The project consists of:
- Backend server (Node.js/Express) exposing REST endpoints
- Frontend pages (HTML/CSS/JS) that call the backend APIs
- A JSON file acting as the persistent database

```mermaid
graph TB
subgraph "Frontend"
IDX["index.html<br/>Login Page"]
DASH["dashboard.html<br/>Teachers Management"]
REP["reports.html<br/>Reports & Analytics"]
end
subgraph "Backend"
SRV["server.js<br/>Express Server"]
DB["database.json<br/>In-Memory DB"]
end
IDX --> SRV
DASH --> SRV
REP --> SRV
SRV --> DB
```

**Diagram sources**
- [server.js:1-300](file://server.js#L1-L300)
- [database.json:1-185](file://database.json#L1-L185)

**Section sources**
- [server.js:1-300](file://server.js#L1-L300)
- [package.json:1-22](file://package.json#L1-L22)

## Core Components
- Express server with CORS and body parsing middleware
- JSON file-backed storage for users, teachers, and reports
- Frontend pages that call the API endpoints

Key runtime dependencies:
- express
- cors
- body-parser
- Development: nodemon

**Section sources**
- [server.js:1-300](file://server.js#L1-L300)
- [package.json:13-20](file://package.json#L13-L20)

## Architecture Overview
The system follows a thin-client architecture:
- Clients (browser pages) send HTTP requests to the server
- Server validates requests, reads/writes the JSON database, and returns standardized JSON responses
- Frontend pages render data and drive user interactions

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Server as "server.js"
participant DB as "database.json"
Browser->>Server : "POST /api/login"
Server->>DB : "Read users"
Server-->>Browser : "{success,message,user}"
Browser->>Server : "GET /api/teachers"
Server->>DB : "Read teachers"
Server-->>Browser : "{success,teachers}"
Browser->>Server : "POST /api/reports"
Server->>DB : "Write report"
Server-->>Browser : "{success,report}"
```

**Diagram sources**
- [server.js:29-49](file://server.js#L29-L49)
- [server.js:51-59](file://server.js#L51-L59)
- [server.js:175-211](file://server.js#L175-L211)

## Detailed Component Analysis

### Authentication API
Endpoint: POST /api/login
- Purpose: Authenticate a user and return a success flag with user details
- Request headers: Content-Type: application/json
- Request body:
  - username: string (required)
  - password: string (required)
- Response body:
  - success: boolean
  - message: string
  - user: object (when success=true)
    - id: integer
    - username: string
    - role: string
- Status codes:
  - 200 OK: Successful login
  - 400 Bad Request: Missing credentials
  - 401 Unauthorized: Invalid credentials
  - 500 Internal Server Error: Database read error

Example request:
- POST /api/login
- Body: { "username": "...", "password": "..." }

Example response (success):
- 200 OK
- Body: { "success": true, "message": "Login successful", "user": { "id": 1, "username": "admin", "role": "administrator" } }

Example response (invalid credentials):
- 401 Unauthorized
- Body: { "success": false, "message": "Invalid username or password" }

Notes:
- The frontend performs client-side validation before sending the request.
- The server does not implement tokens; authentication state is maintained client-side in sessionStorage.

**Section sources**
- [server.js:29-49](file://server.js#L29-L49)
- [main.js:12-77](file://main.js#L12-L77)
- [index.html:11-28](file://index.html#L11-L28)

### Teacher Management API
Endpoints:
- GET /api/teachers
  - Purpose: List all teachers
  - Response body: { success: boolean, teachers: array }
  - Status codes: 200 OK, 500 Internal Server Error

- GET /api/teachers/:id
  - Purpose: Retrieve a specific teacher by ID
  - Path params: id: integer
  - Response body: { success: boolean, teacher: object }
  - Status codes: 200 OK, 404 Not Found, 500 Internal Server Error

- POST /api/teachers
  - Purpose: Create a new teacher
  - Request body:
    - name: string (required)
    - email: string (required)
    - specialization: string (required)
    - phone: string (optional)
    - school: string (optional)
    - qualification: string (optional)
  - Response body: { success: boolean, message: string, teacher: object }
  - Status codes: 201 Created, 400 Bad Request, 500 Internal Server Error

- PUT /api/teachers/:id
  - Purpose: Update an existing teacher
  - Path params: id: integer
  - Request body: Same as POST (partial updates supported)
  - Response body: { success: boolean, message: string, teacher: object }
  - Status codes: 200 OK, 404 Not Found, 500 Internal Server Error

- DELETE /api/teachers/:id
  - Purpose: Remove a teacher
  - Path params: id: integer
  - Response body: { success: boolean, message: string, teacher: object }
  - Status codes: 200 OK, 404 Not Found, 500 Internal Server Error

Teacher object schema:
- id: integer
- name: string
- email: string
- specialization: string
- phone: string
- school: string
- qualification: string

Example request (create teacher):
- POST /api/teachers
- Headers: Content-Type: application/json
- Body: { "name": "...", "email": "...", "specialization": "..." }

Example response (create):
- 201 Created
- Body: { "success": true, "message": "Teacher added successfully", "teacher": { ... } }

Example response (update):
- 200 OK
- Body: { "success": true, "message": "Teacher updated successfully", "teacher": { ... } }

Example response (delete):
- 200 OK
- Body: { "success": true, "message": "Teacher deleted successfully", "teacher": { ... } }

**Section sources**
- [server.js:51-139](file://server.js#L51-L139)
- [dashboard.js:146-189](file://dashboard.js#L146-L189)
- [dashboard.js:191-212](file://dashboard.js#L191-L212)

### Reporting API
Endpoints:
- GET /api/reports
  - Purpose: List all reports
  - Response body: { success: boolean, reports: array }
  - Status codes: 200 OK, 500 Internal Server Error

- GET /api/reports/:month/:year
  - Purpose: Filter reports by month and year
  - Path params: month: string, year: integer
  - Response body: { success: boolean, reports: array }
  - Status codes: 200 OK, 500 Internal Server Error

- GET /api/reports/teacher/:teacherId
  - Purpose: Filter reports by teacher ID
  - Path params: teacherId: integer
  - Response body: { success: boolean, reports: array }
  - Status codes: 200 OK, 500 Internal Server Error

- POST /api/reports
  - Purpose: Create a new report
  - Request body:
    - month: string (required)
    - year: integer (required)
    - teacherId: integer (required)
    - teacherName: string (optional)
    - pregnanciesRecorded: object (optional)
      - grade10: integer
      - grade11: integer
      - grade12: integer
    - counsellingSessionsHeld: integer
    - counsellingAttendance: object (optional)
      - boys: integer
      - girls: integer
    - careerTalksHeld: integer
    - careerTalksAttendance: object (optional)
      - boys: integer
      - girls: integer
    - socialGuidanceHeld: integer
    - socialGuidanceAttendance: object (optional)
      - boys: integer
      - girls: integer
    - personalGuidanceHeld: integer
    - personalGuidanceAttendance: object (optional)
      - boys: integer
      - girls: integer
    - educationalGuidanceHeld: integer
    - educationalGuidanceAttendance: object (optional)
      - boys: integer
      - girls: integer
  - Response body: { success: boolean, message: string, report: object }
  - Status codes: 201 Created, 400 Bad Request, 500 Internal Server Error

- PUT /api/reports/:id
  - Purpose: Update an existing report
  - Path params: id: integer
  - Request body: Same as POST (partial updates supported)
  - Response body: { success: boolean, message: string, report: object }
  - Status codes: 200 OK, 404 Not Found, 500 Internal Server Error

- DELETE /api/reports/:id
  - Purpose: Remove a report
  - Path params: id: integer
  - Response body: { success: boolean, message: string, report: object }
  - Status codes: 200 OK, 404 Not Found, 500 Internal Server Error

Analytics endpoint:
- GET /api/reports/pregnancy-by-grades
  - Purpose: Aggregate pregnancies by grade across reports
  - Query params:
    - month: string (optional)
    - year: integer (optional)
  - Response body: { success: boolean, summary: object }
    - summary:
      - grade10: integer
      - grade11: integer
      - grade12: integer
      - total: integer
      - reports: array of report summaries
        - id: integer
        - month: string
        - year: integer
        - teacherName: string
        - grade10: integer
        - grade11: integer
        - grade12: integer
        - total: integer

Report object schema:
- id: integer
- month: string
- year: integer
- teacherId: integer
- teacherName: string
- pregnanciesRecorded: object
- counsellingSessionsHeld: integer
- counsellingAttendance: object
- careerTalksHeld: integer
- careerTalksAttendance: object
- socialGuidanceHeld: integer
- socialGuidanceAttendance: object
- personalGuidanceHeld: integer
- personalGuidanceAttendance: object
- educationalGuidanceHeld: integer
- educationalGuidanceAttendance: object
- createdDate: string (YYYY-MM-DD)

Example request (create report):
- POST /api/reports
- Headers: Content-Type: application/json
- Body: { "month": "May", "year": 2026, "teacherId": 1, "teacherName": "Mr. John Banda", ... }

Example response (create):
- 201 Created
- Body: { "success": true, "message": "Report created successfully", "report": { ... } }

Example response (analytics):
- 200 OK
- Body: { "success": true, "summary": { "grade10": 3, "grade11": 4, "grade12": 5, "total": 12, "reports": [...] } }

**Section sources**
- [server.js:141-293](file://server.js#L141-L293)
- [reports.js:280-334](file://reports.js#L280-L334)
- [reports.js:336-356](file://reports.js#L336-L356)
- [reports.js:402-423](file://reports.js#L402-L423)

### Request/Response Schemas and Examples

Authentication
- Request: { "username": "string", "password": "string" }
- Success response: { "success": true, "message": "string", "user": { "id": 1, "username": "string", "role": "string" } }
- Error response: { "success": false, "message": "string" }

Teachers
- Request (create/update): { "name": "string", "email": "string", "specialization": "string", "phone": "string", "school": "string", "qualification": "string" }
- Success response: { "success": true, "message": "string", "teacher": { ... } }
- Error response: { "success": false, "message": "string" }

Reports
- Request (create/update): { "month": "string", "year": 1234, "teacherId": 1, "teacherName": "string", "pregnanciesRecorded": { "grade10": 0, "grade11": 0, "grade12": 0 }, ... }
- Success response: { "success": true, "message": "string", "report": { ... } }
- Error response: { "success": false, "message": "string" }

Analytics
- Query params: month=string&year=integer
- Success response: { "success": true, "summary": { "grade10": 0, "grade11": 0, "grade12": 0, "total": 0, "reports": [...] } }
- Error response: { "success": false, "message": "string" }

HTTP Status Codes
- 200 OK: Successful operation
- 201 Created: Resource created
- 400 Bad Request: Validation errors
- 401 Unauthorized: Authentication failure
- 404 Not Found: Resource not found
- 500 Internal Server Error: Server error

**Section sources**
- [server.js:29-49](file://server.js#L29-L49)
- [server.js:51-139](file://server.js#L51-L139)
- [server.js:141-293](file://server.js#L141-L293)

### API Testing Guidelines
- Start the server locally and ensure the database file exists
- Use a REST client (curl, Postman, Insomnia) or browser developer tools
- Test authentication first with valid credentials from the database
- Verify CRUD operations for teachers and reports
- Test analytics endpoint with and without filters
- Validate error responses for missing fields and invalid IDs

Common integration patterns:
- Frontend pages call the API endpoints and parse standardized success/error responses
- Client-side code handles redirects and session persistence
- Filtering and analytics are performed client-side after receiving aggregated data

**Section sources**
- [main.js:12-77](file://main.js#L12-L77)
- [dashboard.js:26-40](file://dashboard.js#L26-L40)
- [reports.js:63-76](file://reports.js#L63-L76)
- [reports.js:402-423](file://reports.js#L402-L423)

## Dependency Analysis
The server depends on:
- express for routing and middleware
- cors for cross-origin support
- body-parser for JSON parsing
- filesystem for reading/writing the database

```mermaid
graph LR
PKG["package.json"]
EXP["express"]
CRS["cors"]
BP["body-parser"]
SRV["server.js"]
DBF["database.json"]
PKG --> EXP
PKG --> CRS
PKG --> BP
SRV --> EXP
SRV --> CRS
SRV --> BP
SRV --> DBF
```

**Diagram sources**
- [package.json:13-20](file://package.json#L13-L20)
- [server.js:1-16](file://server.js#L1-L16)

**Section sources**
- [package.json:13-20](file://package.json#L13-L20)
- [server.js:1-16](file://server.js#L1-L16)

## Performance Considerations
- The server uses synchronous file I/O for simplicity; this is acceptable for small datasets but may become a bottleneck under heavy concurrent load
- Consider implementing asynchronous file operations and caching for production
- Pagination is not implemented; large lists may benefit from limit/offset or cursor-based pagination
- No built-in rate limiting; consider adding middleware for protection against abuse

## Troubleshooting Guide
Common issues and resolutions:
- Server not running: Ensure the server is started and listening on the expected port
- Database file missing: Confirm database.json exists and is readable
- CORS errors: Verify the server is configured to accept requests from the frontend origin
- Authentication failures: Check credentials against the users collection
- 404 Not Found: Verify resource IDs and endpoint paths
- 500 Internal Server Error: Inspect server logs for exceptions during file read/write

**Section sources**
- [server.js:18-27](file://server.js#L18-L27)
- [server.js:29-49](file://server.js#L29-L49)
- [server.js:51-139](file://server.js#L51-L139)
- [server.js:141-293](file://server.js#L141-L293)

## Conclusion
The Guidance and Counselling System provides a straightforward REST API for managing teachers and reports, with integrated analytics. The API responses follow a consistent success/error pattern, enabling robust client integrations. For production deployments, consider enhancing reliability, scalability, and security.

## Appendices

### Database Schema
- users: array of user objects with id, username, password, role
- teachers: array of teacher objects with id, name, email, specialization, phone, school, qualification
- reports: array of report objects with monthly guidance metrics and pregnancy counts

**Section sources**
- [database.json:1-185](file://database.json#L1-L185)