# Report Management

<cite>
**Referenced Files in This Document**
- [reports.html](file://reports.html)
- [reports.js](file://reports.js)
- [reports.css](file://reports.css)
- [server.js](file://server.js)
- [database.json](file://database.json)
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [index.html](file://index.html)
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
This document explains the complete report management functionality for monthly guidance reports. It covers the workflow for creating, editing, and deleting reports, including form validation, data submission, and confirmation mechanisms. It also documents the report data model, modal-based interface design, report table display with filtering, and the report viewing modal. Finally, it addresses report uniqueness constraints, duplicate prevention, data consistency measures, and troubleshooting guidance.

## Project Structure
The report management feature spans three main areas:
- Frontend pages and scripts: HTML, JavaScript, and CSS for report management
- Backend API server: Express-based server exposing endpoints for reports and teachers
- Local database: JSON file storing teachers, users, and reports

```mermaid
graph TB
subgraph "Frontend"
RH["reports.html"]
RJ["reports.js"]
RC["reports.css"]
DJ["dashboard.js"]
MJ["main.js"]
IH["index.html"]
end
subgraph "Backend"
S["server.js"]
DB["database.json"]
end
RH --> RJ
RJ --> S
S --> DB
DJ --> S
MJ --> S
IH --> MJ
```

**Diagram sources**
- [reports.html](file://reports.html)
- [reports.js](file://reports.js)
- [reports.css](file://reports.css)
- [server.js](file://server.js)
- [database.json](file://database.json)
- [dashboard.js](file://dashboard.js)
- [main.js](file://main.js)
- [index.html](file://index.html)

**Section sources**
- [reports.html](file://reports.html)
- [reports.js](file://reports.js)
- [reports.css](file://reports.css)
- [server.js](file://server.js)
- [database.json](file://database.json)
- [dashboard.js](file://dashboard.js)
- [main.js](file://main.js)
- [index.html](file://index.html)

## Core Components
- Report data model: Fields include month, year, teacher association, pregnancies recorded by grade, and guidance metrics (sessions held and attendance by gender).
- Modal forms: Add/Edit Report modal and View Report modal with validation and error handling.
- Report table: Displays aggregated metrics with filtering by month, year, and teacher.
- Pregnancy-by-grades module: Aggregates and visualizes pregnancies by grade with charts and summary cards.
- Backend API: Provides endpoints for CRUD operations on reports and teachers, plus aggregation endpoints.

**Section sources**
- [reports.js](file://reports.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

## Architecture Overview
The report management feature follows a client-server architecture:
- The frontend renders the report page, handles user interactions, and communicates with the backend via HTTP requests.
- The backend exposes REST endpoints for reports and teachers, reads/writes data to a local JSON file, and returns structured responses.
- The database stores teachers, users, and reports in a single JSON file.

```mermaid
sequenceDiagram
participant U as "User"
participant V as "reports.html"
participant JS as "reports.js"
participant API as "server.js"
participant FS as "database.json"
U->>V : "Open Reports Page"
V->>JS : "DOMContentLoaded"
JS->>API : "GET /api/reports"
API->>FS : "Read reports"
FS-->>API : "Reports data"
API-->>JS : "{success : true, reports}"
JS->>V : "Render reports table"
U->>V : "Click Add Report"
V->>JS : "openAddReportModal()"
JS->>V : "Show Add/Edit modal"
U->>V : "Submit form"
V->>JS : "handleFormSubmit(event)"
alt "Creating new report"
JS->>API : "POST /api/reports"
else "Updating existing report"
JS->>API : "PUT /api/reports/ : id"
end
API->>FS : "Write updated data"
FS-->>API : "OK"
API-->>JS : "{success : true, message}"
JS->>V : "Reload reports and close modal"
```

**Diagram sources**
- [reports.html](file://reports.html)
- [reports.js](file://reports.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

## Detailed Component Analysis

### Report Data Model
The report object includes:
- Identification: id, month, year, teacherId, teacherName
- Pregnancies recorded by grade: grade10, grade11, grade12
- Guidance sessions: counsellingSessionsHeld, careerTalksHeld, socialGuidanceHeld, personalGuidanceHeld, educationalGuidanceHeld
- Attendance breakdowns: counsellingAttendance (boys/girls), careerTalksAttendance, socialGuidanceAttendance, personalGuidanceAttendance, educationalGuidanceAttendance
- Metadata: createdDate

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
date createdDate
}
```

**Diagram sources**
- [server.js](file://server.js)
- [database.json](file://database.json)

**Section sources**
- [server.js](file://server.js)
- [database.json](file://database.json)

### Modal-Based Interface Design
- Add/Edit Report Modal:
  - Fields: month, year, teacher, pregnancies by grade, and guidance metrics.
  - Validation: required fields enforced via HTML attributes and numeric constraints.
  - Submission: serializes form data into a report object and sends POST or PUT to the backend.
  - Confirmation: alerts success or error messages; reloads reports and closes modal.

- View Report Modal:
  - Displays detailed information including breakdowns and totals.
  - Action buttons: Edit, Delete, Close.

```mermaid
sequenceDiagram
participant U as "User"
participant V as "reports.html"
participant JS as "reports.js"
participant API as "server.js"
U->>V : "Click Add Report"
V->>JS : "openAddReportModal()"
JS->>V : "Populate modal with defaults"
U->>V : "Fill form and submit"
V->>JS : "handleFormSubmit(event)"
JS->>API : "POST /api/reports"
API-->>JS : "{success : true, report}"
JS->>V : "alert success, reload, close modal"
U->>V : "Click View"
V->>JS : "viewReport(id)"
JS->>V : "Render detailed view"
U->>V : "Click Edit/Delete"
V->>JS : "editReport()/deleteReport()"
```

**Diagram sources**
- [reports.html](file://reports.html)
- [reports.js](file://reports.js)
- [server.js](file://server.js)

**Section sources**
- [reports.html](file://reports.html)
- [reports.js](file://reports.js)

### Report Table Display and Filtering
- Columns include month, year, teacher, pregnancies (with grade badges), and guidance metrics with attendance breakdowns.
- Sorting and pagination: The table is paginated by default and supports filtering by month, year, and teacher.
- Action buttons: View, Edit, Delete for each row.

```mermaid
flowchart TD
Start(["Load Reports"]) --> Fetch["Fetch reports from API"]
Fetch --> Render["Render table rows"]
Render --> Filter["Apply filters (month/year/teacher)"]
Filter --> Update["Update table and overview cards"]
Update --> End(["Ready"])
```

**Diagram sources**
- [reports.js](file://reports.js)
- [reports.html](file://reports.html)

**Section sources**
- [reports.js](file://reports.js)
- [reports.html](file://reports.html)

### Pregnancy-by-Grades Module
- Aggregation endpoint: Computes totals and per-report counts for grades 10, 11, 12.
- UI components:
  - Summary cards for each grade and grand total
  - Bar chart visualization scaled by the maximum value
  - Table with per-report breakdown and totals row

```mermaid
sequenceDiagram
participant U as "User"
participant V as "reports.html"
participant JS as "reports.js"
participant API as "server.js"
U->>V : "Change month/year filters"
V->>JS : "loadPregnancyByGrades()"
JS->>API : "GET /api/reports/pregnancy-by-grades?month&year"
API-->>JS : "{success : true, summary}"
JS->>V : "Update cards, chart, and table"
```

**Diagram sources**
- [reports.js](file://reports.js)
- [server.js](file://server.js)

**Section sources**
- [reports.js](file://reports.js)
- [server.js](file://server.js)

### Backend API Endpoints
- Reports endpoints:
  - GET /api/reports
  - GET /api/reports/:month/:year
  - GET /api/reports/teacher/:teacherId
  - POST /api/reports
  - PUT /api/reports/:id
  - DELETE /api/reports/:id
  - GET /api/reports/pregnancy-by-grades
- Teachers endpoints:
  - GET /api/teachers
  - GET /api/teachers/:id
  - POST /api/teachers
  - PUT /api/teachers/:id
  - DELETE /api/teachers/:id
- Login endpoint:
  - POST /api/login

```mermaid
classDiagram
class Server {
+getReports()
+getReportsByMonthYear(month, year)
+getReportsByTeacher(teacherId)
+createReport(report)
+updateReport(id, report)
+deleteReport(id)
+getPregnancyByGrades(month, year)
+getTeachers()
+getTeacher(id)
+addTeacher(teacher)
+updateTeacher(id, teacher)
+deleteTeacher(id)
+login(username, password)
}
class Database {
+readDatabase()
+writeDatabase(data)
}
Server --> Database : "reads/writes"
```

**Diagram sources**
- [server.js](file://server.js)

**Section sources**
- [server.js](file://server.js)

## Dependency Analysis
- reports.js depends on:
  - server.js endpoints for data operations
  - database.json for local storage
  - reports.html for DOM manipulation and modal controls
- reports.html depends on:
  - reports.js for logic
  - reports.css for styling
- server.js depends on:
  - database.json for persistence
  - Express framework for routing and middleware

```mermaid
graph LR
RH["reports.html"] --> RJ["reports.js"]
RJ --> S["server.js"]
S --> DB["database.json"]
MJ["main.js"] --> S
DJ["dashboard.js"] --> S
IH["index.html"] --> MJ
```

**Diagram sources**
- [reports.html](file://reports.html)
- [reports.js](file://reports.js)
- [server.js](file://server.js)
- [database.json](file://database.json)
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [index.html](file://index.html)

**Section sources**
- [reports.js](file://reports.js)
- [server.js](file://server.js)
- [database.json](file://database.json)
- [reports.html](file://reports.html)
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [index.html](file://index.html)

## Performance Considerations
- Data loading: All reports are fetched on page load; consider lazy-loading or server-side pagination for large datasets.
- Rendering: Table rendering uses string concatenation; consider templating libraries for scalability.
- Filtering: Client-side filtering is efficient for small datasets; for larger datasets, move filtering to the server.
- Network requests: Minimize redundant requests by caching teacher lists and reusing loaded reports.

## Troubleshooting Guide
Common issues and resolutions:
- Server not running:
  - Symptom: Alerts indicating server errors or inability to load reports.
  - Resolution: Start the server locally and ensure it runs on port 3000.

- Session timeout or missing user:
  - Symptom: Redirect to login or alerts prompting to log in.
  - Resolution: Ensure the user logs in and the session is stored in sessionStorage.

- Form submission failures:
  - Symptom: Error alerts after submitting the form.
  - Resolution: Verify required fields are filled and numeric inputs are valid.

- Duplicate report entries:
  - Symptom: Multiple reports for the same month/year/teacher combination.
  - Resolution: Implement uniqueness checks on the backend to prevent duplicates.

- Data inconsistencies:
  - Symptom: Missing or zero values in guidance metrics.
  - Resolution: Ensure all numeric fields default to zero on the backend and validate inputs.

- Modal not closing:
  - Symptom: Modal remains open after save or cancel.
  - Resolution: Confirm modal close handlers are invoked and currentEditingReportId is reset.

- Pregnancy chart not updating:
  - Symptom: Chart values remain static after changing filters.
  - Resolution: Trigger loadPregnancyByGrades() after filter changes.

**Section sources**
- [reports.js](file://reports.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

## Conclusion
The report management feature provides a robust, modal-driven interface for creating, editing, and deleting monthly guidance reports. It integrates seamlessly with a lightweight backend and local database, offering filtering, aggregation, and visualization capabilities. By enforcing validation, managing sessions, and providing clear error messaging, the system ensures reliable data entry and consistency. Future enhancements could include server-side filtering, duplicate prevention, and improved performance for large datasets.