# Database Schema Design

<cite>
**Referenced Files in This Document**
- [database.json](file://database.json)
- [server.js](file://server.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)
- [main.js](file://main.js)
- [index.html](file://index.html)
- [dashboard.html](file://dashboard.html)
- [reports.html](file://reports.html)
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
This document describes the data model and persistence approach for a file-based JSON database system used by a guidance and counselling management platform. The system stores three primary entity collections: users, teachers, and monthly reports. It uses a simple Express server to expose REST endpoints for CRUD operations and aggregation queries, while the client-side JavaScript handles user sessions, forms, and data visualization. The database is persisted as a single JSON file with atomic read/write semantics during updates.

## Project Structure
The project consists of:
- A single JSON file acting as the database
- An Express server exposing REST endpoints
- Frontend pages and scripts for login, teacher management, and reporting
- Minimal client-side validation and UI logic

```mermaid
graph TB
Browser["Browser UI<br/>index.html, dashboard.html, reports.html"] --> ClientJS["Client Scripts<br/>main.js, dashboard.js, reports.js"]
ClientJS --> Server["Express Server<br/>server.js"]
Server --> FS["File System<br/>database.json"]
Server --> DB["JSON Database<br/>database.json"]
```

**Diagram sources**
- [server.js:1-300](file://server.js#L1-L300)
- [database.json:1-185](file://database.json#L1-L185)

**Section sources**
- [server.js:1-300](file://server.js#L1-L300)
- [package.json:1-22](file://package.json#L1-L22)

## Core Components
- Users collection: stores login credentials and roles for system access
- Teachers collection: stores guidance teacher profiles and contact details
- Reports collection: stores monthly activity metrics linked to teachers

Key characteristics:
- Single-file persistence with synchronous file I/O
- No explicit foreign keys; relationships are maintained via teacher identifiers
- Aggregation endpoints compute derived metrics server-side

**Section sources**
- [database.json:58-89](file://database.json#L58-L89)
- [database.json:2-57](file://database.json#L2-L57)
- [database.json:90-183](file://database.json#L90-L183)

## Architecture Overview
The system follows a thin-client architecture:
- Client-side scripts communicate with the server via HTTP requests
- The server reads/writes the JSON database file synchronously
- Validation occurs on both client and server sides

```mermaid
sequenceDiagram
participant Client as "Client App"
participant Login as "main.js"
participant API as "server.js"
participant DB as "database.json"
Client->>Login : Submit credentials
Login->>API : POST /api/login
API->>DB : readDatabase()
DB-->>API : JSON data
API->>API : Validate credentials
API-->>Login : {success, user}
Login-->>Client : Redirect to dashboard
```

**Diagram sources**
- [main.js:12-77](file://main.js#L12-L77)
- [server.js:29-49](file://server.js#L29-L49)
- [database.json:58-89](file://database.json#L58-L89)

**Section sources**
- [server.js:18-27](file://server.js#L18-L27)
- [main.js:12-77](file://main.js#L12-L77)

## Detailed Component Analysis

### Users Schema
- Fields: id, username, password, role
- Data types: numeric id, string username/password, string role
- Validation rules:
  - Login endpoint requires both username and password
  - Client-side validation enforces minimum lengths for username and password
- Indexing considerations:
  - No explicit indexes; server performs linear search by username and password
  - Role determines access level within the UI

```mermaid
erDiagram
USERS {
number id PK
string username UK
string password
string role
}
```

**Diagram sources**
- [database.json:58-89](file://database.json#L58-L89)
- [main.js:20-35](file://main.js#L20-L35)
- [server.js:30-49](file://server.js#L30-L49)

**Section sources**
- [database.json:58-89](file://database.json#L58-L89)
- [main.js:20-35](file://main.js#L20-L35)
- [server.js:30-49](file://server.js#L30-L49)

### Teachers Schema
- Fields: id, name, email, specialization, phone, school, qualification
- Data types: numeric id, strings for personal and professional details
- Validation rules:
  - Creation endpoint requires name, email, and specialization
  - Client-side form selects specialization from predefined options
- Indexing considerations:
  - No explicit indexes; server filters by id and name
  - Email is not validated for uniqueness in code

```mermaid
erDiagram
TEACHERS {
number id PK
string name
string email
string specialization
string phone
string school
string qualification
}
```

**Diagram sources**
- [database.json:2-57](file://database.json#L2-L57)
- [server.js:77-103](file://server.js#L77-L103)
- [dashboard.html:89-99](file://dashboard.html#L89-L99)

**Section sources**
- [database.json:2-57](file://database.json#L2-L57)
- [server.js:77-103](file://server.js#L77-L103)
- [dashboard.html:89-99](file://dashboard.html#L89-L99)

### Reports Schema
- Fields: id, month, year, teacherId, teacherName, pregnanciesRecorded, counsellingSessionsHeld, counsellingAttendance, careerTalksHeld, careerTalksAttendance, socialGuidanceHeld, socialGuidanceAttendance, personalGuidanceHeld, personalGuidanceAttendance, educationalGuidanceHeld, educationalGuidanceAttendance, createdDate
- Data types:
  - Numeric id, month string, year number, teacherId number, teacherName string
  - pregnanciesRecorded: object with grade10/grade11/grade12 counts
  - Attendance fields: objects with boys/girls counts
  - Dates: ISO date string
- Validation rules:
  - Creation endpoint requires month, year, and teacherId
  - Defaults are applied for missing numeric fields
- Indexing considerations:
  - No explicit indexes; server filters by month/year and teacherId

```mermaid
erDiagram
REPORTS {
number id PK
string month
number year
number teacherId
string teacherName
object pregnanciesRecorded
number counsellingSessionsHeld
object counsellingAttendance
number careerTalksHeld
object careerTalksAttendance
number socialGuidanceHeld
object socialGuidanceAttendance
number personalGuidanceHeld
object personalGuidanceAttendance
number educationalGuidanceHeld
object educationalGuidanceAttendance
string createdDate
}
```

**Diagram sources**
- [database.json:90-183](file://database.json#L90-L183)
- [server.js:175-211](file://server.js#L175-L211)

**Section sources**
- [database.json:90-183](file://database.json#L90-L183)
- [server.js:175-211](file://server.js#L175-L211)

### Data Relationships and Foreign Keys
- Reports.teacherId references Teachers.id
- Reports.teacherName mirrors the teacher’s name at report creation time
- Users are not directly referenced by Reports; access control is handled via client-side role checks

```mermaid
erDiagram
TEACHERS ||--o{ REPORTS : "has many"
USERS ||--o{ DASHBOARD_ACCESS : "role-based"
```

**Diagram sources**
- [database.json:2-57](file://database.json#L2-L57)
- [database.json:90-183](file://database.json#L90-L183)
- [server.js:164-173](file://server.js#L164-L173)

**Section sources**
- [server.js:164-173](file://server.js#L164-L173)
- [reports.js:284-291](file://reports.js#L284-L291)

### Data Access Patterns
- Login: POST /api/login validates credentials against users
- Teachers: GET /api/teachers, GET /api/teachers/:id, POST /api/teachers, PUT /api/teachers/:id, DELETE /api/teachers/:id
- Reports: GET /api/reports, GET /api/reports/:month/:year, GET /api/reports/teacher/:teacherId, POST /api/reports, PUT /api/reports/:id, DELETE /api/reports/:id
- Aggregations: GET /api/reports/pregnancy-by-grades?month=&year=

```mermaid
sequenceDiagram
participant Client as "Client App"
participant Reports as "reports.js"
participant API as "server.js"
participant DB as "database.json"
Client->>Reports : Filter reports (month/year/teacher)
Reports->>API : GET /api/reports/ : month/ : year
API->>DB : readDatabase()
DB-->>API : JSON data
API-->>Reports : reports[]
Reports-->>Client : Render table
```

**Diagram sources**
- [reports.js:147-165](file://reports.js#L147-L165)
- [server.js:151-161](file://server.js#L151-L161)

**Section sources**
- [server.js:51-173](file://server.js#L51-L173)
- [reports.js:147-165](file://reports.js#L147-L165)

### Data Validation Rules and Business Logic Constraints
- Login:
  - Required fields: username, password
  - Client-side: minimum length checks
- Teachers:
  - Required fields: name, email, specialization
  - Defaults: empty strings for optional fields
- Reports:
  - Required fields: month, year, teacherId
  - Defaults: zero counts and empty attendance objects for missing fields
- Aggregation:
  - Pregnancy by grades computes totals across filtered reports

```mermaid
flowchart TD
Start(["Validation Entry"]) --> CheckLogin["Check username and password present"]
CheckLogin --> LoginValid{"Login valid?"}
LoginValid --> |No| ReturnError["Return error"]
LoginValid --> |Yes| CheckTeacher["Check teacher required fields"]
CheckTeacher --> TeacherValid{"Teacher valid?"}
TeacherValid --> |No| ReturnError
TeacherValid --> |Yes| CheckReport["Check report required fields"]
CheckReport --> ReportValid{"Report valid?"}
ReportValid --> |No| ReturnError
ReportValid --> ComputeAgg["Compute pregnancy aggregates"]
ComputeAgg --> ReturnSuccess["Return success"]
```

**Diagram sources**
- [main.js:20-35](file://main.js#L20-L35)
- [server.js:82-84](file://server.js#L82-L84)
- [server.js:180-182](file://server.js#L180-L182)
- [server.js:250-293](file://server.js#L250-L293)

**Section sources**
- [main.js:20-35](file://main.js#L20-L35)
- [server.js:82-84](file://server.js#L82-L84)
- [server.js:180-182](file://server.js#L180-L182)
- [server.js:250-293](file://server.js#L250-L293)

### Data Integrity Measures
- Atomicity: writeDatabase replaces the entire file atomically after constructing the updated object
- Consistency: server-side filtering and defaults ensure consistent shapes across collections
- Referential integrity: Reports.teacherId references Teachers.id; server does not enforce referential integrity automatically

```mermaid
flowchart TD
Read["readDatabase()"] --> Parse["Parse JSON"]
Parse --> Mutate["Mutate in-memory object"]
Mutate --> Write["writeDatabase()"]
Write --> Replace["Replace file atomically"]
```

**Diagram sources**
- [server.js:18-27](file://server.js#L18-L27)

**Section sources**
- [server.js:18-27](file://server.js#L18-L27)

## Dependency Analysis
- server.js depends on Node.js fs module for file I/O
- Client scripts depend on browser APIs (fetch, sessionStorage)
- No external database dependencies; all data is stored in a single JSON file

```mermaid
graph LR
server_js["server.js"] --> fs["fs module"]
server_js --> express["express"]
dashboard_js["dashboard.js"] --> server_js
reports_js["reports.js"] --> server_js
main_js["main.js"] --> server_js
```

**Diagram sources**
- [server.js:1-6](file://server.js#L1-L6)
- [package.json:13-16](file://package.json#L13-L16)

**Section sources**
- [server.js:1-6](file://server.js#L1-L6)
- [package.json:13-16](file://package.json#L13-L16)

## Performance Considerations
- File I/O overhead: Synchronous file operations can block the event loop; consider asynchronous alternatives for production
- Memory footprint: Entire database is loaded into memory for each request; consider pagination or caching for large datasets
- Filtering cost: Linear scans across arrays for filtering; consider indexing or a lightweight embedded database for scalability
- Network latency: Client-server round trips for every operation; batch operations could reduce overhead

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Login failures: Verify username and password match entries in users collection
- Teacher not found: Confirm teacher id exists in teachers collection
- Report not found: Confirm report id exists in reports collection
- File write errors: Ensure server process has write permissions to the database file
- CORS errors: Enable CORS middleware (already configured)

**Section sources**
- [server.js:30-49](file://server.js#L30-L49)
- [server.js:62-75](file://server.js#L62-L75)
- [server.js:232-247](file://server.js#L232-L247)

## Conclusion
This file-based JSON database system provides a straightforward, low-overhead solution for managing guidance teacher profiles and monthly reports. While simple and easy to deploy, it lacks advanced features such as transactions, indexes, and referential integrity enforcement. For production environments, consider migrating to a proper database engine, adding asynchronous I/O, and implementing robust validation and indexing strategies.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Sample Data Structures
- Users: [database.json:58-89](file://database.json#L58-L89)
- Teachers: [database.json:2-57](file://database.json#L2-L57)
- Reports: [database.json:90-183](file://database.json#L90-L183)

### Backup Strategies
- Copy database.json periodically to a separate location
- Version control the database file for audit trails
- Implement automated backups using OS scheduling tools

[No sources needed since this section provides general guidance]

### Data Migration Approaches
- Export current JSON to CSV/JSON for analysis
- Apply transformations in a script and re-import
- Validate migrated data using server endpoints

[No sources needed since this section provides general guidance]

### Schema Evolution Planning
- Maintain backward compatibility when adding new fields
- Introduce optional fields with sensible defaults
- Add server-side migrations to normalize existing records

[No sources needed since this section provides general guidance]