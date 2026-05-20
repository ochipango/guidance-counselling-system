# Dashboard Interface

<cite>
**Referenced Files in This Document**
- [dashboard.html](file://dashboard.html)
- [dashboard.js](file://dashboard.js)
- [dashboard.css](file://dashboard.css)
- [server.js](file://server.js)
- [database.json](file://database.json)
- [index.html](file://index.html)
- [main.js](file://main.js)
- [main.css](file://main.css)
- [reports.html](file://reports.html)
- [reports.js](file://reports.js)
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
This document describes the teacher management dashboard Single Page Application (SPA). It covers the HTML structure for teacher listings, search, modals, and statistics; the JavaScript architecture for CRUD operations, modal management, filtering, and real-time updates; the CSS styling approach for tables, modals, responsiveness, and interactivity; and the end-to-end teacher management workflow from data display to editing and deletion. It also documents AJAX request patterns, DOM manipulation, dynamic content updates, user interactions, validation, and error handling strategies.

## Project Structure
The application consists of:
- A login interface (index.html + main.js + main.css)
- A teacher dashboard (dashboard.html + dashboard.js + dashboard.css)
- A reporting module (reports.html + reports.js + reports.css)
- A local Express server (server.js) serving static files and a JSON-based API
- A JSON database (database.json) containing teachers, users, and reports

```mermaid
graph TB
subgraph "Client"
IDX["index.html<br/>Login UI"]
DASH["dashboard.html<br/>Teacher Dashboard"]
REP["reports.html<br/>Monthly Reports"]
CSS1["main.css"]
CSS2["dashboard.css"]
CSS3["reports.css"]
JS1["main.js<br/>Login + utilities"]
JS2["dashboard.js<br/>Teacher CRUD + UI"]
JS3["reports.js<br/>Reports + charts"]
end
subgraph "Server"
SRV["server.js<br/>Express API"]
DB["database.json<br/>JSON storage"]
end
IDX --> JS1
DASH --> JS2
REP --> JS3
JS1 --> SRV
JS2 --> SRV
JS3 --> SRV
SRV --> DB
SRV --> IDX
SRV --> DASH
SRV --> REP
```

**Diagram sources**
- [index.html](file://index.html)
- [dashboard.html](file://dashboard.html)
- [reports.html](file://reports.html)
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

**Section sources**
- [index.html](file://index.html)
- [dashboard.html](file://dashboard.html)
- [reports.html](file://reports.html)
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

## Core Components
- Login and session management: Validates credentials, stores user in session, redirects to dashboard.
- Teacher dashboard: Lists teachers, displays stats, filters/searches, opens modals, performs CRUD.
- Reports module: Manages monthly reports, filters, and visualizes pregnancy data by grade.
- Local API: Provides endpoints for teachers, reports, and login; persists to database.json.

Key responsibilities:
- HTML: Defines structure for tables, forms, modals, and statistics.
- CSS: Provides responsive layouts, animations, and theme consistency.
- JavaScript: Implements AJAX, DOM manipulation, validation, and UI interactions.

**Section sources**
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)
- [server.js](file://server.js)

## Architecture Overview
The SPA follows a client-server model:
- Client-side scripts handle UI rendering, user interactions, and API communication.
- The server exposes REST-like endpoints and serves static assets.
- Data is persisted in a JSON file.

```mermaid
sequenceDiagram
participant U as "User"
participant L as "Login (main.js)"
participant S as "Server (server.js)"
participant D as "Database (database.json)"
U->>L : Enter credentials
L->>S : POST /api/login {username,password}
S->>D : Read users
D-->>S : Users[]
S-->>L : {success,user} or {success : false,message}
alt Success
L->>U : Redirect to dashboard
else Failure
L->>U : Show error
end
```

**Diagram sources**
- [main.js](file://main.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

```mermaid
sequenceDiagram
participant U as "User"
participant D as "Dashboard (dashboard.js)"
participant S as "Server (server.js)"
participant DB as "Database (database.json)"
U->>D : Click "Add New Teacher"
D->>S : POST /api/teachers {teacher data}
S->>DB : Write teacher
DB-->>S : OK
S-->>D : {success,teacher}
D->>D : Reload teachers + update stats
D-->>U : Show success and updated table
```

**Diagram sources**
- [dashboard.js](file://dashboard.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

## Detailed Component Analysis

### HTML Structure
- Dashboard layout includes header, actions (add, refresh, search), stats cards, and a scrollable teacher table.
- Two modals: Add/Edit Teacher and View Details.
- Reports module includes filters, overview cards, a table, a detailed view, and a pregnancy-by-grades visualization.

Key elements:
- Header with user greeting and navigation to reports.
- Action buttons and search input for filtering.
- Statistics cards for total teachers, specializations, and schools.
- Teacher table with action buttons (View, Edit, Delete).
- Modal forms for teacher creation/editing and report creation/editing.
- Reports overview, filtering, and detailed cards.

**Section sources**
- [dashboard.html](file://dashboard.html)
- [reports.html](file://reports.html)

### JavaScript Architecture

#### Login and Session Management
- Validates username and password length.
- Sends credentials to server login endpoint.
- Stores user in sessionStorage and redirects to dashboard.
- Real-time input validation feedback.

**Section sources**
- [main.js](file://main.js)
- [server.js](file://server.js)

#### Teacher Dashboard Logic
- Initialization: checks session, loads teachers, sets up search.
- Data loading: fetches teachers from server and renders the table.
- Filtering: live search across name, email, school, and specialization.
- Statistics: counts total teachers, unique specializations, and schools.
- Modals: add/edit teacher form, view details modal.
- CRUD operations: create, update, delete via AJAX.
- Error handling: alerts on network/server errors.

AJAX patterns:
- Fetch teachers list: GET /api/teachers
- Create teacher: POST /api/teachers
- Update teacher: PUT /api/teachers/{id}
- Delete teacher: DELETE /api/teachers/{id}

DOM manipulation patterns:
- Replace table body innerHTML with mapped rows.
- Update stat card values dynamically.
- Reset and populate modal form fields.
- Toggle modal visibility via style.display.

Real-time updates:
- After save/delete, reloads teacher list and recalculates stats.

**Section sources**
- [dashboard.js](file://dashboard.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

#### Reports Module
- Loads teachers and populates dropdowns.
- Loads reports, displays in table with computed totals.
- Filters by month, year, and teacher.
- Opens detailed view modal with structured report details.
- Handles report creation/editing and deletion.
- Computes overview cards and updates pregnancy-by-grades visualization.

**Section sources**
- [reports.js](file://reports.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

### CSS Styling Approach
- Global resets and typography for readability.
- Responsive grid and flex layouts for adaptive designs.
- Card-based statistics and overview sections with gradient backgrounds.
- Animated modals with fade-in and slide-in effects.
- Hover states and transitions for interactive elements.
- Table styling with hover effects and responsive adjustments.
- Color-coded action buttons and badges for clarity.

Responsive design:
- Media queries adjust layout for mobile devices.
- Flexible grids and reduced spacing for smaller screens.

**Section sources**
- [dashboard.css](file://dashboard.css)
- [reports.css](file://reports.css)
- [main.css](file://main.css)

### Teacher Management Workflow
End-to-end process from display to editing/deletion:

```mermaid
flowchart TD
Start(["Open Dashboard"]) --> Load["Load Teachers<br/>GET /api/teachers"]
Load --> Render["Render Table + Stats"]
Render --> Search["User Types in Search Box"]
Search --> Filter["Filter Teachers by Name/Email/School/Specialization"]
Filter --> Render
Render --> Action{"User Action"}
Action --> |Add| OpenAdd["Open Add Teacher Modal"]
Action --> |Edit| OpenEdit["Open Edit Modal + Populate Fields"]
Action --> |Delete| ConfirmDel["Confirm Deletion"]
OpenAdd --> SubmitAdd["Submit Form"]
OpenEdit --> SubmitEdit["Submit Form"]
SubmitAdd --> SaveAdd["POST /api/teachers"]
SubmitEdit --> SaveEdit["PUT /api/teachers/{id}"]
ConfirmDel --> DelReq["DELETE /api/teachers/{id}"]
SaveAdd --> Reload["Reload Teachers + Update Stats"]
SaveEdit --> Reload
DelReq --> Reload
Reload --> Render
```

**Diagram sources**
- [dashboard.js](file://dashboard.js)
- [server.js](file://server.js)

### AJAX Requests and DOM Manipulation Patterns
- Fetch teachers list and update table body.
- Build rows from teacher array and join into HTML.
- Update statistics cards with counts.
- Reset and populate modal forms before opening.
- Close modals on cancel or outside click.

**Section sources**
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)

### User Interaction Patterns and Validation
- Login form validates field presence and lengths; provides real-time feedback.
- Teacher form uses required attributes and submits via preventDefault.
- Reports form validates numeric inputs and handles missing optional fields gracefully.
- Confirmation dialogs for destructive actions (delete).

**Section sources**
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)

### Error Handling Strategies
- Try/catch around fetch calls; logs errors and shows user-friendly alerts.
- Server returns structured responses with success flags and messages.
- Client-side checks for empty sessions and redirects to login.

**Section sources**
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)
- [server.js](file://server.js)

## Dependency Analysis
- Client scripts depend on the server endpoints and database persistence.
- The server depends on the JSON database file.
- The dashboard and reports modules share common UI patterns and modal management.

```mermaid
graph LR
JS1["main.js"] --> SRV["server.js"]
JS2["dashboard.js"] --> SRV
JS3["reports.js"] --> SRV
SRV --> DB["database.json"]
IDX["index.html"] --> JS1
DASH["dashboard.html"] --> JS2
REP["reports.html"] --> JS3
```

**Diagram sources**
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

**Section sources**
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

## Performance Considerations
- Efficient DOM updates: batch rendering via innerHTML and template strings.
- Minimal reflows: avoid frequent layout thrashing by updating fewer nodes.
- Debounced search: consider throttling input events for large datasets.
- Lazy initialization: defer heavy operations until after DOMContentLoaded.
- Local caching: reuse loaded lists to avoid redundant fetches.

## Troubleshooting Guide
Common issues and resolutions:
- Server not running: Ensure the Express server is started; the client expects endpoints on localhost:3000.
- Session expired: If redirected to login, re-authenticate to restore session.
- Network errors: Verify connectivity and CORS settings; the server enables CORS.
- Missing data: Confirm database.json contains expected entries for teachers/users/reports.
- Modal not closing: Check click-outside handlers and explicit close functions.

**Section sources**
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)
- [server.js](file://server.js)

## Conclusion
The teacher management dashboard provides a cohesive SPA experience with robust client-side logic, responsive design, and a simple local API. It supports full CRUD workflows for teachers and detailed reporting for guidance activities, with clear user interactions, validation, and error handling. The modular structure allows for easy extension and maintenance.