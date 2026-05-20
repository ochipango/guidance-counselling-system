# Reports Interface

<cite>
**Referenced Files in This Document**
- [reports.html](file://reports.html)
- [reports.js](file://reports.js)
- [reports.css](file://reports.css)
- [dashboard.html](file://dashboard.html)
- [dashboard.js](file://dashboard.js)
- [server.js](file://server.js)
- [database.json](file://database.json)
- [index.html](file://index.html)
- [main.js](file://main.js)
- [main.css](file://main.css)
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
This document describes the Monthly Reporting Interface Single Page Application (SPA) designed for managing monthly guidance teacher reports. It covers the HTML structure for report creation forms, data visualization containers, filtering controls, and analytics displays. It explains the JavaScript architecture for report CRUD operations, data visualization rendering, filtering mechanisms, and analytics calculations. It details the CSS styling approach focusing on chart containers, form layouts, responsive design, and interactive elements. The document outlines the reporting workflow from data entry to analytics visualization, including examples of chart rendering, data filtering patterns, and real-time analytics updates. It also addresses user interaction patterns for report management, form validation, and integration with analytics endpoints.

## Project Structure
The application consists of:
- A login page and dashboard for navigation and teacher management
- A dedicated reports page for monthly report creation, editing, filtering, and analytics
- A local Express server acting as a JSON-based backend
- Shared CSS styles for consistent UI across pages

```mermaid
graph TB
subgraph "Client Pages"
Index["index.html<br/>Login"]
Dashboard["dashboard.html<br/>Teacher Management"]
Reports["reports.html<br/>Monthly Reports"]
end
subgraph "Client Scripts"
MainJS["main.js<br/>Login Validation"]
DashboardJS["dashboard.js<br/>Teacher CRUD"]
ReportsJS["reports.js<br/>Report CRUD + Analytics"]
ReportsCSS["reports.css<br/>Styling"]
MainCSS["main.css<br/>Login Styling"]
end
subgraph "Server"
Server["server.js<br/>REST API"]
DB["database.json<br/>In-memory DB"]
end
Index --> MainJS
Dashboard --> DashboardJS
Reports --> ReportsJS
MainJS --> Server
DashboardJS --> Server
ReportsJS --> Server
ReportsCSS --> Reports
MainCSS --> Index
Server --> DB
```

**Diagram sources**
- [index.html](file://index.html)
- [dashboard.html](file://dashboard.html)
- [reports.html](file://reports.html)
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)
- [reports.css](file://reports.css)
- [main.css](file://main.css)
- [server.js](file://server.js)
- [database.json](file://database.json)

**Section sources**
- [index.html](file://index.html)
- [dashboard.html](file://dashboard.html)
- [reports.html](file://reports.html)
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)
- [reports.css](file://reports.css)
- [main.css](file://main.css)
- [server.js](file://server.js)
- [database.json](file://database.json)

## Core Components
- HTML structure for report creation forms, filtering controls, analytics cards, and data tables
- JavaScript module for report CRUD operations, filtering, analytics aggregation, and modal interactions
- CSS module for responsive layout, form styling, chart containers, and interactive elements
- Backend REST API for report storage and analytics aggregation

Key responsibilities:
- Reports page: render reports, manage filters, show analytics cards and charts, and handle form submissions
- Dashboard page: navigate to reports and manage teacher records
- Server: serve static assets and provide endpoints for reports and teachers

**Section sources**
- [reports.html](file://reports.html)
- [reports.js](file://reports.js)
- [reports.css](file://reports.css)
- [dashboard.html](file://dashboard.html)
- [dashboard.js](file://dashboard.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

## Architecture Overview
The SPA follows a client-server architecture:
- Client-side scripts initialize on DOMContentLoaded, load data from the server, and render UI
- Filtering and analytics are handled client-side after data loads
- Real-time updates occur after successful CRUD operations by reloading data

```mermaid
sequenceDiagram
participant U as "User"
participant R as "reports.html"
participant RS as "reports.js"
participant S as "server.js"
participant D as "database.json"
U->>R : Open Reports Page
R->>RS : DOMContentLoaded
RS->>S : GET /api/reports
S->>D : Read reports
D-->>S : Reports[]
S-->>RS : {success : true, reports[]}
RS->>R : Render reports table + analytics
U->>RS : Select filters (month/year/teacher)
RS->>RS : Filter reports in memory
RS->>R : Update table/analytics
U->>RS : Submit report form
RS->>S : POST /api/reports (or PUT)
S->>D : Write report
D-->>S : OK
S-->>RS : {success : true}
RS->>R : Reload reports + recalc analytics
```

**Diagram sources**
- [reports.js](file://reports.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

**Section sources**
- [reports.js](file://reports.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

## Detailed Component Analysis

### HTML Structure (Reports Page)
The reports page organizes content into:
- Header with user greeting and logout
- Navigation breadcrumb linking to the dashboard
- Action buttons and filter controls (month, year, teacher)
- Overview cards for total reports and key metrics
- Main reports table with action buttons (view/edit/delete)
- Detailed view modal for report inspection
- Pregnancy-by-grades analytics section with:
  - Summary cards per grade and total
  - Bar chart visualization
  - Tabular breakdown with totals row
- Add/Edit report modal with comprehensive form fields

Key elements:
- Filters trigger filtering functions bound to onchange events
- Overview cards are updated dynamically after data loads
- Analytics section is separate from the main table and reloads independently

**Section sources**
- [reports.html](file://reports.html)

### JavaScript Architecture (Reports SPA)
Responsibilities:
- Session management and user validation
- Loading teachers and populating dropdowns
- Loading reports and rendering the table
- Updating overview cards with aggregated metrics
- Filtering reports by month, year, and teacher
- Modal management for add/edit and view
- Form submission handling for create/update
- Deleting reports
- Analytics aggregation for pregnancy-by-grades
- Rendering bar chart widths and values

Core functions:
- Initialization: checks session, loads teachers, reports, and analytics on page load
- Filtering: applies month/year/teacher filters and re-renders the table
- Analytics: computes grade totals and renders summary cards and bar chart
- Modals: toggles visibility and pre-fills forms for editing
- CRUD: submits data to server endpoints and refreshes UI

```mermaid
flowchart TD
Start(["Page Load"]) --> Init["checkUserSession()<br/>loadTeachers()<br/>loadReports()<br/>loadPregnancyByGrades()"]
Init --> Render["Render Overview Cards<br/>Reports Table<br/>Analytics Section"]
Render --> Filter["onchange handlers:<br/>filterReports()"]
Filter --> UpdateTable["Update table rows"]
Render --> Analytics["loadPregnancyByGrades()"]
Analytics --> UpdateCards["Update summary cards"]
Analytics --> UpdateChart["Update bar chart widths/values"]
Render --> Modal["Open Add/Edit/View Modal"]
Modal --> FormSubmit["handleFormSubmit()"]
FormSubmit --> Save["POST/PUT to /api/reports"]
Save --> Refresh["loadReports() + loadPregnancyByGrades()"]
Refresh --> Render
```

**Diagram sources**
- [reports.js](file://reports.js)

**Section sources**
- [reports.js](file://reports.js)

### CSS Styling Approach
Design philosophy:
- Consistent card-based layout with shadows and rounded corners
- Responsive grid for overview and analytics summary cards
- Animated transitions for modals and hover effects
- Gradient backgrounds and modern color scheme
- Mobile-first responsive breakpoints for tables, forms, and analytics

Key selectors and patterns:
- Container and header styling for consistent branding
- Button variants (primary, secondary, danger) with hover states
- Modal animations and overlay behavior
- Form layout using CSS Grid for responsive field groups
- Analytics cards with gradient backgrounds per grade
- Bar chart container with animated width transitions
- Badge styles for grade counts and compact summaries

**Section sources**
- [reports.css](file://reports.css)

### Backend API and Data Model
Endpoints:
- Authentication: POST /api/login
- Teachers: GET /api/teachers, GET /api/teachers/:id, POST /api/teachers, PUT /api/teachers/:id, DELETE /api/teachers/:id
- Reports: GET /api/reports, GET /api/reports/:month/:year, GET /api/reports/teacher/:teacherId, POST /api/reports, PUT /api/reports/:id, DELETE /api/reports/:id
- Analytics: GET /api/reports/pregnancy-by-grades?month=&year=

Data model:
- Reports include month, year, teacherId, teacherName, pregnancies recorded by grade, and counts/attendance for various guidance categories
- Teachers include identifying attributes and optional contact/qualifications
- Users include credentials and roles

```mermaid
erDiagram
TEACHER {
int id PK
string name
string email
string specialization
string phone
string school
string qualification
}
REPORT {
int id PK
string month
int year
int teacherId FK
string teacherName
json pregnanciesRecorded
int careerVocationalGuidanceHeld
json careerVocationalGuidanceAttendance
int socialGuidanceHeld
json socialGuidanceAttendance
int personalGuidanceHeld
json personalGuidanceAttendance
int educationalGuidanceHeld
json educationalGuidanceAttendance
string createdDate
}
USER {
int id PK
string username
string password
string role
}
TEACHER ||--o{ REPORT : "teaches"
```

**Diagram sources**
- [server.js](file://server.js)
- [database.json](file://database.json)

**Section sources**
- [server.js](file://server.js)
- [database.json](file://database.json)

### Reporting Workflow
End-to-end process:
- User logs in via the login page and is redirected to the dashboard
- From the dashboard, the user navigates to the reports page
- The reports page loads teachers and reports, populates filters, and renders analytics
- The user can add a new report via the modal form, which posts to the server
- Existing reports can be viewed, edited, or deleted
- Analytics update automatically after each operation

```mermaid
sequenceDiagram
participant U as "User"
participant L as "index.html/main.js"
participant D as "dashboard.html/dashboard.js"
participant R as "reports.html/reports.js"
participant S as "server.js"
participant DB as "database.json"
U->>L : Enter credentials
L->>S : POST /api/login
S->>DB : Validate user
DB-->>S : User record
S-->>L : {success : true, user}
L-->>U : Redirect to dashboard
U->>D : Navigate to Reports
D-->>U : Dashboard loaded
U->>R : Open Reports
R->>S : GET /api/teachers
S->>DB : Read teachers
DB-->>S : Teachers[]
S-->>R : {success : true, teachers[]}
R->>S : GET /api/reports
S->>DB : Read reports
DB-->>S : Reports[]
S-->>R : {success : true, reports[]}
R->>R : Render table + analytics
U->>R : Add/Edit/Delete report
R->>S : POST/PUT/DELETE /api/reports
S->>DB : Write report
DB-->>S : OK
S-->>R : {success : true}
R->>R : Reload + recompute analytics
```

**Diagram sources**
- [index.html](file://index.html)
- [main.js](file://main.js)
- [dashboard.html](file://dashboard.html)
- [dashboard.js](file://dashboard.js)
- [reports.html](file://reports.html)
- [reports.js](file://reports.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

**Section sources**
- [index.html](file://index.html)
- [main.js](file://main.js)
- [dashboard.html](file://dashboard.html)
- [dashboard.js](file://dashboard.js)
- [reports.html](file://reports.html)
- [reports.js](file://reports.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

### Data Visualization and Analytics
Visualization components:
- Overview cards for total reports, total pregnancies, career/vocational guidance, and educational guidance
- Bar chart for pregnancies by grade with animated width transitions
- Summary cards per grade and a grand total
- Tabular breakdown of pregnancy data by month, year, and teacher with a totals row

Rendering logic:
- Analytics aggregation computes grade totals and per-report totals
- Bar widths are calculated as percentages relative to the maximum grade count
- Values are updated in real-time after filtering or data changes

```mermaid
flowchart TD
LoadData["Load Reports"] --> Aggregate["Aggregate Pregnancy Totals"]
Aggregate --> ComputeMax["Compute Max Value"]
ComputeMax --> UpdateBars["Set Bar Widths (%)"]
UpdateBars --> UpdateValues["Update Numeric Values"]
Aggregate --> UpdateCards["Update Summary Cards"]
Aggregate --> UpdateTable["Update Totals Row"]
```

**Diagram sources**
- [reports.js](file://reports.js)

**Section sources**
- [reports.js](file://reports.js)

### Filtering Mechanisms
Filtering behavior:
- Month, year, and teacher filters are applied client-side after loading all reports
- Each filter is optional; multiple filters can be combined
- After filtering, the table and analytics are updated accordingly

```mermaid
flowchart TD
Start(["Filter Change"]) --> ReadFilters["Read month/year/teacher"]
ReadFilters --> ApplyMonth{"Month set?"}
ApplyMonth --> |Yes| FilterMonth["Filter by month"]
ApplyMonth --> |No| SkipMonth["Skip"]
FilterMonth --> ApplyYear{"Year set?"}
SkipMonth --> ApplyYear
ApplyYear --> |Yes| FilterYear["Filter by year"]
ApplyYear --> |No| SkipYear["Skip"]
FilterYear --> ApplyTeacher{"Teacher set?"}
SkipYear --> ApplyTeacher
ApplyTeacher --> |Yes| FilterTeacher["Filter by teacherId"]
ApplyTeacher --> |No| SkipTeacher["Skip"]
FilterTeacher --> Render["Render filtered results"]
SkipTeacher --> Render
```

**Diagram sources**
- [reports.js](file://reports.js)

**Section sources**
- [reports.js](file://reports.js)

### Form Validation and User Interactions
Validation and UX:
- Login form validates username length and password length before submission
- Reports form uses required attributes and numeric inputs with min/max constraints
- Modals provide clear actions (save/cancel/edit/delete/close)
- Click-outside behavior closes modals
- Hover and focus states improve interactivity

**Section sources**
- [main.js](file://main.js)
- [reports.html](file://reports.html)
- [reports.js](file://reports.js)
- [reports.css](file://reports.css)

## Dependency Analysis
Client-side dependencies:
- reports.js depends on DOMContentLoaded initialization and global API base URL
- reports.js depends on server endpoints for reports and teachers
- reports.css provides styling for all components rendered by reports.js

Server-side dependencies:
- server.js depends on Express, CORS, body-parser, and filesystem
- server.js reads/writes database.json for persistence

```mermaid
graph LR
ReportsJS["reports.js"] --> API["server.js endpoints"]
ReportsCSS["reports.css"] --> ReportsHTML["reports.html"]
MainJS["main.js"] --> API
DashboardJS["dashboard.js"] --> API
API --> DB["database.json"]
```

**Diagram sources**
- [reports.js](file://reports.js)
- [reports.css](file://reports.css)
- [reports.html](file://reports.html)
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

**Section sources**
- [reports.js](file://reports.js)
- [reports.css](file://reports.css)
- [reports.html](file://reports.html)
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

## Performance Considerations
- Client-side filtering is efficient for moderate datasets; consider server-side pagination for large datasets
- Analytics computations are O(n) over report count; keep report counts reasonable
- Bar chart updates use simple percentage calculations; ensure max value is computed once per update
- Minimize DOM updates by batching rendering operations when possible
- Debounce filter inputs if users change filters rapidly

## Troubleshooting Guide
Common issues and resolutions:
- Server not running: Ensure the server is started and listening on the expected port
- Session errors: Verify user session exists in sessionStorage and redirect to login if missing
- Network failures: Confirm network connectivity and endpoint URLs
- Filter anomalies: Ensure filter values match report data (e.g., valid months/years/teacherIds)
- Modal not closing: Check click-outside handlers and button event bindings

**Section sources**
- [reports.js](file://reports.js)
- [server.js](file://server.js)
- [main.js](file://main.js)

## Conclusion
The Monthly Reporting Interface SPA provides a cohesive solution for managing monthly guidance teacher reports. It integrates form-based data entry, client-side filtering, and analytics visualization with a clean, responsive UI. The separation of concerns across HTML, CSS, and JavaScript enables maintainable development, while the Express backend offers straightforward CRUD and analytics endpoints backed by a JSON file. Following the documented patterns ensures reliable report management and real-time analytics updates.