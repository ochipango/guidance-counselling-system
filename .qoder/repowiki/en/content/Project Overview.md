# Project Overview

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [server.js](file://server.js)
- [database.json](file://database.json)
- [index.html](file://index.html)
- [main.js](file://main.js)
- [dashboard.html](file://dashboard.html)
- [dashboard.js](file://dashboard.js)
- [reports.html](file://reports.html)
- [reports.js](file://reports.js)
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
The Western Province Guidance and Counselling System is an educational database management solution designed to support guidance and counselling services in Western Province, Zambia. It enables educational institutions, guidance teachers, coordinators, and administrators to manage guidance staff profiles, collect and analyze monthly reports, and visualize key metrics such as pregnancies recorded by grade level.

Key capabilities include:
- User authentication for secure access
- Guidance teacher management (CRUD operations)
- Monthly reporting with detailed metrics
- Analytics dashboards for monitoring progress
- Three separate frontend Single Page Applications (SPAs) for login, teacher management, and reporting

This project provides a practical foundation for streamlining administrative tasks and improving oversight of guidance programs across schools.

## Project Structure
The project follows a simple yet effective full-stack layout:
- Backend: Node.js/Express server serving static HTML/CSS/JS files and exposing REST-like endpoints
- Frontend: Three SPA pages (login, dashboard, reports) with shared CSS styling
- Data storage: A local JSON file acting as a lightweight database

```mermaid
graph TB
subgraph "Server"
S["Express Server<br/>server.js"]
D["Static Files<br/>HTML/CSS/JS"]
DB["JSON Database<br/>database.json"]
end
subgraph "Clients"
L["Login SPA<br/>index.html + main.js + main.css"]
T["Dashboard SPA<br/>dashboard.html + dashboard.js + dashboard.css"]
R["Reports SPA<br/>reports.html + reports.js + reports.css"]
end
L --> S
T --> S
R --> S
S --> D
S --> DB
```

**Diagram sources**
- [server.js:1-300](file://server.js#L1-L300)
- [index.html:1-38](file://index.html#L1-L38)
- [dashboard.html:1-158](file://dashboard.html#L1-L158)
- [reports.html:1-387](file://reports.html#L1-L387)
- [database.json:1-185](file://database.json#L1-L185)

**Section sources**
- [package.json:1-22](file://package.json#L1-L22)
- [server.js:1-300](file://server.js#L1-L300)

## Core Components
- Express server with middleware for CORS, JSON parsing, and static file serving
- REST-like endpoints for authentication, teacher management, and reporting
- Local JSON database with three collections: users, teachers, and reports
- Three frontend SPAs:
  - Login SPA: handles user authentication and redirects to the dashboard
  - Dashboard SPA: manages guidance teachers and displays statistics
  - Reports SPA: creates, updates, filters, and visualizes monthly reports

**Section sources**
- [server.js:1-300](file://server.js#L1-L300)
- [database.json:1-185](file://database.json#L1-L185)
- [index.html:1-38](file://index.html#L1-L38)
- [dashboard.html:1-158](file://dashboard.html#L1-L158)
- [reports.html:1-387](file://reports.html#L1-L387)

## Architecture Overview
The system uses a client-server model:
- Clients (three SPAs) communicate with the server via HTTP requests
- The server reads/writes the JSON database file for persistence
- Authentication is handled by validating credentials against the users collection

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant LoginSPA as "Login SPA<br/>index.html + main.js"
participant Server as "Express Server<br/>server.js"
participant DB as "JSON Database<br/>database.json"
Browser->>LoginSPA : Load login page
LoginSPA->>Server : POST /api/login {username,password}
Server->>DB : Read users
DB-->>Server : Users data
Server-->>LoginSPA : {success,user}
LoginSPA->>Browser : Redirect to dashboard
```

**Diagram sources**
- [server.js:29-49](file://server.js#L29-L49)
- [main.js:12-77](file://main.js#L12-L77)
- [database.json:58-89](file://database.json#L58-L89)

## Detailed Component Analysis

### Backend Server (server.js)
Responsibilities:
- Serve static assets and configure middleware
- Provide endpoints for:
  - Authentication (/api/login)
  - Teacher CRUD (/api/teachers)
  - Report CRUD and analytics (/api/reports, /api/reports/pregnancy-by-grades)
- Persist data to a JSON file

Endpoints overview:
- POST /api/login: Validates credentials and returns user info
- GET /api/teachers: Lists all teachers
- GET /api/teachers/:id: Retrieves a specific teacher
- POST /api/teachers: Adds a new teacher
- PUT /api/teachers/:id: Updates a teacher
- DELETE /api/teachers/:id: Removes a teacher
- GET /api/reports: Lists all reports
- GET /api/reports/:month/:year: Filters reports by month/year
- GET /api/reports/teacher/:teacherId: Filters reports by teacher
- POST /api/reports: Creates a new report
- PUT /api/reports/:id: Updates a report
- DELETE /api/reports/:id: Deletes a report
- GET /api/reports/pregnancy-by-grades: Aggregates pregnancies by grade

Data access patterns:
- readDatabase(): Reads the JSON file
- writeDatabase(): Writes the JSON file

Error handling:
- Returns structured JSON responses with success flags and messages
- Uses HTTP status codes appropriately (400, 401, 404, 500)

**Section sources**
- [server.js:1-300](file://server.js#L1-L300)
- [database.json:1-185](file://database.json#L1-L185)

### Login SPA (index.html + main.js)
Features:
- Simple login form with validation
- Session management using sessionStorage
- Redirects authenticated users to the dashboard

Validation and UX:
- Real-time field validation for username and password length
- Disabled submit button during login attempts
- Clear error/success messaging

**Section sources**
- [index.html:1-38](file://index.html#L1-L38)
- [main.js:12-77](file://main.js#L12-L77)

### Dashboard SPA (dashboard.html + dashboard.js)
Features:
- Displays a table of all guidance teachers
- Provides actions: add, edit, delete, view details
- Live search across name, email, school, and specialization
- Statistics cards for total teachers, specializations, and schools
- Modals for forms and details

Data operations:
- Fetches teacher lists from the backend
- Submits updates/deletes via REST-like endpoints
- Maintains current user session

**Section sources**
- [dashboard.html:1-158](file://dashboard.html#L1-L158)
- [dashboard.js:1-251](file://dashboard.js#L1-L251)

### Reports SPA (reports.html + reports.js)
Features:
- Comprehensive monthly reporting interface
- Filters by month, year, and teacher
- Overview cards for totals
- Detailed report view with breakdowns
- Analytics module for pregnancies by grade with:
  - Summary cards
  - Bar chart visualization
  - Tabular breakdown with grand totals

Data operations:
- Loads teachers and reports from the backend
- Supports create/update/delete operations
- Computes derived metrics (e.g., total pregnancies)

**Section sources**
- [reports.html:1-387](file://reports.html#L1-L387)
- [reports.js:1-479](file://reports.js#L1-L479)

### Data Model (database.json)
Collections:
- users: stores usernames, passwords, and roles
- teachers: stores profile information for guidance staff
- reports: stores monthly activity summaries with detailed counts

Example fields:
- users: id, username, password, role
- teachers: id, name, email, specialization, phone, school, qualification
- reports: id, month, year, teacherId, teacherName, pregnanciesRecorded, counsellingSessionsHeld, careerTalksHeld, socialGuidanceHeld, personalGuidanceHeld, educationalGuidanceHeld, createdDate

**Section sources**
- [database.json:1-185](file://database.json#L1-L185)

## Dependency Analysis
Technology stack:
- Backend: Node.js, Express, body-parser, cors
- Frontend: Vanilla HTML/CSS/JavaScript (no framework)
- Persistence: JSON file (local)

External dependencies (as defined):
- express: Web server and routing
- cors: Cross-origin resource sharing
- body-parser: Request body parsing
- nodemon: Development-time auto-restart

```mermaid
graph LR
P["package.json"] --> E["express"]
P --> C["cors"]
P --> B["body-parser"]
P -. dev .-> N["nodemon"]
S["server.js"] --> E
S --> C
S --> B
```

**Diagram sources**
- [package.json:13-20](file://package.json#L13-L20)
- [server.js:1-13](file://server.js#L1-L13)

**Section sources**
- [package.json:1-22](file://package.json#L1-L22)
- [server.js:1-13](file://server.js#L1-L13)

## Performance Considerations
- Current implementation uses synchronous file I/O and in-memory JSON parsing, which is acceptable for small datasets but may become a bottleneck as data grows.
- Recommendations:
  - Introduce asynchronous file operations and caching layers
  - Consider migrating to a proper database engine (e.g., SQLite, MongoDB) for scalability
  - Implement pagination for large lists and optimize frontend rendering
  - Add rate limiting and input sanitization for production use

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Server not running: Ensure the server is started locally on port 3000 and accessible
- Login failures: Verify credentials match entries in the users collection
- Empty lists: Confirm the database file contains data and the server has read permissions
- CORS errors: Ensure the server is configured to accept requests from the client origin
- Session problems: Check browser sessionStorage availability and clearing of cached data

Operational checks:
- Confirm the server logs indicate successful startup and database path
- Validate endpoint responses for success flags and messages
- Inspect network tab in browser developer tools for request/response details

**Section sources**
- [server.js:295-299](file://server.js#L295-L299)
- [main.js:70-76](file://main.js#L70-L76)
- [dashboard.js:36-40](file://dashboard.js#L36-L40)
- [reports.js:72-76](file://reports.js#L72-L76)

## Conclusion
The Western Province Guidance and Counselling System delivers a focused, functional solution for managing guidance staff and reporting activities. Its modular SPA architecture and straightforward backend enable quick adoption and iteration. While suitable for small-scale deployments, future enhancements should prioritize scalability, security, and maintainability.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Target Audience
- Educational institutions in Western Province, Zambia
- Guidance teachers responsible for student support
- Coordinators overseeing multiple schools
- Administrators managing system access and data

[No sources needed since this section doesn't analyze specific files]

### Key Features Summary
- User authentication with session management
- Teacher management (CRUD) with filtering and statistics
- Monthly reporting with detailed metrics
- Analytics dashboard for pregnancies by grade
- Responsive, accessible frontend experiences

[No sources needed since this section doesn't analyze specific files]

### Use Case Scenarios
- A coordinator logs in, reviews teacher profiles, and generates monthly reports
- A teacher submits a monthly report and views analytics for their school
- An administrator manages user accounts and monitors system usage

[No sources needed since this section doesn't analyze specific files]