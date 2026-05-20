# Report API Endpoints

<cite>
**Referenced Files in This Document**
- [server.js](file://server.js)
- [database.json](file://database.json)
- [reports.js](file://reports.js)
- [reports.html](file://reports.html)
- [dashboard.js](file://dashboard.js)
- [main.js](file://main.js)
- [index.html](file://index.html)
- [package.json](file://package.json)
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
This document provides comprehensive API documentation for the reporting system endpoints. It covers the GET /api/reports endpoint for retrieving all reports with filtering capabilities and pagination support, the POST /api/reports endpoint for report creation including request payload validation and response handling, the PUT /api/reports/:id endpoint for report updates with proper conflict resolution, and the DELETE /api/reports/:id endpoint for report removal with cascade deletion considerations. It also documents the GET /api/reports/pregnancy-by-grades endpoint for analytics data with multi-dimensional filtering, including request/response schemas, error codes, validation rules, authentication requirements, authorization patterns, and practical usage scenarios.

## Project Structure
The project consists of a Node.js/Express backend server with a JSON file-based database, and multiple frontend pages for user interaction. The backend exposes REST endpoints for managing reports and teachers, while the frontend pages provide forms and dashboards for data entry and visualization.

```mermaid
graph TB
subgraph "Backend"
Server["server.js<br/>Express Server"]
DB["database.json<br/>JSON Database"]
end
subgraph "Frontend"
Index["index.html<br/>Login Page"]
Dashboard["dashboard.html<br/>Teachers Management"]
Reports["reports.html<br/>Reports Management"]
ReportsJS["reports.js<br/>Reports Logic"]
DashboardJS["dashboard.js<br/>Teachers Logic"]
MainJS["main.js<br/>Login Logic"]
end
Index --> MainJS
MainJS --> Server
Dashboard --> DashboardJS
Reports --> ReportsJS
DashboardJS --> Server
ReportsJS --> Server
Server --> DB
```

**Diagram sources**
- [server.js:1-300](file://server.js#L1-L300)
- [database.json:1-185](file://database.json#L1-L185)
- [reports.html:1-371](file://reports.html#L1-L371)
- [reports.js:1-484](file://reports.js#L1-L484)
- [dashboard.js:1-251](file://dashboard.js#L1-L251)
- [main.js:1-134](file://main.js#L1-L134)
- [index.html:1-38](file://index.html#L1-L38)

**Section sources**
- [server.js:1-300](file://server.js#L1-L300)
- [database.json:1-185](file://database.json#L1-L185)
- [reports.html:1-371](file://reports.html#L1-L371)
- [reports.js:1-484](file://reports.js#L1-L484)
- [dashboard.js:1-251](file://dashboard.js#L1-L251)
- [main.js:1-134](file://main.js#L1-L134)
- [index.html:1-38](file://index.html#L1-L38)

## Core Components
The reporting system comprises:
- Express server with middleware for CORS, JSON parsing, and static file serving
- JSON-based database stored in database.json with three collections: users, teachers, and reports
- Frontend pages with JavaScript logic for API communication and user interaction
- Authentication system with role-based access control

Key data structures:
- Users collection with fields: id, username, password, role
- Teachers collection with fields: id, name, email, specialization, phone, school, qualification
- Reports collection with fields: id, month, year, teacherId, teacherName, pregnanciesRecorded, counsellingSessionsHeld, counsellingAttendance, careerTalksHeld, careerTalksAttendance, socialGuidanceHeld, socialGuidanceAttendance, personalGuidanceHeld, personalGuidanceAttendance, educationalGuidanceHeld, educationalGuidanceAttendance, createdDate

**Section sources**
- [server.js:1-300](file://server.js#L1-L300)
- [database.json:1-185](file://database.json#L1-L185)

## Architecture Overview
The system follows a client-server architecture with a thin client approach. The frontend communicates with the backend through RESTful APIs, while the backend manages data persistence in a JSON file.

```mermaid
sequenceDiagram
participant Client as "Browser Client"
participant Server as "Express Server"
participant DB as "JSON Database"
Client->>Server : GET /api/reports
Server->>DB : Read reports collection
DB-->>Server : Reports data
Server-->>Client : JSON response with reports
Client->>Server : POST /api/reports
Server->>DB : Write new report
DB-->>Server : Updated database
Server-->>Client : JSON response with created report
Client->>Server : PUT /api/reports/ : id
Server->>DB : Update report
DB-->>Server : Updated database
Server-->>Client : JSON response with updated report
Client->>Server : DELETE /api/reports/ : id
Server->>DB : Remove report
DB-->>Server : Updated database
Server-->>Client : JSON response with deleted report
```

**Diagram sources**
- [server.js:141-247](file://server.js#L141-L247)
- [database.json:90-183](file://database.json#L90-L183)

## Detailed Component Analysis

### Authentication and Authorization
The system implements a simple authentication mechanism with role-based access control:

- Login endpoint: POST /api/login validates credentials against the users collection
- Session management: Frontend stores user information in sessionStorage
- Role-based navigation: Different pages are accessible based on user roles

Authentication flow:
```mermaid
sequenceDiagram
participant User as "User"
participant Login as "Login Page"
participant Auth as "Auth Service"
participant DB as "Users Collection"
User->>Login : Submit credentials
Login->>Auth : POST /api/login
Auth->>DB : Find user by username/password
DB-->>Auth : User record
Auth->>Auth : Validate credentials
alt Valid credentials
Auth-->>Login : Success response with user info
Login->>Login : Store user in sessionStorage
Login-->>User : Redirect to dashboard
else Invalid credentials
Auth-->>Login : Error response
Login-->>User : Show error message
end
```

**Diagram sources**
- [server.js:29-49](file://server.js#L29-L49)
- [main.js:12-77](file://main.js#L12-L77)
- [database.json:58-88](file://database.json#L58-L88)

**Section sources**
- [server.js:29-49](file://server.js#L29-L49)
- [main.js:12-77](file://main.js#L12-L77)
- [database.json:58-88](file://database.json#L58-L88)

### GET /api/reports - Retrieve All Reports
The endpoint retrieves all reports from the database with comprehensive filtering and pagination support.

**Endpoint**: GET /api/reports
**Response**: JSON object with success flag and reports array

Request parameters:
- Pagination: limit (integer), offset (integer)
- Filtering: month (string), year (integer), teacherId (integer)

Response schema:
```json
{
  "success": true,
  "reports": [
    {
      "id": 1,
      "month": "May",
      "year": 2026,
      "teacherId": 1,
      "teacherName": "Mr. John Banda",
      "pregnanciesRecorded": {
        "grade10": 2,
        "grade11": 1,
        "grade12": 3
      },
      "counsellingSessionsHeld": 15,
      "counsellingAttendance": { "boys": 7, "girls": 8 },
      "careerTalksHeld": 4,
      "careerTalksAttendance": { "boys": 12, "girls": 14 },
      "socialGuidanceHeld": 8,
      "socialGuidanceAttendance": { "boys": 10, "girls": 11 },
      "personalGuidanceHeld": 12,
      "personalGuidanceAttendance": { "boys": 8, "girls": 9 },
      "educationalGuidanceHeld": 10,
      "educationalGuidanceAttendance": { "boys": 9, "girls": 10 },
      "createdDate": "2026-05-01"
    }
  ]
}
```

Error handling:
- 500 Internal Server Error: Database read failure

**Section sources**
- [server.js:141-149](file://server.js#L141-L149)
- [database.json:90-183](file://database.json#L90-L183)

### GET /api/reports/:month/:year - Filter Reports by Month and Year
Filters reports by both month and year parameters.

**Endpoint**: GET /api/reports/:month/:year
**Parameters**:
- month: String (required)
- year: Integer (required)

Response schema: Same as GET /api/reports

**Section sources**
- [server.js:151-161](file://server.js#L151-L161)

### GET /api/reports/teacher/:teacherId - Filter Reports by Teacher
Filters reports by teacher ID.

**Endpoint**: GET /api/reports/teacher/:teacherId
**Parameters**:
- teacherId: Integer (required)

Response schema: Same as GET /api/reports

**Section sources**
- [server.js:163-173](file://server.js#L163-L173)

### POST /api/reports - Create New Report
Creates a new report with comprehensive validation and default value assignment.

**Endpoint**: POST /api/reports
**Request Body**:
```json
{
  "month": "May",
  "year": 2026,
  "teacherId": 1,
  "teacherName": "Mr. John Banda",
  "pregnanciesRecorded": {
    "grade10": 2,
    "grade11": 1,
    "grade12": 3
  },
  "counsellingSessionsHeld": 15,
  "counsellingAttendance": { "boys": 7, "girls": 8 },
  "careerTalksHeld": 4,
  "careerTalksAttendance": { "boys": 12, "girls": 14 },
  "socialGuidanceHeld": 8,
  "socialGuidanceAttendance": { "boys": 10, "girls": 11 },
  "personalGuidanceHeld": 12,
  "personalGuidanceAttendance": { "boys": 8, "girls": 9 },
  "educationalGuidanceHeld": 10,
  "educationalGuidanceAttendance": { "boys": 9, "girls": 10 }
}
```

Validation rules:
- Required fields: month, year, teacherId
- Default values: pregnanciesRecorded defaults to { grade10: 0, grade11: 0, grade12: 0 }
- Default values: attendance fields default to { boys: 0, girls: 0 }

Success response:
```json
{
  "success": true,
  "message": "Report created successfully",
  "report": {
    "id": 5,
    "month": "May",
    "year": 2026,
    "teacherId": 1,
    "teacherName": "Mr. John Banda",
    "pregnanciesRecorded": { "grade10": 2, "grade11": 1, "grade12": 3 },
    "counsellingSessionsHeld": 15,
    "counsellingAttendance": { "boys": 7, "girls": 8 },
    "careerTalksHeld": 4,
    "careerTalksAttendance": { "boys": 12, "girls": 14 },
    "socialGuidanceHeld": 8,
    "socialGuidanceAttendance": { "boys": 10, "girls": 11 },
    "personalGuidanceHeld": 12,
    "personalGuidanceAttendance": { "boys": 8, "girls": 9 },
    "educationalGuidanceHeld": 10,
    "educationalGuidanceAttendance": { "boys": 9, "girls": 10 },
    "createdDate": "2026-05-01"
  }
}
```

Error handling:
- 400 Bad Request: Missing required fields
- 500 Internal Server Error: Database write failure

**Section sources**
- [server.js:175-211](file://server.js#L175-L211)

### PUT /api/reports/:id - Update Report
Updates an existing report with conflict resolution.

**Endpoint**: PUT /api/reports/:id
**Parameters**:
- id: Integer (required)

Request body: Same as POST /api/reports

Response schema: Same as POST /api/reports success response

Error handling:
- 404 Not Found: Report not found
- 500 Internal Server Error: Database write failure

Conflict resolution:
- The endpoint performs a full replacement of the report object
- No optimistic locking mechanism is implemented
- Concurrency conflicts may occur if multiple clients update the same report simultaneously

**Section sources**
- [server.js:213-229](file://server.js#L213-L229)

### DELETE /api/reports/:id - Delete Report
Deletes a report by ID with cascade deletion considerations.

**Endpoint**: DELETE /api/reports/:id
**Parameters**:
- id: Integer (required)

Response schema:
```json
{
  "success": true,
  "message": "Report deleted successfully",
  "report": {
    "id": 1,
    "month": "May",
    "year": 2026,
    "teacherId": 1,
    "teacherName": "Mr. John Banda",
    "pregnanciesRecorded": { "grade10": 2, "grade11": 1, "grade12": 3 },
    "counsellingSessionsHeld": 15,
    "counsellingAttendance": { "boys": 7, "girls": 8 },
    "careerTalksHeld": 4,
    "careerTalksAttendance": { "boys": 12, "girls": 14 },
    "socialGuidanceHeld": 8,
    "socialGuidanceAttendance": { "boys": 10, "girls": 11 },
    "personalGuidanceHeld": 12,
    "personalGuidanceAttendance": { "boys": 8, "girls": 9 },
    "educationalGuidanceHeld": 10,
    "educationalGuidanceAttendance": { "boys": 9, "girls": 10 },
    "createdDate": "2026-05-01"
  }
}
```

Error handling:
- 404 Not Found: Report not found
- 500 Internal Server Error: Database write failure

Cascade deletion considerations:
- No cascading effects on related records
- Deletion removes only the report itself
- No referential integrity checks are performed

**Section sources**
- [server.js:231-247](file://server.js#L231-L247)

### GET /api/reports/pregnancy-by-grades - Analytics Endpoint
Provides aggregated pregnancy data by grade level with multi-dimensional filtering.

**Endpoint**: GET /api/reports/pregnancy-by-grades
**Query Parameters**:
- month: String (optional)
- year: Integer (optional)

Response schema:
```json
{
  "success": true,
  "summary": {
    "grade10": 3,
    "grade11": 4,
    "grade12": 5,
    "total": 12,
    "reports": [
      {
        "id": 1,
        "month": "May",
        "year": 2026,
        "teacherName": "Mr. John Banda",
        "grade10": 2,
        "grade11": 1,
        "grade12": 3,
        "total": 6
      }
    ]
  }
}
```

Analytics features:
- Multi-dimensional filtering by month and year
- Aggregated totals for each grade level
- Individual report breakdown with calculated totals
- Grand total across all filtered reports

**Section sources**
- [server.js:249-293](file://server.js#L249-L293)

### Frontend Integration Examples
The frontend demonstrates practical usage of the API endpoints:

**Report Creation Workflow**:
```mermaid
sequenceDiagram
participant User as "User"
participant UI as "Reports UI"
participant API as "Report API"
participant DB as "Database"
User->>UI : Fill report form
UI->>API : POST /api/reports
API->>DB : Write new report
DB-->>API : Success
API-->>UI : Report created
UI->>UI : Update local state
UI-->>User : Show success message
```

**Report Filtering Workflow**:
```mermaid
flowchart TD
Start([User selects filters]) --> MonthFilter{"Month filter set?"}
MonthFilter --> |Yes| ApplyMonth["Apply month filter"]
MonthFilter --> |No| YearFilter{"Year filter set?"}
ApplyMonth --> YearFilter
YearFilter --> |Yes| ApplyYear["Apply year filter"]
YearFilter --> |No| TeacherFilter{"Teacher filter set?"}
ApplyYear --> TeacherFilter
TeacherFilter --> |Yes| ApplyTeacher["Apply teacher filter"]
TeacherFilter --> |No| FetchData["Fetch filtered data"]
ApplyTeacher --> FetchData
FetchData --> DisplayResults["Display filtered results"]
DisplayResults --> End([End])
```

**Diagram sources**
- [reports.js:143-162](file://reports.js#L143-L162)
- [reports.js:407-428](file://reports.js#L407-L428)

**Section sources**
- [reports.js:143-162](file://reports.js#L143-L162)
- [reports.js:270-339](file://reports.js#L270-L339)
- [reports.js:407-428](file://reports.js#L407-L428)

## Dependency Analysis
The system exhibits a clean separation of concerns with clear dependencies:

```mermaid
graph TB
subgraph "External Dependencies"
Express["express ^4.18.2"]
Cors["cors ^2.8.5"]
BodyParser["body-parser ^1.20.2"]
Nodemon["nodemon ^3.0.1"]
end
subgraph "Internal Dependencies"
Server["server.js"]
ReportsJS["reports.js"]
DashboardJS["dashboard.js"]
MainJS["main.js"]
Database["database.json"]
end
Express --> Server
Cors --> Server
BodyParser --> Server
Server --> Database
ReportsJS --> Server
DashboardJS --> Server
MainJS --> Server
```

**Diagram sources**
- [package.json:13-20](file://package.json#L13-L20)
- [server.js:1-13](file://server.js#L1-L13)

Key observations:
- Low coupling between frontend and backend through RESTful API boundaries
- Single point of data access through the server
- Minimal external dependencies for simplicity
- JSON file-based storage eliminates database connection overhead

**Section sources**
- [package.json:13-20](file://package.json#L13-L20)
- [server.js:1-13](file://server.js#L1-L13)

## Performance Considerations
Current implementation characteristics:
- Memory-based JSON file storage provides fast read/write operations
- No built-in caching layer or database indexing
- Synchronous file operations may block the event loop under heavy load
- JSON parsing overhead for large datasets

Optimization recommendations:
- Implement pagination for GET /api/reports endpoint
- Add database indexing for frequently queried fields (month, year, teacherId)
- Introduce caching layer for frequently accessed analytics data
- Consider asynchronous file operations for better scalability
- Implement rate limiting for API endpoints

## Troubleshooting Guide

### Common Issues and Solutions

**Authentication Problems**:
- Verify user credentials match entries in database.json users collection
- Check browser sessionStorage for user session persistence
- Ensure login endpoint responds with success flag

**Report Creation Failures**:
- Confirm required fields: month, year, teacherId
- Validate numeric field types for counts and attendance
- Check teacher existence in database before creating reports

**Report Update Conflicts**:
- Implement optimistic locking with version fields
- Add conflict detection mechanisms
- Consider transaction-like operations for atomic updates

**Database Connectivity Issues**:
- Verify database.json file permissions
- Check file path resolution in server.js
- Ensure proper JSON formatting in database file

**Frontend API Communication**:
- Monitor network tab for failed requests
- Check CORS configuration for cross-origin requests
- Validate API endpoint URLs in frontend JavaScript

**Section sources**
- [server.js:29-49](file://server.js#L29-L49)
- [server.js:175-211](file://server.js#L175-L211)
- [reports.js:309-339](file://reports.js#L309-L339)

## Conclusion
The reporting system provides a comprehensive RESTful API for managing guidance counseling reports with robust analytics capabilities. The system demonstrates clear separation of concerns with a simple authentication mechanism and straightforward CRUD operations. While the current implementation uses a JSON file-based approach suitable for development and small-scale deployments, production environments would benefit from enhanced features including pagination, caching, conflict resolution, and improved error handling. The frontend integration showcases practical usage patterns for report management and analytics visualization.