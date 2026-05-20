# Authentication API Endpoints

<cite>
**Referenced Files in This Document**
- [server.js](file://server.js)
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [index.html](file://index.html)
- [dashboard.html](file://dashboard.html)
- [database.json](file://database.json)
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
This document provides comprehensive API documentation for the authentication system endpoints, focusing on the login endpoint. It explains the HTTP method, request/response schemas, validation rules, error responses, authentication logic, and security considerations. It also includes client-side integration patterns, diagrams, and best practices for secure authentication.

## Project Structure
The project is a small Express-based backend with a static frontend. The authentication flow spans the server’s login endpoint and the client-side login form and dashboard.

```mermaid
graph TB
subgraph "Client"
IDX["index.html<br/>Login Form"]
MAINJS["main.js<br/>Login Handler"]
DASHHTML["dashboard.html<br/>Protected Page"]
DASHJS["dashboard.js<br/>Session Guard"]
end
subgraph "Server"
SRV["server.js<br/>Express App"]
DB["database.json<br/>Users & Data"]
end
IDX --> MAINJS
MAINJS --> SRV
SRV --> DB
SRV --> DASHJS
DASHJS --> DASHHTML
```

**Diagram sources**
- [server.js:1-300](file://server.js#L1-L300)
- [main.js:1-134](file://main.js#L1-L134)
- [dashboard.js:1-251](file://dashboard.js#L1-L251)
- [index.html:1-38](file://index.html#L1-L38)
- [dashboard.html:1-158](file://dashboard.html#L1-L158)
- [database.json:1-185](file://database.json#L1-L185)

**Section sources**
- [server.js:1-300](file://server.js#L1-L300)
- [main.js:1-134](file://main.js#L1-L134)
- [dashboard.js:1-251](file://dashboard.js#L1-L251)
- [index.html:1-38](file://index.html#L1-L38)
- [dashboard.html:1-158](file://dashboard.html#L1-L158)
- [database.json:1-185](file://database.json#L1-L185)

## Core Components
- Authentication endpoint: POST /api/login
- Request schema: username, password
- Response schema: success flag, message, user object (id, username, role)
- Session storage: browser sessionStorage for user identity
- Validation: client-side and server-side checks

**Section sources**
- [server.js:29-49](file://server.js#L29-L49)
- [main.js:12-77](file://main.js#L12-L77)
- [dashboard.js:14-23](file://dashboard.js#L14-L23)

## Architecture Overview
The authentication flow involves the client sending credentials to the server, which validates them against the in-memory database and responds with a success flag and user data. On success, the client stores the user in sessionStorage and navigates to the protected dashboard.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Client as "main.js"
participant Server as "server.js"
participant DB as "database.json"
Browser->>Client : Submit login form
Client->>Server : POST /api/login {username,password}
Server->>DB : Read users
Server->>Server : Validate credentials
alt Valid credentials
Server-->>Client : 200 OK {success : true,user}
Client->>Client : Store user in sessionStorage
Client->>Browser : Redirect to dashboard.html
else Invalid credentials
Server-->>Client : 401 Unauthorized {success : false,message}
Client->>Browser : Show error message
end
```

**Diagram sources**
- [server.js:29-49](file://server.js#L29-L49)
- [main.js:12-77](file://main.js#L12-L77)
- [database.json:58-88](file://database.json#L58-L88)

## Detailed Component Analysis

### Login Endpoint: POST /api/login
- Purpose: Authenticate a user by validating username and password against the database.
- Request body:
  - username: string, required
  - password: string, required
- Response body:
  - success: boolean
  - message: string
  - user: object (on success)
    - id: integer
    - username: string
    - role: string

Validation rules:
- Both username and password must be present; otherwise, return 400 with a message indicating missing fields.
- On successful match, return 200 with success true and user data.
- On mismatch, return 401 with a message indicating invalid credentials.

Security considerations:
- Credentials are compared in plaintext against stored values. This is insecure and should be replaced with hashed passwords and secure token generation.

Example request payload:
{
  "username": "admin",
  "password": "admin123"
}

Example success response:
{
  "success": true,
  "message": "Login successful",
  "user": {
    "id": 1,
    "username": "admin",
    "role": "administrator"
  }
}

Example error response (invalid credentials):
{
  "success": false,
  "message": "Invalid username or password"
}

Example error response (missing fields):
{
  "success": false,
  "message": "Username and password required"
}

**Section sources**
- [server.js:29-49](file://server.js#L29-L49)
- [database.json:58-88](file://database.json#L58-L88)

### Client-Side Login Flow (main.js)
- Captures form submission, validates inputs, and sends a POST request to /api/login.
- Stores the returned user object in sessionStorage upon success.
- Redirects to dashboard.html on successful login.
- Provides basic client-side validation for field lengths.

Integration patterns:
- Use fetch with JSON body and Content-Type header.
- Handle 200 vs non-200 responses appropriately.
- Persist user session using sessionStorage or a similar mechanism.

**Section sources**
- [main.js:12-77](file://main.js#L12-L77)

### Protected Dashboard Access (dashboard.js)
- Checks for a saved user in sessionStorage on page load.
- Redirects to index.html if no session is found.
- Displays user information and provides logout functionality.

**Section sources**
- [dashboard.js:14-23](file://dashboard.js#L14-L23)
- [dashboard.js:232-237](file://dashboard.js#L232-L237)

### Database Model (database.json)
- Users collection contains username, password, and role fields.
- The login endpoint compares incoming credentials directly with stored values.

```mermaid
erDiagram
USERS {
int id PK
string username
string password
string role
}
```

**Diagram sources**
- [database.json:58-88](file://database.json#L58-L88)

**Section sources**
- [database.json:58-88](file://database.json#L58-L88)

### Authentication Logic Flow
```mermaid
flowchart TD
Start(["Login Request"]) --> ValidateReq["Validate presence of username and password"]
ValidateReq --> HasBoth{"Both fields present?"}
HasBoth --> |No| Return400["Return 400 with missing fields message"]
HasBoth --> |Yes| ReadDB["Read users from database.json"]
ReadDB --> Match{"Match found?"}
Match --> |Yes| ReturnSuccess["Return 200 with success=true and user"]
Match --> |No| Return401["Return 401 with invalid credentials message"]
```

**Diagram sources**
- [server.js:29-49](file://server.js#L29-L49)
- [database.json:58-88](file://database.json#L58-L88)

## Dependency Analysis
- server.js depends on Express middleware and filesystem for database reads/writes.
- main.js depends on DOM APIs and fetch to communicate with server.js.
- dashboard.js depends on sessionStorage and DOM APIs to manage session state.

```mermaid
graph LR
MAINJS["main.js"] --> SRV["server.js"]
DASHJS["dashboard.js"] --> SRV
SRV --> DB["database.json"]
```

**Diagram sources**
- [server.js:1-300](file://server.js#L1-L300)
- [main.js:1-134](file://main.js#L1-L134)
- [dashboard.js:1-251](file://dashboard.js#L1-L251)
- [database.json:1-185](file://database.json#L1-L185)

**Section sources**
- [server.js:1-300](file://server.js#L1-L300)
- [main.js:1-134](file://main.js#L1-L134)
- [dashboard.js:1-251](file://dashboard.js#L1-L251)
- [database.json:1-185](file://database.json#L1-L185)

## Performance Considerations
- Current implementation performs synchronous file I/O for each request, which is inefficient for production.
- Recommendations:
  - Replace synchronous fs operations with asynchronous ones.
  - Introduce caching for frequently accessed data.
  - Use a proper database engine and connection pooling.
  - Implement rate limiting and brute force protection.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- 400 Bad Request: Ensure both username and password are provided in the request body.
- 401 Unauthorized: Verify credentials match entries in database.json.
- Network errors: Confirm the server is running on the expected port and reachable.
- Session not persisting: Check that sessionStorage is enabled and not cleared by the browser.

**Section sources**
- [server.js:29-49](file://server.js#L29-L49)
- [main.js:70-76](file://main.js#L70-L76)
- [dashboard.js:14-23](file://dashboard.js#L14-L23)

## Conclusion
The authentication system currently provides a minimal login flow with basic validation and session persistence. While functional for development, it lacks security measures such as password hashing, secure tokens, rate limiting, and robust error handling suitable for production. Upgrading to industry-standard practices is strongly recommended.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### API Definition: POST /api/login
- Method: POST
- URL: http://localhost:3000/api/login
- Headers:
  - Content-Type: application/json
- Request body:
  - username: string, required
  - password: string, required
- Success response (200):
  - body: { success: true, message: string, user: { id: integer, username: string, role: string } }
- Error responses:
  - 400 Bad Request: { success: false, message: string } when fields are missing
  - 401 Unauthorized: { success: false, message: string } when credentials are invalid

**Section sources**
- [server.js:29-49](file://server.js#L29-L49)

### Security Best Practices
- Hash passwords using bcrypt or a similar algorithm before storing.
- Issue short-lived JWTs or session tokens instead of returning raw user objects.
- Implement rate limiting and account lockout after failed attempts.
- Add CSRF protection and secure, HttpOnly cookies for sessions.
- Enforce HTTPS in production environments.
- Sanitize and validate all inputs rigorously.

[No sources needed since this section provides general guidance]