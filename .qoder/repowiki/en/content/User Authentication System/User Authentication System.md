# User Authentication System

<cite>
**Referenced Files in This Document**
- [index.html](file://index.html)
- [main.js](file://main.js)
- [server.js](file://server.js)
- [database.json](file://database.json)
- [dashboard.html](file://dashboard.html)
- [dashboard.js](file://dashboard.js)
- [reports.html](file://reports.html)
- [reports.js](file://reports.js)
- [main.css](file://main.css)
- [dashboard.css](file://dashboard.css)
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
This document describes the user authentication system for the Western Province Guidance Database. It covers the login interface with real-time input validation, session-based authentication using browser storage, role-based access control (Administrator, Coordinator, Teacher), the authentication API endpoint, password security considerations, session timeout handling, user registration and account management workflows, and troubleshooting guidance. The system is a client-server application with a static HTML/JavaScript frontend and an Express-based backend.

## Project Structure
The application consists of:
- Frontend pages: login page, dashboard, and reports page
- Client-side scripts handling form validation, API communication, and session management
- Backend server exposing REST endpoints and serving static assets
- Local JSON database containing users, teachers, and reports

```mermaid
graph TB
subgraph "Browser"
IDX["index.html<br/>Login Form"]
DASH["dashboard.html<br/>Dashboard UI"]
REP["reports.html<br/>Reports UI"]
JSMAIN["main.js<br/>Login + Real-time Validation"]
JSDASH["dashboard.js<br/>Dashboard + Session Check"]
JSREP["reports.js<br/>Reports + Session Check"]
CSS1["main.css"]
CSS2["dashboard.css"]
end
subgraph "Server"
SRV["server.js<br/>Express Server"]
DB["database.json<br/>Local JSON DB"]
end
IDX --> JSMAIN
DASH --> JSDASH
REP --> JSREP
JSMAIN --> SRV
JSDASH --> SRV
JSREP --> SRV
SRV --> DB
SRV --> IDX
SRV --> DASH
SRV --> REP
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
- [package.json](file://package.json)
- [server.js](file://server.js)

## Core Components
- Login interface and real-time validation: Implemented in the login page and client script with immediate visual feedback and pre-submission checks.
- Session management: Uses browser sessionStorage to persist the authenticated user across page reloads.
- Role-based access control: The stored user object includes a role field; the dashboard and reports pages enforce session presence.
- Authentication API: A single endpoint handles login requests and returns user identity upon success.
- Data persistence: Users, teachers, and reports are stored in a local JSON file.

**Section sources**
- [index.html](file://index.html)
- [main.js](file://main.js)
- [server.js](file://server.js)
- [database.json](file://database.json)
- [dashboard.html](file://dashboard.html)
- [dashboard.js](file://dashboard.js)
- [reports.html](file://reports.html)
- [reports.js](file://reports.js)

## Architecture Overview
The authentication flow is a client-server interaction:
- The client validates inputs locally, then posts credentials to the server.
- The server authenticates against the local database and returns a success payload with user identity.
- On success, the client stores the user in sessionStorage and redirects to the dashboard.

```mermaid
sequenceDiagram
participant U as "User"
participant L as "Login Page (index.html)"
participant C as "Client Script (main.js)"
participant S as "Server (server.js)"
participant D as "Dashboard (dashboard.html)"
U->>L : "Open login page"
L->>C : "Render form + attach listeners"
U->>C : "Fill username/password"
C->>C : "Real-time validation"
U->>C : "Click Submit"
C->>S : "POST /api/login {username,password}"
S-->>C : "{success,user{id,username,role}}"
alt "Success"
C->>C : "Store user in sessionStorage"
C->>D : "Redirect to dashboard"
D->>D : "checkUserSession()"
else "Failure"
C-->>U : "Show error message"
end
```

**Diagram sources**
- [index.html](file://index.html)
- [main.js](file://main.js)
- [server.js](file://server.js)
- [dashboard.html](file://dashboard.html)
- [dashboard.js](file://dashboard.js)

## Detailed Component Analysis

### Login Interface and Real-time Validation
- The login form collects username and password and prevents submission if either field is empty.
- Real-time validation updates input borders based on length thresholds:
  - Username must be at least 3 characters.
  - Password must be at least 6 characters.
- On successful login, the client stores the user object in sessionStorage and redirects to the dashboard.

```mermaid
flowchart TD
Start(["Form Submit"]) --> Validate["Validate Fields<br/>- Non-empty<br/>- Username ≥ 3<br/>- Password ≥ 6"]
Validate --> Valid{"Valid?"}
Valid --> |No| Alert["Alert user and focus invalid input"]
Valid --> |Yes| Post["Fetch POST /api/login"]
Post --> Resp{"Response success?"}
Resp --> |Yes| Store["sessionStorage.setItem('currentUser', user)"]
Store --> Redirect["Redirect to dashboard.html"]
Resp --> |No| Error["Alert failure message"]
Alert --> End(["End"])
Error --> End
Redirect --> End
```

**Diagram sources**
- [main.js](file://main.js)
- [index.html](file://index.html)

**Section sources**
- [index.html](file://index.html)
- [main.js](file://main.js)

### Session-based Authentication and Storage
- On page load, the client attempts to restore a user from sessionStorage.
- The dashboard and reports pages enforce session presence; if absent, they redirect to the login page.

```mermaid
sequenceDiagram
participant B as "Browser Tab"
participant Dash as "dashboard.js"
participant Rep as "reports.js"
B->>Dash : "DOMContentLoaded"
Dash->>Dash : "checkUserSession()"
Dash->>Dash : "Restore from sessionStorage"
alt "No session"
Dash-->>B : "Redirect to index.html"
else "Session exists"
Dash-->>B : "Proceed to dashboard"
end
B->>Rep : "DOMContentLoaded"
Rep->>Rep : "checkUserSession()"
Rep->>Rep : "Restore from sessionStorage"
alt "No session"
Rep-->>B : "Redirect to index.html"
else "Session exists"
Rep-->>B : "Proceed to reports"
end
```

**Diagram sources**
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)

**Section sources**
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)

### Role-based Access Control
- The database defines three roles: administrator, coordinator, and teacher.
- The client stores the role with the user object and displays it in the header.
- No explicit route-level guards are implemented in the frontend; access is controlled by requiring a valid session.

```mermaid
classDiagram
class User {
+number id
+string username
+string role
}
class Session {
+User currentUser
+restore() User
+logout() void
}
class Dashboard {
+checkUserSession() void
+renderHeader() void
}
class Reports {
+checkUserSession() void
+renderHeader() void
}
Session --> User : "stores"
Dashboard --> Session : "uses"
Reports --> Session : "uses"
```

**Diagram sources**
- [database.json](file://database.json)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)

**Section sources**
- [database.json](file://database.json)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)

### Authentication API Endpoint: POST /api/login
- Request body: JSON with username and password.
- Validation:
  - Rejects missing fields with a 400 error.
  - On success, returns a success payload with user identity (id, username, role).
  - On failure, returns a 401 error with a message.
- Response schema:
  - Success: { success: true, message: string, user: { id, username, role } }
  - Failure: { success: false, message: string }

```mermaid
sequenceDiagram
participant C as "Client (main.js)"
participant S as "Server (server.js)"
participant DB as "database.json"
C->>S : "POST /api/login {username,password}"
S->>S : "Validate presence"
alt "Missing fields"
S-->>C : "400 Bad Request {success : false,message}"
else "Fields present"
S->>DB : "Find user by username and password"
alt "Match found"
S-->>C : "200 OK {success : true,message,user{id,username,role}}"
else "No match"
S-->>C : "401 Unauthorized {success : false,message}"
end
end
```

**Diagram sources**
- [server.js](file://server.js)
- [database.json](file://database.json)
- [main.js](file://main.js)

**Section sources**
- [server.js](file://server.js)
- [database.json](file://database.json)

### Password Security Considerations
- Current implementation:
  - Credentials are transmitted as plaintext over HTTP.
  - Passwords are stored in plaintext in the database.
  - No hashing, salting, or HTTPS enforcement.
- Security risks:
  - Credentials interception on network.
  - Database compromise exposes plaintext passwords.
  - No rate limiting or account lockout.
- Recommendations:
  - Enforce HTTPS in production.
  - Hash passwords with a strong algorithm (bcrypt) and store only hashes.
  - Implement rate limiting and account lockout after failed attempts.
  - Use secure, HttpOnly cookies for session tokens in a production deployment.

**Section sources**
- [server.js](file://server.js)
- [database.json](file://database.json)

### Session Timeout Handling
- The current implementation does not implement server-side session expiration or client-side timeout.
- Practical behavior:
  - Session persists until the tab is closed or the user logs out.
  - No automatic logout after inactivity.
- Recommendation:
  - Add server-side session TTL and client-side heartbeat to keep sessions alive or trigger logout after idle threshold.

**Section sources**
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)

### User Registration and Account Management Workflows
- Registration:
  - The current frontend does not expose a registration form.
  - Administrators can add users by editing the database file directly.
- Account management:
  - The system does not provide a dedicated user management interface.
  - Administrators can manage users by updating the database file.
- Teacher management:
  - The dashboard allows adding, editing, and deleting teachers via API endpoints exposed by the server.

```mermaid
flowchart TD
Admin["Administrator"] --> DBEdit["Edit database.json"]
DBEdit --> Users["Add/Modify users"]
Users --> Login["Login via /api/login"]
Login --> Dashboard["Dashboard Access"]
Dashboard --> Teachers["Manage Teachers via /api/teachers"]
```

**Diagram sources**
- [database.json](file://database.json)
- [server.js](file://server.js)
- [dashboard.js](file://dashboard.js)

**Section sources**
- [database.json](file://database.json)
- [server.js](file://server.js)
- [dashboard.js](file://dashboard.js)

### Additional Pages and Authentication
- Reports page:
  - Mirrors the dashboard’s session enforcement; requires a valid session to access.
  - Provides reporting and analytics features.

**Section sources**
- [reports.html](file://reports.html)
- [reports.js](file://reports.js)

## Dependency Analysis
- Client-side dependencies:
  - main.js depends on the login form and communicates with the server.
  - dashboard.js and reports.js depend on sessionStorage and the server API.
- Server-side dependencies:
  - server.js depends on Express, CORS, body-parser, and the local database file.
- External libraries:
  - Express, CORS, body-parser, and development tool nodemon.

```mermaid
graph LR
MAINJS["main.js"] --> SERVER["server.js"]
DASHJS["dashboard.js"] --> SERVER
REPJS["reports.js"] --> SERVER
SERVER --> DB["database.json"]
SERVER --> EX["Express"]
SERVER --> CORS["CORS"]
SERVER --> BP["body-parser"]
```

**Diagram sources**
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

**Section sources**
- [package.json](file://package.json)
- [server.js](file://server.js)

## Performance Considerations
- Network:
  - The login request is lightweight; ensure the server runs locally or on a fast network.
- Database:
  - Reads and writes are synchronous file operations; suitable for small datasets.
- UI:
  - Real-time validation avoids unnecessary server calls.
  - Redirects are immediate after successful login.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Login fails immediately:
  - Ensure both username and password are filled and meet minimum length requirements.
  - Verify the server is running on the expected port.
- Login succeeds but redirect does not occur:
  - Confirm sessionStorage is enabled in the browser.
  - Check that the dashboard page loads without errors.
- Redirects to login unexpectedly:
  - Session may have been cleared; log in again.
  - Ensure the browser tab remains open; sessionStorage persists per tab.
- Role not reflected:
  - Confirm the database contains a valid role for the user.
- Reports or dashboard show “Please log in first”:
  - Clear sessionStorage or log out and log back in.
- Server errors:
  - Ensure the server is started and reachable.
  - Verify the database file is intact and readable.

**Section sources**
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

## Conclusion
The authentication system provides a functional login flow with real-time validation and basic session management using sessionStorage. Role-based access is represented by the stored user role, though enforcement relies on session presence rather than route-level guards. The current implementation prioritizes simplicity and ease of setup but lacks modern security practices such as HTTPS, hashed passwords, and robust session controls. Administrators can manage users by editing the database file, while teacher management is exposed via API endpoints.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### API Reference: POST /api/login
- Purpose: Authenticate a user.
- Method: POST
- Headers: Content-Type: application/json
- Request body:
  - username: string (required)
  - password: string (required)
- Success response (200):
  - { success: true, message: string, user: { id: number, username: string, role: string } }
- Error responses:
  - 400 Bad Request: { success: false, message: string } (missing fields)
  - 401 Unauthorized: { success: false, message: string } (invalid credentials)

**Section sources**
- [server.js](file://server.js)

### Data Model: Users
- Fields:
  - id: number
  - username: string
  - password: string
  - role: string (administrator, coordinator, teacher)

**Section sources**
- [database.json](file://database.json)

### Data Model: Teachers
- Fields:
  - id: number
  - name: string
  - email: string
  - specialization: string
  - phone: string
  - school: string
  - qualification: string

**Section sources**
- [database.json](file://database.json)

### Data Model: Reports
- Fields:
  - id: number
  - month: string
  - year: number
  - teacherId: number
  - teacherName: string
  - pregnanciesRecorded: { grade10: number, grade11: number, grade12: number }
  - counsellingSessionsHeld: number
  - counsellingAttendance: { boys: number, girls: number }
  - careerTalksHeld: number
  - careerTalksAttendance: { boys: number, girls: number }
  - socialGuidanceHeld: number
  - socialGuidanceAttendance: { boys: number, girls: number }
  - personalGuidanceHeld: number
  - personalGuidanceAttendance: { boys: number, girls: number }
  - educationalGuidanceHeld: number
  - educationalGuidanceAttendance: { boys: number, girls: number }
  - createdDate: string

**Section sources**
- [database.json](file://database.json)