# Reporting API

<cite>
**Referenced Files in This Document**
- [server.js](file://server.js)
- [reports.js](file://reports.js)
- [database.json](file://database.json)
- [reports.html](file://reports.html)
- [reports.css](file://reports.css)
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
10. [Appendices](#appendices)

## Introduction
This document provides comprehensive API documentation for the reporting endpoints in the Guidance and Counselling System. It covers all HTTP endpoints for managing monthly guidance reports, including listing, filtering, creating, updating, and deleting reports. It also documents the data model, validation rules, error handling, and provides examples of complex report structures and filtering operations.

## Project Structure
The project is a client-server application with a simple Express.js backend serving static HTML/CSS/JavaScript frontend pages. The server exposes REST endpoints for reports and integrates with a local JSON database file.

```mermaid
graph TB
Client["Browser Client<br/>reports.html + reports.js"] --> Server["Express Server<br/>server.js"]
Server --> DB["Database File<br/>database.json"]
Client --> |HTTP Requests| Server
Server --> |JSON Responses| Client
```

**Diagram sources**
- [server.js:1-298](file://server.js#L1-L298)
- [reports.js:1-484](file://reports.js#L1-L484)
- [database.json:1-185](file://database.json#L1-L185)

**Section sources**
- [server.js:1-298](file://server.js#L1-L298)
- [reports.js:1-484](file://reports.js#L1-L484)
- [database.json:1-185](file://database.json#L1-L185)

## Core Components
- Express server with CORS and JSON body parsing middleware
- Static file serving for HTML/CSS/JS
- JSON-based persistence via a local database file
- Report endpoints for listing, filtering, creating, updating, and deleting monthly guidance reports
- Additional endpoint for aggregated pregnancy data by grade

Key endpoints:
- GET /api/reports
- GET /api/reports/:month/:year
- GET /api/reports/teacher/:teacherId
- POST /api/reports
- PUT /api/reports/:id
- DELETE /api/reports/:id
- GET /api/reports/pregnancy-by-grades

**Section sources**
- [server.js:141-245](file://server.js#L141-L245)
- [server.js:247-291](file://server.js#L247-L291)

## Architecture Overview
The system follows a thin-client architecture:
- Frontend (reports.html + reports.js) handles UI rendering and user interactions
- Backend (server.js) exposes REST endpoints and manages data persistence
- Data stored in a single JSON file (database.json)

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant ReportsJS as "reports.js"
participant Server as "server.js"
participant DB as "database.json"
Browser->>ReportsJS : User clicks "Add Report"
ReportsJS->>Server : POST /api/reports {report payload}
Server->>DB : Write report to JSON
DB-->>Server : Confirmation
Server-->>ReportsJS : {success : true, report}
ReportsJS->>ReportsJS : Refresh UI with new report
```

**Diagram sources**
- [reports.js:270-339](file://reports.js#L270-L339)
- [server.js:175-209](file://server.js#L175-L209)
- [database.json:90-183](file://database.json#L90-L183)

## Detailed Component Analysis

### Data Model
The report entity contains:
- Identification: id, month, year, teacherId, teacherName
- Pregnancy metrics: pregnanciesRecorded (nested object with grade10, grade11, grade12)
- Guidance activities: careerVocationalGuidanceHeld, socialGuidanceHeld, personalGuidanceHeld, educationalGuidanceHeld
- Attendance metrics: careerVocationalGuidanceAttendance, socialGuidanceAttendance, personalGuidanceAttendance, educationalGuidanceAttendance (each nested object with boys and girls)
- Metadata: createdDate

Validation rules:
- Required fields for creation: month, year, teacherId
- Optional fields: teacherName, all numeric counts default to 0 if missing
- Nested objects: pregnanciesRecorded defaults to { grade10: 0, grade11: 0, grade12: 0 }; attendance objects default to { boys: 0, girls: 0 }

Example structure (from database):
- pregnanciesRecorded: { grade10: 2, grade11: 1, grade12: 3 }
- careerVocationalGuidanceHeld: 4
- careerVocationalGuidanceAttendance: { boys: 12, girls: 14 }
- socialGuidanceHeld: 8
- socialGuidanceAttendance: { boys: 10, girls: 11 }
- personalGuidanceHeld: 12
- personalGuidanceAttendance: { boys: 8, girls: 9 }
- educationalGuidanceHeld: 10
- educationalGuidanceAttendance: { boys: 9, girls: 10 }
- createdDate: "2026-05-01"

**Section sources**
- [database.json:90-183](file://database.json#L90-L183)
- [server.js:175-209](file://server.js#L175-L209)

### Endpoint: GET /api/reports
Purpose: Retrieve all monthly guidance reports.

Behavior:
- Reads the entire reports collection from the database
- Returns a success flag and the reports array

Response format:
- Success: { success: true, reports: [...] }
- Error: { success: false, message: "Error reading reports" }

Status codes:
- 200 on success
- 500 on internal error

**Section sources**
- [server.js:141-149](file://server.js#L141-L149)

### Endpoint: GET /api/reports/:month/:year
Purpose: Filter reports by specific month and year.

Parameters:
- month: string (e.g., "May")
- year: integer (e.g., 2026)

Behavior:
- Filters reports where month equals the path parameter and year equals the parsed integer
- Returns filtered results

Response format:
- Success: { success: true, reports: [...] }
- Error: { success: false, message: "Error reading reports" }

Status codes:
- 200 on success
- 500 on internal error

**Section sources**
- [server.js:151-161](file://server.js#L151-L161)

### Endpoint: GET /api/reports/teacher/:teacherId
Purpose: Retrieve reports by teacher identifier.

Parameters:
- teacherId: integer (teacher's ID)

Behavior:
- Filters reports where teacherId equals the parsed integer
- Returns filtered results

Response format:
- Success: { success: true, reports: [...] }
- Error: { success: false, message: "Error reading reports" }

Status codes:
- 200 on success
- 500 on internal error

**Section sources**
- [server.js:163-173](file://server.js#L163-L173)

### Endpoint: POST /api/reports
Purpose: Create a new monthly guidance report.

Request body schema:
- Required:
  - month: string
  - year: integer
  - teacherId: integer
- Optional:
  - teacherName: string
  - pregnanciesRecorded: object with keys grade10, grade11, grade12 (integers)
  - careerVocationalGuidanceHeld: integer
  - careerVocationalGuidanceAttendance: object with boys, girls (integers)
  - socialGuidanceHeld: integer
  - socialGuidanceAttendance: object with boys, girls (integers)
  - personalGuidanceHeld: integer
  - personalGuidanceAttendance: object with boys, girls (integers)
  - educationalGuidanceHeld: integer
  - educationalGuidanceAttendance: object with boys, girls (integers)

Validation:
- Missing required fields result in 400 with message "Missing required fields"
- Defaults applied for missing optional fields

Response format:
- Success: { success: true, message: "Report created successfully", report: {...} }
- Error: { success: false, message: "Error creating report" }

Status codes:
- 200 on success
- 400 on validation failure
- 500 on internal error

**Section sources**
- [server.js:175-209](file://server.js#L175-L209)

### Endpoint: PUT /api/reports/:id
Purpose: Update an existing report.

Parameters:
- id: integer (report ID)

Request body:
- Supports partial updates; all fields are merged into the existing record

Behavior:
- Locates report by ID
- Replaces the record with merged data
- Writes updated data back to database

Response format:
- Success: { success: true, message: "Report updated successfully", report: {...} }
- Error: { success: false, message: "Error updating report" }

Status codes:
- 200 on success
- 404 if report not found
- 500 on internal error

**Section sources**
- [server.js:211-227](file://server.js#L211-L227)

### Endpoint: DELETE /api/reports/:id
Purpose: Delete a report.

Parameters:
- id: integer (report ID)

Behavior:
- Locates report by ID
- Removes it from the array
- Writes updated data back to database

Response format:
- Success: { success: true, message: "Report deleted successfully", report: {...} }
- Error: { success: false, message: "Error deleting report" }

Status codes:
- 200 on success
- 404 if report not found
- 500 on internal error

**Section sources**
- [server.js:229-245](file://server.js#L229-L245)

### Endpoint: GET /api/reports/pregnancy-by-grades
Purpose: Aggregate pregnancy data by grade across filtered reports.

Query parameters:
- month: optional string
- year: optional integer

Behavior:
- Optionally filters reports by month and/or year
- Aggregates pregnanciesRecorded across all matching reports
- Returns a summary with totals per grade and a detailed list

Response format:
- Success: { success: true, summary: { grade10, grade11, grade12, total, reports: [...] } }
- Error: { success: false, message: "Error reading pregnancy data" }

Status codes:
- 200 on success
- 500 on internal error

**Section sources**
- [server.js:247-291](file://server.js#L247-L291)

### Frontend Integration
The frontend (reports.html + reports.js) interacts with the API to:
- Load all reports and display them in a table
- Filter reports by month, year, and teacher
- Create new reports via a modal form
- Update existing reports
- Delete reports
- Display aggregated pregnancy data by grade

Key frontend behaviors:
- Uses fetch() to communicate with API endpoints
- Handles success/error responses and updates UI accordingly
- Applies defaults for missing nested objects during form submission

**Section sources**
- [reports.js:62-76](file://reports.js#L62-L76)
- [reports.js:143-162](file://reports.js#L143-L162)
- [reports.js:270-339](file://reports.js#L270-L339)
- [reports.js:341-361](file://reports.js#L341-L361)
- [reports.html:232-352](file://reports.html#L232-L352)

## Dependency Analysis
The server depends on:
- Express for routing and middleware
- CORS for cross-origin requests
- Body-parser for JSON request parsing
- File system for reading/writing the database

```mermaid
graph LR
Express["express"] --> Server["server.js"]
CORS["cors"] --> Server
BodyParser["body-parser"] --> Server
FS["fs"] --> Server
Path["path"] --> Server
Server --> DBFile["database.json"]
```

**Diagram sources**
- [server.js:1-16](file://server.js#L1-L16)
- [package.json:13-20](file://package.json#L13-L20)

**Section sources**
- [server.js:1-16](file://server.js#L1-L16)
- [package.json:13-20](file://package.json#L13-L20)

## Performance Considerations
- Single-file JSON database: Suitable for development/demo but not optimal for production scale
- In-memory filtering: Filtering operations are O(n) over the reports array
- Recommendations for production:
  - Replace JSON file with a proper database (e.g., PostgreSQL, MongoDB)
  - Add pagination for GET /api/reports
  - Implement indexing on frequently queried fields (month, year, teacherId)
  - Add caching for aggregated endpoints like pregnancy-by-grades
  - Use connection pooling and database transactions for updates

## Troubleshooting Guide
Common issues and resolutions:
- Server not running: Ensure Node.js is installed and run npm start or npm run dev
- CORS errors: Verify CORS middleware is enabled
- Database file not found: Confirm database.json exists in the project root
- Validation failures on POST: Ensure required fields (month, year, teacherId) are provided
- 404 Not Found: Occurs when trying to update/delete a non-existent report ID
- Internal server errors: Check server logs for exceptions during file operations

Error handling patterns:
- All endpoints return a consistent response envelope with success and message fields
- Numeric fields default to 0 when missing
- Nested objects default to zeroed structures when absent

**Section sources**
- [server.js:175-209](file://server.js#L175-L209)
- [server.js:211-245](file://server.js#L211-L245)

## Conclusion
The Reporting API provides a straightforward CRUD interface for monthly guidance reports with filtering capabilities and aggregated analytics. While functional for demonstration, production deployment requires database migration, enhanced validation, and performance optimizations.

## Appendices

### Request/Response Examples

GET /api/reports
- Request: GET /api/reports
- Response: { success: true, reports: [...] }

GET /api/reports/May/2026
- Request: GET /api/reports/May/2026
- Response: { success: true, reports: [...] }

GET /api/reports/teacher/1
- Request: GET /api/reports/teacher/1
- Response: { success: true, reports: [...] }

POST /api/reports
- Request: { month: "May", year: 2026, teacherId: 1, teacherName: "Mr. John Banda", pregnanciesRecorded: { grade10: 2, grade11: 1, grade12: 3 }, careerVocationalGuidanceHeld: 4, careerVocationalGuidanceAttendance: { boys: 12, girls: 14 }, socialGuidanceHeld: 8, socialGuidanceAttendance: { boys: 10, girls: 11 }, personalGuidanceHeld: 12, personalGuidanceAttendance: { boys: 8, girls: 9 }, educationalGuidanceHeld: 10, educationalGuidanceAttendance: { boys: 9, girls: 10 } }
- Response: { success: true, message: "Report created successfully", report: {...} }

PUT /api/reports/1
- Request: { careerVocationalGuidanceHeld: 5, socialGuidanceHeld: 9 }
- Response: { success: true, message: "Report updated successfully", report: {...} }

DELETE /api/reports/1
- Request: DELETE /api/reports/1
- Response: { success: true, message: "Report deleted successfully", report: {...} }

GET /api/reports/pregnancy-by-grades?month=May&year=2026
- Request: GET /api/reports/pregnancy-by-grades?month=May&year=2026
- Response: { success: true, summary: { grade10, grade11, grade12, total, reports: [...] } }

### Data Validation Rules Summary
- Required fields for POST: month, year, teacherId
- Defaults for missing optional fields:
  - pregnanciesRecorded: { grade10: 0, grade11: 0, grade12: 0 }
  - All guidance held counts default to 0
  - All attendance objects default to { boys: 0, girls: 0 }
- Type expectations:
  - month: string
  - year: integer
  - teacherId: integer
  - Numeric counts: integers >= 0