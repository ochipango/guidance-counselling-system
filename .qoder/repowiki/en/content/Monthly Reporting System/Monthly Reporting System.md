# Monthly Reporting System

<cite>
**Referenced Files in This Document**
- [server.js](file://server.js)
- [database.json](file://database.json)
- [main.js](file://main.js)
- [index.html](file://index.html)
- [dashboard.js](file://dashboard.js)
- [dashboard.html](file://dashboard.html)
- [reports.js](file://reports.js)
- [reports.html](file://reports.html)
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

## Introduction
This document describes the Monthly Reporting System for guidance teachers in the Western Province. It covers the report creation workflow, data validation, submission processing, editing and deletion procedures with confirmation mechanisms, the report data model, analytics dashboard with real-time chart rendering and multi-dimensional filtering, viewing interfaces with pagination, sorting, and export functionality, data visualization components, API documentation, validation rules, duplicate prevention, data consistency measures, and troubleshooting guidance.

## Project Structure
The system consists of:
- A Node.js/Express backend serving static assets and REST APIs
- A JSON-based in-memory database
- Three frontend pages:
  - Login page (index.html + main.js)
  - Dashboard for managing guidance teachers (dashboard.html + dashboard.js)
  - Monthly reports interface with analytics (reports.html + reports.js)

```mermaid
graph TB
subgraph "Browser"
IDX["index.html<br/>main.js"]
DASH["dashboard.html<br/>dashboard.js"]
REP["reports.html<br/>reports.js"]
end
subgraph "Server"
SRV["server.js"]
DB["database.json"]
end
IDX --> SRV
DASH --> SRV
REP --> SRV
SRV --> DB
```

**Diagram sources**
- [server.js:1-300](file://server.js#L1-L300)
- [database.json:1-185](file://database.json#L1-L185)
- [index.html:1-38](file://index.html#L1-L38)
- [dashboard.html:1-158](file://dashboard.html#L1-L158)
- [reports.html:1-387](file://reports.html#L1-L387)

**Section sources**
- [server.js:1-300](file://server.js#L1-L300)
- [database.json:1-185](file://database.json#L1-L185)
- [index.html:1-38](file://index.html#L1-L38)
- [dashboard.html:1-158](file://dashboard.html#L1-L158)
- [reports.html:1-387](file://reports.html#L1-L387)

## Core Components
- Backend API server with Express and CORS support
- Static file serving for HTML/CSS/JS
- JSON file-backed persistence
- Frontend modules for login, teacher management, and monthly reporting

Key responsibilities:
- Authentication and session management
- CRUD operations for teachers and reports
- Aggregation endpoints for analytics
- Real-time UI updates via AJAX

**Section sources**
- [server.js:1-300](file://server.js#L1-L300)
- [main.js:1-134](file://main.js#L1-L134)
- [dashboard.js:1-251](file://dashboard.js#L1-L251)
- [reports.js:1-479](file://reports.js#L1-L479)

## Architecture Overview
The system follows a client-server architecture:
- Clients (browser pages) communicate with the server via REST endpoints
- The server reads/writes a JSON file as the datastore
- The UI is organized into separate modules for login, teacher management, and reporting

```mermaid
sequenceDiagram
participant U as "User"
participant IDX as "index.html/main.js"
participant SRV as "server.js"
participant DB as "database.json"
U->>IDX : Enter credentials
IDX->>SRV : POST /api/login
SRV->>DB : Read users
DB-->>SRV : Users[]
SRV-->>IDX : {success,user}
IDX-->>U : Redirect to dashboard
```

**Diagram sources**
- [main.js:12-77](file://main.js#L12-L77)
- [server.js:29-49](file://server.js#L29-L49)
- [database.json:58-89](file://database.json#L58-L89)

**Section sources**
- [server.js:1-300](file://server.js#L1-L300)
- [main.js:1-134](file://main.js#L1-L134)
- [database.json:1-185](file://database.json#L1-L185)

## Detailed Component Analysis

### Report Creation Workflow
- Form design: The report form includes month/year selection, teacher dropdown, and fields for pregnancies recorded by grade and various guidance sessions with attendance breakdowns.
- Data validation: Client-side numeric inputs and required field checks; server-side validation ensures required fields are present.
- Submission processing: On submit, the client posts to the reports endpoint with structured data including nested objects for pregnancies and attendance.

```mermaid
sequenceDiagram
participant U as "User"
participant REP as "reports.html/reports.js"
participant SRV as "server.js"
participant DB as "database.json"
U->>REP : Fill report form
REP->>SRV : POST /api/reports
SRV->>DB : Write report
DB-->>SRV : Updated dataset
SRV-->>REP : {success,report}
REP-->>U : Show success and refresh list
```

**Diagram sources**
- [reports.html:233-368](file://reports.html#L233-L368)
- [reports.js:280-334](file://reports.js#L280-L334)
- [server.js:175-211](file://server.js#L175-L211)
- [database.json:90-183](file://database.json#L90-L183)

**Section sources**
- [reports.html:233-368](file://reports.html#L233-L368)
- [reports.js:280-334](file://reports.js#L280-L334)
- [server.js:175-211](file://server.js#L175-L211)

### Report Editing and Deletion
- Editing: The view modal displays report details; clicking Edit populates the form with current values and submits a PUT request to update.
- Deletion: Confirmation dialogs prompt before DELETE requests are sent; successful deletion refreshes the list.

```mermaid
sequenceDiagram
participant U as "User"
participant REP as "reports.js"
participant SRV as "server.js"
U->>REP : Click Edit
REP->>SRV : PUT /api/reports/ : id
SRV-->>REP : {success,report}
U->>REP : Click Delete
REP->>SRV : DELETE /api/reports/ : id
SRV-->>REP : {success,report}
```

**Diagram sources**
- [reports.js:254-278](file://reports.js#L254-L278)
- [reports.js:336-356](file://reports.js#L336-L356)
- [server.js:213-247](file://server.js#L213-L247)

**Section sources**
- [reports.js:254-278](file://reports.js#L254-L278)
- [reports.js:336-356](file://reports.js#L336-L356)
- [server.js:213-247](file://server.js#L213-L247)

### Report Data Model
The report entity includes:
- Period: month and year
- Teacher association: teacherId and teacherName
- Pregnancies recorded: nested object with grade10, grade11, grade12 counts
- Guidance metrics: sessions held and attendance by gender for each category
- Created date: ISO date string

```mermaid
erDiagram
REPORT {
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
```

**Diagram sources**
- [server.js:184-203](file://server.js#L184-L203)
- [database.json:90-183](file://database.json#L90-L183)

**Section sources**
- [server.js:184-203](file://server.js#L184-L203)
- [database.json:90-183](file://database.json#L90-L183)

### Analytics Dashboard Implementation
- Real-time chart rendering: The pregnancy-by-grades module renders a bar chart based on aggregated counts.
- Multi-dimensional filtering: Filters by month and year are applied to the aggregation endpoint.
- Summary cards: Totals for each grade and grand total are displayed.

```mermaid
flowchart TD
Start(["Load Pregnancy by Grades"]) --> Fetch["Fetch /api/reports/pregnancy-by-grades?<br/>month&year"]
Fetch --> Parse["Parse response summary"]
Parse --> UpdateCards["Update summary cards"]
Parse --> RenderChart["Render bar chart"]
RenderChart --> End(["Done"])
```

**Diagram sources**
- [reports.js:402-479](file://reports.js#L402-L479)
- [server.js:249-293](file://server.js#L249-L293)

**Section sources**
- [reports.js:402-479](file://reports.js#L402-L479)
- [server.js:249-293](file://server.js#L249-L293)

### Report Viewing Interfaces
- Pagination and sorting: The UI uses a simple table with horizontal scrolling; no server-side pagination is implemented.
- Export functionality: Not implemented in the current code.
- Filtering: Multi-select filters for month, year, and teacher are available.

```mermaid
sequenceDiagram
participant U as "User"
participant REP as "reports.js"
participant SRV as "server.js"
U->>REP : Select filters
REP->>SRV : GET /api/reports
SRV-->>REP : {success,reports}
REP-->>U : Render filtered table
```

**Diagram sources**
- [reports.js:146-165](file://reports.js#L146-L165)
- [server.js:141-173](file://server.js#L141-L173)

**Section sources**
- [reports.js:146-165](file://reports.js#L146-L165)
- [server.js:141-173](file://server.js#L141-L173)

### Data Visualization Components
- Pregnancy tracking: Bar chart with gradient bars for grade 10, 11, and 12.
- Session attendance breakdown: Gender split shown alongside session counts.
- Gender analysis: Separate counts for boys and girls across guidance categories.

```mermaid
graph LR
A["Pregnancy Counts"] --> B["Bar Chart"]
C["Session Counts"] --> D["Gender Breakdown"]
E["Guidance Metrics"] --> F["Totals Cards"]
```

**Diagram sources**
- [reports.css:587-655](file://reports.css#L587-L655)
- [reports.js:455-479](file://reports.js#L455-L479)

**Section sources**
- [reports.css:587-655](file://reports.css#L587-L655)
- [reports.js:455-479](file://reports.js#L455-L479)

### API Documentation
- Authentication
  - POST /api/login: Validates credentials and returns user info
- Teachers
  - GET /api/teachers: List all teachers
  - GET /api/teachers/:id: Retrieve a teacher
  - POST /api/teachers: Create a teacher
  - PUT /api/teachers/:id: Update a teacher
  - DELETE /api/teachers/:id: Delete a teacher
- Reports
  - GET /api/reports: List all reports
  - GET /api/reports/:month/:year: Filter by month and year
  - GET /api/reports/teacher/:teacherId: Filter by teacher
  - POST /api/reports: Create a report
  - PUT /api/reports/:id: Update a report
  - DELETE /api/reports/:id: Delete a report
- Analytics
  - GET /api/reports/pregnancy-by-grades?month=&year=: Aggregate pregnancies by grade with optional filters

Validation rules and constraints:
- Required fields: month, year, teacherId for reports; name, email, specialization for teachers
- Numeric inputs: Non-negative integers for counts
- Attendance fields: Separate counts for boys and girls per session type

Duplicate prevention and consistency:
- No explicit duplicate prevention for reports; uniqueness is not enforced at the API level
- Data consistency relies on client-side numeric validation and server-side presence checks

**Section sources**
- [server.js:29-49](file://server.js#L29-L49)
- [server.js:51-139](file://server.js#L51-L139)
- [server.js:141-247](file://server.js#L141-L247)
- [server.js:249-293](file://server.js#L249-L293)

## Dependency Analysis
- Frontend-to-backend dependencies:
  - main.js depends on server.js for login
  - dashboard.js depends on server.js for teacher CRUD
  - reports.js depends on server.js for report CRUD and analytics
- Backend dependencies:
  - server.js depends on database.json for persistence
  - server.js uses Express, CORS, and body-parser middleware

```mermaid
graph TB
MAIN["main.js"] --> SRV["server.js"]
DASH["dashboard.js"] --> SRV
REP["reports.js"] --> SRV
SRV --> DB["database.json"]
```

**Diagram sources**
- [main.js:1-134](file://main.js#L1-L134)
- [dashboard.js:1-251](file://dashboard.js#L1-L251)
- [reports.js:1-479](file://reports.js#L1-L479)
- [server.js:1-300](file://server.js#L1-L300)
- [database.json:1-185](file://database.json#L1-L185)

**Section sources**
- [main.js:1-134](file://main.js#L1-L134)
- [dashboard.js:1-251](file://dashboard.js#L1-L251)
- [reports.js:1-479](file://reports.js#L1-L479)
- [server.js:1-300](file://server.js#L1-L300)
- [database.json:1-185](file://database.json#L1-L185)

## Performance Considerations
- Current implementation uses a single JSON file for storage; performance degrades with large datasets.
- Suggested improvements:
  - Introduce server-side pagination and sorting for reports
  - Add caching for frequently accessed teacher lists
  - Optimize chart rendering by debouncing filter changes
  - Consider migrating to a lightweight database for production

## Troubleshooting Guide
Common issues and resolutions:
- Server not running: Ensure the server is started and listening on port 3000
- Login failures: Verify username/password against database entries
- Report creation errors: Confirm required fields are filled and numeric inputs are valid
- Analytics not updating: Check that month/year filters are set correctly and the aggregation endpoint is reachable
- UI not refreshing: Clear browser cache or reload the page

**Section sources**
- [main.js:38-77](file://main.js#L38-L77)
- [server.js:29-49](file://server.js#L29-L49)
- [reports.js:280-334](file://reports.js#L280-L334)
- [reports.js:402-423](file://reports.js#L402-L423)

## Conclusion
The Monthly Reporting System provides a functional foundation for managing guidance teacher reports, including teacher administration, report creation/editing/deletion, and analytics visualization. While the current implementation is suitable for small-scale usage, enhancements such as server-side pagination, duplicate prevention, and a persistent database would improve scalability and reliability for broader deployment.