# Troubleshooting and FAQ

<cite>
**Referenced Files in This Document**
- [server.js](file://server.js)
- [package.json](file://package.json)
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)
- [index.html](file://index.html)
- [dashboard.html](file://dashboard.html)
- [reports.html](file://reports.html)
- [database.json](file://database.json)
- [main.css](file://main.css)
- [dashboard.css](file://dashboard.css)
- [reports.css](file://reports.css)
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
This document provides comprehensive troubleshooting guidance for the Guidance and Counselling Database application. It covers server startup issues, authentication failures, database-related problems, frontend JavaScript errors, API communication failures, browser compatibility, debugging techniques, performance optimization, backup and recovery procedures, security considerations, and escalation procedures.

## Project Structure
The application consists of a Node.js/Express backend serving static HTML/CSS/JS frontend pages. The backend exposes REST endpoints for managing teachers and monthly reports, while the frontend communicates with the backend via fetch requests. Data persistence is handled by a local JSON file.

```mermaid
graph TB
Browser["Browser"]
IndexHTML["index.html<br/>Login Page"]
DashboardHTML["dashboard.html<br/>Teachers Management"]
ReportsHTML["reports.html<br/>Monthly Reports"]
MainJS["main.js<br/>Login Logic"]
DashboardJS["dashboard.js<br/>Teachers CRUD"]
ReportsJS["reports.js<br/>Reports CRUD + Charts"]
ServerJS["server.js<br/>REST API + JSON DB"]
DatabaseJSON["database.json<br/>Local Data Store"]
Browser --> IndexHTML
Browser --> DashboardHTML
Browser --> ReportsHTML
IndexHTML --> MainJS
DashboardHTML --> DashboardJS
ReportsHTML --> ReportsJS
MainJS --> ServerJS
DashboardJS --> ServerJS
ReportsJS --> ServerJS
ServerJS --> DatabaseJSON
```

**Diagram sources**
- [server.js:1-300](file://server.js#L1-L300)
- [main.js:1-134](file://main.js#L1-L134)
- [dashboard.js:1-251](file://dashboard.js#L1-L251)
- [reports.js:1-479](file://reports.js#L1-L479)
- [index.html:1-38](file://index.html#L1-L38)
- [dashboard.html:1-158](file://dashboard.html#L1-L158)
- [reports.html:1-387](file://reports.html#L1-L387)
- [database.json:1-185](file://database.json#L1-L185)

**Section sources**
- [server.js:1-300](file://server.js#L1-L300)
- [package.json:1-22](file://package.json#L1-L22)
- [index.html:1-38](file://index.html#L1-L38)
- [dashboard.html:1-158](file://dashboard.html#L1-L158)
- [reports.html:1-387](file://reports.html#L1-L387)

## Core Components
- Backend server: Express-based REST API with endpoints for login, teachers, and reports.
- Frontend pages: Login page, dashboard for teachers, and reports page.
- Static assets: CSS files for styling and JS files for client-side logic.
- Data store: Single JSON file containing teachers, users, and reports collections.

Key implementation patterns:
- JSON file-based persistence with synchronous read/write helpers.
- CORS enabled for cross-origin requests.
- Body parsing middleware for JSON payloads.
- Session storage for frontend user sessions.

**Section sources**
- [server.js:1-300](file://server.js#L1-L300)
- [main.js:1-134](file://main.js#L1-L134)
- [dashboard.js:1-251](file://dashboard.js#L1-L251)
- [reports.js:1-479](file://reports.js#L1-L479)
- [database.json:1-185](file://database.json#L1-L185)

## Architecture Overview
The system follows a thin-client architecture:
- Clients (browser) send HTTP requests to the backend.
- Backend validates credentials and performs CRUD operations against the JSON file.
- Responses are returned as JSON with success flags and messages.

```mermaid
sequenceDiagram
participant Client as "Browser"
participant Login as "main.js"
participant API as "server.js"
participant DB as "database.json"
Client->>Login : Submit credentials
Login->>API : POST /api/login {username,password}
API->>DB : Read JSON
API-->>Login : {success,message,user}
Login-->>Client : Redirect to dashboard or show error
```

**Diagram sources**
- [main.js:12-77](file://main.js#L12-L77)
- [server.js:29-49](file://server.js#L29-L49)
- [database.json:58-89](file://database.json#L58-L89)

## Detailed Component Analysis

### Backend API Endpoints
Endpoints are defined for:
- Authentication: POST /api/login
- Teachers: GET/POST/PUT/DELETE /api/teachers[/id]
- Reports: GET/POST/PUT/DELETE /api/reports[/id], plus aggregation endpoint
- Aggregation: GET /api/reports/pregnancy-by-grades?month&year

Error handling patterns:
- Try/catch blocks around database reads/writes.
- Explicit status codes for validation and resource-not-found scenarios.
- JSON responses with success flags and messages.

**Section sources**
- [server.js:29-293](file://server.js#L29-L293)

### Frontend Modules
- Login module: Validates inputs, sends credentials, stores session, redirects.
- Dashboard module: Loads teachers, displays stats, handles add/edit/delete, search.
- Reports module: Loads reports, filters, charts, detailed views, CRUD operations.

Common frontend patterns:
- Async fetch calls with try/catch.
- DOM manipulation for UI updates.
- Modal management for forms and details.

**Section sources**
- [main.js:12-77](file://main.js#L12-L77)
- [dashboard.js:25-229](file://dashboard.js#L25-L229)
- [reports.js:62-396](file://reports.js#L62-L396)

### Data Model
The JSON database contains three top-level arrays:
- teachers: teacher records with identifiers and attributes.
- users: credential entries with roles.
- reports: monthly report records with aggregated metrics.

```mermaid
erDiagram
TEACHERS {
int id PK
string name
string email
string specialization
string phone
string school
string qualification
}
USERS {
int id PK
string username
string password
string role
}
REPORTS {
int id PK
string month
int year
int teacherId
string teacherName
json pregnanciesRecorded
int counsellingSessionsHeld
json counsellingAttendance
int careerTalksHeld
json careerTalksAttendance
int socialGuidanceHeld
json socialGuidanceAttendance
int personalGuidanceHeld
json personalGuidanceAttendance
int educationalGuidanceHeld
json educationalGuidanceAttendance
string createdDate
}
USERS ||--o{ TEACHERS : "not directly linked"
TEACHERS ||--o{ REPORTS : "teacherId"
```

**Diagram sources**
- [database.json:1-185](file://database.json#L1-L185)

## Dependency Analysis
Runtime dependencies:
- express: Web framework
- cors: Cross-origin allowance
- body-parser: JSON body parsing

Development dependency:
- nodemon: Automatic restart during development

Startup scripts:
- start: node server.js
- dev: nodemon server.js

```mermaid
graph LR
Package["package.json"]
Express["express"]
Cors["cors"]
BodyParser["body-parser"]
Nodemon["nodemon(dev)"]
Package --> Express
Package --> Cors
Package --> BodyParser
Package --> Nodemon
```

**Diagram sources**
- [package.json:1-22](file://package.json#L1-L22)

**Section sources**
- [package.json:1-22](file://package.json#L1-L22)

## Performance Considerations
- JSON file I/O: Synchronous file operations can block the event loop under load. Consider asynchronous file operations and caching strategies for frequently accessed data.
- Memory usage: Large datasets loaded into arrays can increase memory footprint. Paginate or filter data on the client side.
- Network efficiency: Minimize redundant fetches by reusing cached data and debouncing search/filter operations.
- Rendering: Complex DOM updates can cause layout thrashing. Batch DOM updates and avoid frequent reflows.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide

### Server Startup Problems

- Port conflicts
  - Symptom: Server fails to start on the configured port.
  - Cause: Another process is using the port.
  - Resolution: Change the port in the server configuration or terminate the conflicting process.
  - Reference: The server listens on a fixed port in the backend code.
  - Section sources
    - [server.js:8-8](file://server.js#L8-L8)

- Dependency installation errors
  - Symptom: npm install fails or runtime errors indicate missing modules.
  - Causes: Outdated npm, corrupted cache, incompatible Node.js version.
  - Resolution: Clear npm cache, reinstall dependencies, ensure Node.js meets minimum version requirements.
  - Section sources
    - [package.json:13-20](file://package.json#L13-L20)

- Node.js version compatibility
  - Symptom: Runtime errors or deprecation warnings.
  - Resolution: Use a Node.js version compatible with the project dependencies.
  - Section sources
    - [package.json:13-20](file://package.json#L13-L20)

- CORS errors in browser console
  - Symptom: Preflight or blocked request errors.
  - Cause: Misconfigured origin or headers.
  - Resolution: Verify CORS configuration and ensure requests originate from allowed domains.
  - Section sources
    - [server.js:11-11](file://server.js#L11-L11)

- JSON database file not found or unreadable
  - Symptom: Server crashes or empty dataset.
  - Causes: Missing file, incorrect path, permission issues.
  - Resolution: Ensure the JSON file exists at the expected path and has read/write permissions.
  - Section sources
    - [server.js:15-27](file://server.js#L15-L27)
    - [database.json:1-1](file://database.json#L1-L1)

### Authentication Failures

- Login errors
  - Symptom: Immediate failure with invalid credentials message.
  - Causes: Incorrect username/password, missing fields, server down.
  - Resolution: Verify credentials match entries in the users collection, ensure server is running, check network connectivity.
  - Section sources
    - [server.js:29-49](file://server.js#L29-L49)
    - [main.js:38-77](file://main.js#L38-L77)
    - [database.json:58-89](file://database.json#L58-L89)

- Session timeout or redirect loops
  - Symptom: Users redirected to login page unexpectedly.
  - Causes: Session storage cleared, CORS issues preventing session retrieval.
  - Resolution: Check browser storage availability, ensure cookies/localStorage are accessible, verify CORS policy.
  - Section sources
    - [dashboard.js:13-23](file://dashboard.js#L13-L23)
    - [main.js:100-108](file://main.js#L100-L108)

- Role-based access problems
  - Symptom: Certain pages or actions inaccessible.
  - Resolution: The current frontend does not enforce role checks; ensure backend endpoints are accessible as designed.
  - Section sources
    - [server.js:29-49](file://server.js#L29-L49)
    - [database.json:58-89](file://database.json#L58-L89)

### Database-Related Issues

- File permission problems
  - Symptom: Write failures or inability to persist changes.
  - Causes: Insufficient file permissions.
  - Resolution: Grant write access to the JSON file and ensure the process has required privileges.
  - Section sources
    - [server.js:24-27](file://server.js#L24-L27)

- JSON parsing errors
  - Symptom: Application crashes with parse errors.
  - Causes: Corrupted JSON syntax or malformed data.
  - Resolution: Validate JSON syntax, repair or restore from backup.
  - Section sources
    - [server.js:18-22](file://server.js#L18-L22)
    - [database.json:1-185](file://database.json#L1-L185)

- Data corruption scenarios
  - Symptom: Unexpected behavior or partial data loads.
  - Causes: Concurrent writes, abrupt shutdowns, or manual edits.
  - Resolution: Restore from backup, validate integrity, implement atomic write patterns.
  - Section sources
    - [server.js:18-27](file://server.js#L18-L27)
    - [database.json:1-185](file://database.json#L1-L185)

- Missing required fields in requests
  - Symptom: Validation errors for teachers or reports.
  - Causes: Client-side validation bypass or malformed payloads.
  - Resolution: Ensure required fields are present and correctly formatted.
  - Section sources
    - [server.js:78-84](file://server.js#L78-L84)
    - [server.js:176-182](file://server.js#L176-L182)

### Frontend Issues

- JavaScript errors
  - Symptom: Console errors preventing UI from rendering.
  - Causes: Missing script tags, syntax errors, fetch failures.
  - Resolution: Check browser console, verify script paths, ensure server is reachable.
  - Section sources
    - [index.html:31-31](file://index.html#L31-L31)
    - [dashboard.html:155-155](file://dashboard.html#L155-L155)
    - [reports.html:384-384](file://reports.html#L384-L384)

- API communication failures
  - Symptom: Alerts indicating server unreachable or unexpected responses.
  - Causes: Network issues, wrong base URL, server down.
  - Resolution: Confirm API base URL, verify server status, check firewall/proxy.
  - Section sources
    - [main.js:42-77](file://main.js#L42-L77)
    - [dashboard.js:27-40](file://dashboard.js#L27-L40)
    - [reports.js:63-76](file://reports.js#L63-L76)

- Browser compatibility problems
  - Symptom: Styling or behavior differences across browsers.
  - Causes: Unsupported APIs or CSS features.
  - Resolution: Test on supported browsers, polyfill where necessary, adjust CSS.
  - Section sources
    - [main.css:1-83](file://main.css#L1-L83)
    - [dashboard.css:1-398](file://dashboard.css#L1-L398)
    - [reports.css:1-700](file://reports.css#L1-L700)

### Error Message Reference

- Backend error responses
  - Validation failures: Missing required fields return explicit messages.
  - Resource not found: 404 responses for teachers/reports not found.
  - General errors: 500 responses with generic messages for unexpected failures.
  - Section sources
    - [server.js:78-84](file://server.js#L78-L84)
    - [server.js:100-102](file://server.js#L100-L102)
    - [server.js:111-113](file://server.js#L111-L113)
    - [server.js:118-120](file://server.js#L118-L120)
    - [server.js:129-131](file://server.js#L129-L131)
    - [server.js:137-139](file://server.js#L137-L139)
    - [server.js:176-182](file://server.js#L176-L182)
    - [server.js:208-210](file://server.js#L208-L210)
    - [server.js:220-222](file://server.js#L220-L222)
    - [server.js:238-240](file://server.js#L238-L240)
    - [server.js:245-247](file://server.js#L245-L247)
    - [server.js:250-293](file://server.js#L250-L293)

- Frontend alerts and logs
  - Login failures: Messages indicate invalid credentials or server errors.
  - Fetch errors: Alerts notify about server unreachability or loading failures.
  - Section sources
    - [main.js:66-77](file://main.js#L66-L77)
    - [dashboard.js:36-40](file://dashboard.js#L36-L40)
    - [reports.js:73-76](file://reports.js#L73-L76)

### Debugging Techniques

- Backend API debugging
  - Enable verbose logging in the server console.
  - Use curl or Postman to test endpoints independently.
  - Validate JSON payloads and response schemas.
  - Section sources
    - [server.js:29-49](file://server.js#L29-L49)
    - [server.js:51-139](file://server.js#L51-L139)
    - [server.js:141-247](file://server.js#L141-L247)

- Frontend JavaScript debugging
  - Inspect browser console for errors.
  - Use DevTools Network tab to monitor API calls and responses.
  - Verify DOM updates and event handlers.
  - Section sources
    - [main.js:38-77](file://main.js#L38-L77)
    - [dashboard.js:146-189](file://dashboard.js#L146-L189)
    - [reports.js:280-334](file://reports.js#L280-L334)

### Performance Optimization Strategies

- Reduce synchronous I/O
  - Replace synchronous file operations with asynchronous ones to prevent blocking.
  - Section sources
    - [server.js:18-27](file://server.js#L18-L27)

- Implement caching
  - Cache frequently accessed data in memory to reduce file reads.
  - Section sources
    - [server.js:18-27](file://server.js#L18-L27)

- Optimize frontend rendering
  - Debounce search/filter operations.
  - Batch DOM updates to minimize reflows.
  - Section sources
    - [dashboard.js:83-94](file://dashboard.js#L83-L94)
    - [reports.js:147-165](file://reports.js#L147-L165)

### Memory Leak Prevention

- Avoid global accumulators
  - Prevent indefinite growth of arrays holding historical data.
  - Section sources
    - [dashboard.js:3-4](file://dashboard.js#L3-L4)
    - [reports.js:3-6](file://reports.js#L3-L6)

- Clean up event listeners
  - Remove listeners when components are destroyed.
  - Section sources
    - [dashboard.js:240-250](file://dashboard.js#L240-L250)
    - [reports.js:385-396](file://reports.js#L385-L396)

### Backup and Recovery Procedures

- Backup steps
  - Copy the JSON database file to a safe location.
  - Maintain versioned backups for rollback.
  - Section sources
    - [database.json:1-185](file://database.json#L1-L185)

- Recovery steps
  - Stop the server.
  - Replace the corrupted database file with a known good backup.
  - Restart the server and verify data integrity.
  - Section sources
    - [server.js:18-27](file://server.js#L18-L27)

### Security Concerns and Mitigation

- Authentication
  - Current implementation uses plaintext credentials. Consider hashing passwords and implementing secure sessions.
  - Section sources
    - [server.js:30-49](file://server.js#L30-L49)
    - [database.json:58-89](file://database.json#L58-L89)

- Input validation
  - Enforce stricter validation and sanitization on the backend.
  - Section sources
    - [server.js:78-84](file://server.js#L78-L84)
    - [server.js:176-182](file://server.js#L176-L182)

- CORS and headers
  - Configure CORS appropriately for production environments.
  - Section sources
    - [server.js:11-11](file://server.js#L11-L11)

- Transport security
  - Use HTTPS in production to protect credentials and data in transit.
  - Section sources
    - [server.js:29-49](file://server.js#L29-L49)

### Escalation Procedures and Support Contact

- Internal escalation
  - Document the issue with reproduction steps, error messages, and environment details.
  - Assign severity levels and track resolution progress.
  - Section sources
    - [server.js:1-300](file://server.js#L1-L300)
    - [package.json:1-22](file://package.json#L1-L22)

- External support
  - Provide logs, screenshots, and steps to reproduce for external assistance.
  - Section sources
    - [main.js:38-77](file://main.js#L38-L77)
    - [dashboard.js:27-40](file://dashboard.js#L27-L40)
    - [reports.js:63-76](file://reports.js#L63-L76)

## Conclusion
This guide consolidates common issues and their resolutions across server startup, authentication, database operations, frontend behavior, and operational concerns. By following the outlined procedures and adopting the recommended practices, teams can effectively troubleshoot and maintain the Guidance and Counselling Database application.

## Appendices

### Quick Fix Checklist
- Ensure the server is running and listening on the expected port.
- Verify dependencies are installed and up-to-date.
- Confirm the JSON database file exists and is readable/writable.
- Check browser console for JavaScript errors and network failures.
- Validate CORS configuration and origin policies.
- Review authentication credentials and session storage.

[No sources needed since this section provides general guidance]