# Session Management

<cite>
**Referenced Files in This Document**
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)
- [index.html](file://index.html)
- [dashboard.html](file://dashboard.html)
- [reports.html](file://reports.html)
- [server.js](file://server.js)
- [database.json](file://database.json)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Security Considerations](#security-considerations)
9. [Troubleshooting Guide](#troubleshooting-guide)
10. [Conclusion](#conclusion)

## Introduction
This document explains the session management system used for authentication in the Guidance Teachers Database application. It focuses on how user sessions are created upon successful login, persisted client-side using sessionStorage, and restored across page loads. It also documents the currentUser global state, logout and cleanup procedures, and addresses security considerations and troubleshooting guidance.

## Project Structure
The application consists of:
- A static login page (HTML + JS) that authenticates users against a local Express server
- Two authenticated pages (Dashboard and Reports) that check for an existing session and display protected content
- A server that serves static assets and exposes REST endpoints for data operations
- A JSON-based database file containing users, teachers, and reports

```mermaid
graph TB
subgraph "Browser"
IDX["index.html<br/>Login Page"]
DASH["dashboard.html<br/>Dashboard"]
REP["reports.html<br/>Reports"]
MAINJS["main.js<br/>Login & Session Init"]
DASHJS["dashboard.js<br/>Session Check & UI"]
REPJS["reports.js<br/>Session Check & UI"]
end
subgraph "Server"
SRV["server.js<br/>Express Server"]
DB["database.json<br/>JSON DB"]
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
- Global currentUser variable scoped to each page’s module (main.js, dashboard.js, reports.js)
- Session persistence using sessionStorage under the key "currentUser"
- Session restoration on page load
- Logout that removes the session and redirects to the login page

Key behaviors:
- On login success, the client stores the user object in sessionStorage and navigates to the dashboard
- On subsequent page loads, each authenticated page checks sessionStorage for the presence of a saved user and updates the UI accordingly
- Logout removes the session and redirects to the login page

**Section sources**
- [main.js:52-58](file://main.js#L52-L58)
- [dashboard.js:14-23](file://dashboard.js#L14-L23)
- [reports.js:15-25](file://reports.js#L15-L25)
- [dashboard.js:231-237](file://dashboard.js#L231-L237)
- [reports.js:377-383](file://reports.js#L377-L383)

## Architecture Overview
The session lifecycle spans client and server interactions:

```mermaid
sequenceDiagram
participant U as "User"
participant L as "Login Page (index.html)"
participant M as "main.js"
participant S as "server.js"
participant D as "dashboard.html"
participant DJ as "dashboard.js"
participant R as "reports.html"
participant RJ as "reports.js"
U->>L : Enter credentials
L->>M : Submit form
M->>S : POST /api/login {username,password}
S-->>M : {success,user}
alt success
M->>M : set currentUser
M->>M : sessionStorage.setItem("currentUser", JSON.stringify(user))
M->>D : redirect to dashboard
D->>DJ : DOMContentLoaded
DJ->>DJ : checkUserSession()
DJ->>DJ : restore currentUser from sessionStorage
DJ->>U : render dashboard UI
else failure
M-->>U : show error
end
U->>D : Navigate to Reports
D->>RJ : DOMContentLoaded
RJ->>RJ : checkUserSession()
RJ->>U : render reports UI
U->>D : Click Logout
D->>DJ : logout()
DJ->>DJ : removeItem("currentUser")
DJ->>L : redirect to index.html
```

**Diagram sources**
- [main.js:42-77](file://main.js#L42-L77)
- [server.js:29-49](file://server.js#L29-L49)
- [dashboard.js:7-23](file://dashboard.js#L7-L23)
- [reports.js:8-25](file://reports.js#L8-L25)
- [dashboard.js:231-237](file://dashboard.js#L231-L237)
- [reports.js:377-383](file://reports.js#L377-L383)

## Detailed Component Analysis

### Login and Session Creation (main.js)
- Validates input fields and credentials length
- Sends a POST request to the server’s login endpoint
- On success, sets the currentUser variable and persists it to sessionStorage
- Redirects to the dashboard after a short delay

```mermaid
flowchart TD
Start(["Form Submit"]) --> Validate["Validate Inputs"]
Validate --> Valid{"Valid?"}
Valid -- No --> ShowError["Show Error Message"]
Valid -- Yes --> CallAPI["POST /api/login"]
CallAPI --> APISuccess{"API Success?"}
APISuccess -- No --> ShowLoginError["Show Login Error"]
APISuccess -- Yes --> SaveSession["Set currentUser<br/>Store in sessionStorage"]
SaveSession --> Redirect["Redirect to dashboard.html"]
ShowError --> End(["End"])
ShowLoginError --> End
Redirect --> End
```

**Diagram sources**
- [main.js:12-77](file://main.js#L12-L77)
- [server.js:29-49](file://server.js#L29-L49)

**Section sources**
- [main.js:12-77](file://main.js#L12-L77)
- [server.js:29-49](file://server.js#L29-L49)

### Session Restoration on Page Load (dashboard.js, reports.js)
- On DOMContentLoaded, each authenticated page calls a session check function
- Reads the "currentUser" item from sessionStorage
- If absent, alerts the user and redirects to the login page
- If present, parses the JSON and assigns it to the local currentUser variable
- Updates the header UI with the current user’s name and role

```mermaid
flowchart TD
PageLoad["Page Load"] --> CheckStorage["Get 'currentUser' from sessionStorage"]
CheckStorage --> HasUser{"User exists?"}
HasUser -- No --> AlertRedirect["Alert + Redirect to index.html"]
HasUser -- Yes --> ParseUser["Parse JSON to currentUser"]
ParseUser --> UpdateUI["Update header with username and role"]
UpdateUI --> Ready["Ready"]
AlertRedirect --> End(["End"])
Ready --> End
```

**Diagram sources**
- [dashboard.js:7-23](file://dashboard.js#L7-L23)
- [reports.js:8-25](file://reports.js#L8-L25)

**Section sources**
- [dashboard.js:14-23](file://dashboard.js#L14-L23)
- [reports.js:15-25](file://reports.js#L15-L25)

### Global State and Scope (currentUser)
- Each page maintains its own currentUser variable scoped to that module
- The server returns a minimal user object with id, username, and role
- The client does not rely on the server for user identity after login; it uses the locally stored copy

Implications:
- currentUser is not shared across tabs or windows
- If a user opens multiple tabs, each tab maintains its own session state
- There is no centralized state manager; each page independently manages its currentUser

**Section sources**
- [main.js:3](file://main.js#L3)
- [dashboard.js:2](file://dashboard.js#L2)
- [reports.js:2](file://reports.js#L2)
- [server.js:44](file://server.js#L44)

### Logout and Cleanup (dashboard.js, reports.js)
- Both pages expose a logout function
- On confirmation, removes the "currentUser" item from sessionStorage
- Redirects the user to the login page

```mermaid
sequenceDiagram
participant U as "User"
participant P as "Authenticated Page"
participant J as "Page JS"
U->>P : Click Logout
P->>J : logout()
J->>J : confirm()
J->>J : sessionStorage.removeItem("currentUser")
J->>P : window.location.href = "index.html"
```

**Diagram sources**
- [dashboard.js:231-237](file://dashboard.js#L231-L237)
- [reports.js:377-383](file://reports.js#L377-L383)

**Section sources**
- [dashboard.js:231-237](file://dashboard.js#L231-L237)
- [reports.js:377-383](file://reports.js#L377-L383)

### Data Access and Authentication Flow
- Authenticated pages fetch data from the server using the same base URL
- The server reads from the JSON database file and returns structured responses
- The client does not transmit session tokens; authentication relies solely on the presence of the "currentUser" item

```mermaid
graph LR
C["Client Pages<br/>dashboard.js / reports.js"] --> API["/api/* Endpoints"]
API --> DB["database.json"]
API --> SRV["server.js"]
```

**Diagram sources**
- [dashboard.js:26-40](file://dashboard.js#L26-L40)
- [reports.js:63-76](file://reports.js#L63-L76)
- [server.js:51-149](file://server.js#L51-L149)
- [database.json](file://database.json)

**Section sources**
- [dashboard.js:26-40](file://dashboard.js#L26-L40)
- [reports.js:63-76](file://reports.js#L63-L76)
- [server.js:51-149](file://server.js#L51-L149)
- [database.json](file://database.json)

## Dependency Analysis
- main.js depends on the server’s /api/login endpoint and sessionStorage APIs
- dashboard.js and reports.js depend on:
  - sessionStorage APIs for session restoration
  - server endpoints for data operations
  - DOMContentLoaded events for initialization
- server.js depends on the filesystem for database.json and exposes REST endpoints

```mermaid
graph TB
MAIN["main.js"] --> SRV["server.js"]
DASH["dashboard.js"] --> SRV
REP["reports.js"] --> SRV
SRV --> DB["database.json"]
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
- Session restoration is O(1) due to sessionStorage access
- Data fetching is asynchronous and may introduce latency; consider caching strategies if needed
- Avoid unnecessary re-renders by checking if data has changed before updating the DOM

## Security Considerations
- Client-side session storage risks:
  - sessionStorage is scoped to the originating page and tab; still, sensitive data should not be stored in plaintext
  - Cross-site scripting (XSS) can read sessionStorage if scripts are injected
  - Session fixation is mitigated because the server does not issue tokens; however, the stored user object could be abused if XSS occurs
- Recommendations:
  - Sanitize and validate all inputs on the server
  - Implement CSP headers to reduce XSS risk
  - Consider HTTPS to prevent man-in-the-middle attacks
  - Avoid storing sensitive fields in sessionStorage
  - Add CSRF protection if forms are submitted cross-origin
  - Implement server-side rate limiting for login attempts
  - Rotate secrets and enforce strong passwords

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Cannot access authenticated pages:
  - Cause: No "currentUser" in sessionStorage
  - Resolution: Log in again; ensure the login request succeeds and sessionStorage is populated
  - Related code: [dashboard.js:14-23](file://dashboard.js#L14-L23), [reports.js:15-25](file://reports.js#L15-L25)

- Login fails:
  - Cause: Invalid credentials or server unreachable
  - Resolution: Verify username/password; ensure the server is running on localhost:3000
  - Related code: [main.js:42-77](file://main.js#L42-L77), [server.js:29-49](file://server.js#L29-L49)

- Session not restored on reload:
  - Cause: sessionStorage cleared or blocked
  - Resolution: Check browser privacy settings; clear site data if corrupted; ensure JavaScript is enabled
  - Related code: [main.js:101-108](file://main.js#L101-L108)

- Logout does not work:
  - Cause: Confirmation dialog canceled or sessionStorage removal failed
  - Resolution: Confirm logout; verify sessionStorage.removeItem executed; check browser console for errors
  - Related code: [dashboard.js:231-237](file://dashboard.js#L231-L237), [reports.js:377-383](file://reports.js#L377-L383)

- Data not loading:
  - Cause: Server not running or database file missing
  - Resolution: Start the server; verify database.json exists and is readable
  - Related code: [server.js:295-299](file://server.js#L295-L299), [database.json](file://database.json)

Browser storage limitations:
- sessionStorage is per-origin and per-tab; data is cleared on tab close
- Storage capacity varies by browser; avoid storing large payloads
- If storage is full, setItem may throw; handle exceptions gracefully

**Section sources**
- [dashboard.js:14-23](file://dashboard.js#L14-L23)
- [reports.js:15-25](file://reports.js#L15-L25)
- [main.js:42-77](file://main.js#L42-L77)
- [server.js:29-49](file://server.js#L29-L49)
- [dashboard.js:231-237](file://dashboard.js#L231-L237)
- [reports.js:377-383](file://reports.js#L377-L383)
- [main.js:101-108](file://main.js#L101-L108)
- [server.js:295-299](file://server.js#L295-L299)
- [database.json](file://database.json)

## Conclusion
The session management system uses a simple, client-side approach with sessionStorage to persist the current user across page loads. It is straightforward and functional for development and small deployments but lacks advanced protections such as secure tokens, CSRF safeguards, and centralized state management. For production, consider adding server-side session management, token-based authentication, and robust security measures.