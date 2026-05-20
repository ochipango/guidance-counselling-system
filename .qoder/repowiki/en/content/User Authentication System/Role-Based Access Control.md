# Role-Based Access Control

<cite>
**Referenced Files in This Document**
- [server.js](file://server.js)
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)
- [database.json](file://database.json)
- [index.html](file://index.html)
- [dashboard.html](file://dashboard.html)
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
10. [Appendices](#appendices)

## Introduction
This document explains the role-based access control (RBAC) system implemented in the Guidance Teachers Database application. It covers how user roles are defined, how authentication determines role assignment, how sessions are managed, and how role-based navigation and access patterns are enforced across the application. The system currently defines three roles:
- Administrator
- Coordinator
- Teacher

It also documents how different roles access different parts of the application (dashboard vs reports interface), the role validation mechanisms, authorization checks, role-specific features and restrictions, and administrative controls for managing user permissions. Finally, it provides guidance on extending the role system and adding new user types.

## Project Structure
The application consists of:
- A client-side static site with HTML pages and JavaScript logic for UI interactions and session management
- A Node.js/Express server exposing REST endpoints for data operations
- A local JSON database file storing users, teachers, and reports

```mermaid
graph TB
subgraph "Client"
IDX["index.html<br/>Login Page"]
DASH["dashboard.html<br/>Dashboard UI"]
REP["reports.html<br/>Reports UI"]
MAINJS["main.js<br/>Login & Session"]
DASHJS["dashboard.js<br/>Dashboard Logic"]
REPJS["reports.js<br/>Reports Logic"]
CSS1["main.css"]
CSS2["dashboard.css"]
CSS3["reports.css"]
end
subgraph "Server"
SRV["server.js<br/>REST API"]
DB["database.json<br/>Local DB"]
end
IDX --> MAINJS
DASH --> DASHJS
REP --> REPJS
MAINJS --> SRV
DASHJS --> SRV
REPJS --> SRV
SRV --> DB
```

**Diagram sources**
- [server.js:1-298](file://server.js#L1-L298)
- [main.js:1-134](file://main.js#L1-L134)
- [dashboard.js:1-251](file://dashboard.js#L1-L251)
- [reports.js:1-484](file://reports.js#L1-L484)
- [database.json:1-185](file://database.json#L1-L185)

**Section sources**
- [server.js:1-298](file://server.js#L1-L298)
- [main.js:1-134](file://main.js#L1-L134)
- [dashboard.js:1-251](file://dashboard.js#L1-L251)
- [reports.js:1-484](file://reports.js#L1-L484)
- [database.json:1-185](file://database.json#L1-L185)

## Core Components
- Authentication and Session Management
  - Login endpoint validates credentials against the local database and returns user data including role
  - Client stores the authenticated user in sessionStorage for subsequent requests
- Role Storage and Retrieval
  - Users in the database include a role field ("administrator", "coordinator", "teacher")
  - The client reads the role from sessionStorage to personalize the UI and navigation
- Role-Based Navigation
  - Dashboard page displays a navigation link to Reports for authenticated users
  - Both pages show the current user’s role in the header
- Authorization Checks
  - Pages check for an existing session on load; if absent, they redirect to the login page
  - No explicit server-side role-based authorization is implemented for endpoints

**Section sources**
- [server.js:29-49](file://server.js#L29-L49)
- [main.js:56-77](file://main.js#L56-L77)
- [database.json:58-89](file://database.json#L58-L89)
- [dashboard.js:14-23](file://dashboard.js#L14-L23)
- [reports.js:15-25](file://reports.js#L15-L25)
- [dashboard.html:17](file://dashboard.html#L17)
- [reports.html:17](file://reports.html#L17)

## Architecture Overview
The RBAC architecture is client-centric:
- Authentication occurs on the server; the client receives a user object containing role
- The client persists the user object in sessionStorage
- UI logic reads the role to customize navigation and display
- All API endpoints are public and unauthenticated; there is no server-side enforcement of role-based access

```mermaid
sequenceDiagram
participant U as "User"
participant IDX as "index.html/main.js"
participant SRV as "server.js"
participant DSH as "dashboard.html/dashboard.js"
participant RPT as "reports.html/reports.js"
U->>IDX : Enter credentials
IDX->>SRV : POST /api/login
SRV-->>IDX : {success, user{id, username, role}}
IDX->>IDX : Store user in sessionStorage
IDX->>DSH : Navigate to dashboard
DSH->>DSH : Read role from sessionStorage
DSH->>SRV : Fetch teachers/reports
U->>DSH : Click Reports link
DSH->>RPT : Navigate to reports
RPT->>RPT : Read role from sessionStorage
RPT->>SRV : Fetch reports
```

**Diagram sources**
- [server.js:29-49](file://server.js#L29-L49)
- [main.js:56-77](file://main.js#L56-L77)
- [dashboard.js:14-23](file://dashboard.js#L14-L23)
- [reports.js:15-25](file://reports.js#L15-L25)

## Detailed Component Analysis

### Authentication and Role Assignment
- Login Endpoint
  - Validates username and password against the users collection
  - On success, returns a success flag and the user object including role
- Client-Side Session Handling
  - Stores the returned user object in sessionStorage
  - Restores session on page load for continuity
- Role Determination
  - Roles are stored in the database and returned during login
  - The client displays the role in the header of both dashboard and reports pages

```mermaid
flowchart TD
Start(["Login Request"]) --> Validate["Validate Credentials"]
Validate --> Found{"User Found?"}
Found --> |Yes| ReturnUser["Return User with Role"]
Found --> |No| ReturnError["Return Error"]
ReturnUser --> StoreSession["Store in sessionStorage"]
StoreSession --> Redirect["Redirect to Dashboard"]
```

**Diagram sources**
- [server.js:29-49](file://server.js#L29-L49)
- [main.js:56-77](file://main.js#L56-L77)

**Section sources**
- [server.js:29-49](file://server.js#L29-L49)
- [main.js:56-77](file://main.js#L56-L77)
- [database.json:58-89](file://database.json#L58-L89)

### Role-Based Navigation and Interface Access Patterns
- Dashboard Navigation
  - Displays a "Reports" link in the header; clicking navigates to reports.html
- Reports Navigation
  - Displays a breadcrumb back to dashboard.html
- Role Display
  - Both pages show the current user’s role in the header (e.g., "Welcome, username (role)")
- Session Validation
  - Both pages check for an existing session; if missing, they redirect to index.html

```mermaid
flowchart TD
LoadPage["Page Load"] --> CheckSession["Check sessionStorage for user"]
CheckSession --> HasSession{"Session Exists?"}
HasSession --> |Yes| ShowRole["Display role in header"]
HasSession --> |No| RedirectLogin["Redirect to index.html"]
ShowRole --> RenderUI["Render UI with role-aware links"]
```

**Diagram sources**
- [dashboard.js:14-23](file://dashboard.js#L14-L23)
- [reports.js:15-25](file://reports.js#L15-L25)

**Section sources**
- [dashboard.html:17](file://dashboard.html#L17)
- [reports.html:17](file://reports.html#L17)
- [dashboard.js:14-23](file://dashboard.js#L14-L23)
- [reports.js:15-25](file://reports.js#L15-L25)

### Role Validation Mechanisms and Authorization Checks
- Client-Side Session Validation
  - Both dashboard.js and reports.js check for a saved user in sessionStorage
  - If absent, they alert and redirect to the login page
- No Server-Side Role-Based Authorization
  - All endpoints are public and do not enforce role-based access
  - The server does not inspect the role for authorization decisions

```mermaid
sequenceDiagram
participant D as "dashboard.js"
participant R as "reports.js"
participant S as "sessionStorage"
D->>S : getItem("currentUser")
alt No user
D->>D : Alert + redirect to index.html
else Has user
D->>D : Use role for UI
end
R->>S : getItem("currentUser")
alt No user
R->>R : Alert + redirect to index.html
else Has user
R->>R : Use role for UI
end
```

**Diagram sources**
- [dashboard.js:14-23](file://dashboard.js#L14-L23)
- [reports.js:15-25](file://reports.js#L15-L25)

**Section sources**
- [dashboard.js:14-23](file://dashboard.js#L14-L23)
- [reports.js:15-25](file://reports.js#L15-L25)

### Role-Specific Features and Restrictions
- Current Behavior
  - The UI displays the user’s role in the header
  - There are no role-specific features or restrictions implemented in the client code
  - The server exposes CRUD endpoints for teachers and reports without role checks
- Implications
  - All authenticated users can access the same endpoints
  - There is no segregation of functionality by role

**Section sources**
- [dashboard.html:17](file://dashboard.html#L17)
- [reports.html:17](file://reports.html#L17)
- [server.js:51-139](file://server.js#L51-L139)
- [server.js:141-245](file://server.js#L141-L245)

### Administrative Controls for Managing User Permissions
- Database Model
  - Users include fields: id, username, password, role
  - Roles are stored as strings in the database
- Adding/Modifying Users
  - Administrators can add new users or modify existing ones by editing the database file
  - The server does not expose a dedicated admin endpoint for user management
- Impact
  - Changing a user’s role in the database affects their role in the application after re-login

**Section sources**
- [database.json:58-89](file://database.json#L58-L89)
- [server.js:29-49](file://server.js#L29-L49)

### Extending the Role System and Adding New User Types
- Extend Database Schema
  - Add new roles to the users collection (e.g., "administrator", "coordinator", "teacher")
- Update Client UI
  - Modify UI logic to reflect new roles and their associated permissions
- Enforce Role-Based Authorization
  - Add server-side middleware to validate roles for protected endpoints
  - Implement route guards to restrict access based on role
- Example Extension Points
  - Add an admin panel to manage users and roles
  - Introduce role-specific navigation menus and feature toggles

[No sources needed since this section provides general guidance]

## Dependency Analysis
- Client Dependencies
  - main.js depends on server.js for login and on sessionStorage for persistence
  - dashboard.js and reports.js depend on main.js for session restoration and on server.js for data
- Server Dependencies
  - server.js depends on database.json for data storage
  - server.js exposes endpoints used by both client pages
- Coupling and Cohesion
  - The client code is loosely coupled to the server via REST APIs
  - The server is tightly coupled to the local JSON database

```mermaid
graph LR
MAINJS["main.js"] --> SRV["server.js"]
DASHJS["dashboard.js"] --> SRV
REPJS["reports.js"] --> SRV
SRV --> DB["database.json"]
DASH["dashboard.html"] --> DASHJS
REP["reports.html"] --> REPJS
IDX["index.html"] --> MAINJS
```

**Diagram sources**
- [server.js:1-298](file://server.js#L1-L298)
- [main.js:1-134](file://main.js#L1-L134)
- [dashboard.js:1-251](file://dashboard.js#L1-L251)
- [reports.js:1-484](file://reports.js#L1-L484)
- [database.json:1-185](file://database.json#L1-L185)

**Section sources**
- [server.js:1-298](file://server.js#L1-L298)
- [main.js:1-134](file://main.js#L1-L134)
- [dashboard.js:1-251](file://dashboard.js#L1-L251)
- [reports.js:1-484](file://reports.js#L1-L484)
- [database.json:1-185](file://database.json#L1-L185)

## Performance Considerations
- Local Database I/O
  - All reads/writes go through synchronous file operations; consider asynchronous alternatives for scalability
- Client-Side Persistence
  - Using sessionStorage avoids server round-trips for session data but does not persist across browser sessions
- Endpoint Efficiency
  - Endpoints are straightforward; consider pagination for large datasets and caching strategies

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Login Issues
  - Ensure username and password match entries in the database
  - Verify the server is running on the expected port
- Session Problems
  - If redirected to the login page unexpectedly, clear sessionStorage or reload the page
- Navigation Errors
  - If the Reports link does not appear, confirm the user is authenticated and the page is loaded correctly
- Database Integrity
  - If data appears inconsistent, verify the database file and ensure no concurrent writes occur

**Section sources**
- [server.js:29-49](file://server.js#L29-L49)
- [main.js:56-77](file://main.js#L56-L77)
- [dashboard.js:14-23](file://dashboard.js#L14-L23)
- [reports.js:15-25](file://reports.js#L15-L25)

## Conclusion
The current RBAC implementation is minimalistic and client-centric:
- Roles are stored in the database and returned during login
- The client persists the user object and uses it to personalize the UI
- Navigation includes a role-aware header and a link between dashboard and reports
- No server-side role-based authorization is implemented; all endpoints are public

To strengthen the system, introduce server-side role checks, implement admin endpoints for user management, and add role-specific UI features and restrictions.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Role Definitions and Permissions Matrix
- Administrator
  - Current behavior: role displayed in UI; no additional restrictions or features
- Coordinator
  - Current behavior: role displayed in UI; no additional restrictions or features
- Teacher
  - Current behavior: role displayed in UI; no additional restrictions or features

[No sources needed since this section provides general guidance]

### Database Schema Snapshot
- Users
  - Fields: id, username, password, role
- Teachers
  - Fields: id, name, email, specialization, phone, school, qualification
- Reports
  - Fields: id, month, year, teacherId, teacherName, pregnanciesRecorded, careerVocationalGuidanceHeld, socialGuidanceHeld, personalGuidanceHeld, educationalGuidanceHeld, createdDate

**Section sources**
- [database.json:1-185](file://database.json#L1-L185)