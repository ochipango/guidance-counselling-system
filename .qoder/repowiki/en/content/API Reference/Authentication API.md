# Authentication API

<cite>
**Referenced Files in This Document**
- [server.js](file://server.js)
- [main.js](file://main.js)
- [database.json](file://database.json)
- [package.json](file://package.json)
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
This document provides comprehensive API documentation for the authentication endpoint, focusing on the POST /api/login operation. It covers request/response schemas, validation rules, HTTP status codes, authentication flow, session management, and security best practices. The system uses a simple in-memory JSON-based database and stores user sessions in browser storage.

## Project Structure
The authentication system spans a small Express.js backend and a basic HTML/JavaScript frontend. The backend exposes a single login endpoint and serves static assets for the frontend.

```mermaid
graph TB
subgraph "Server"
S["Express Server<br/>server.js"]
D["Database File<br/>database.json"]
end
subgraph "Client"
F["Frontend HTML<br/>index.html"]
JS["Client Script<br/>main.js"]
end
F --> JS
JS --> S
S --> D
```

**Diagram sources**
- [server.js:1-300](file://server.js#L1-L300)
- [main.js:1-134](file://main.js#L1-L134)
- [database.json:1-185](file://database.json#L1-L185)

**Section sources**
- [server.js:1-300](file://server.js#L1-L300)
- [package.json:1-22](file://package.json#L1-L22)

## Core Components
- Authentication endpoint: POST /api/login
- Request validation: username and password presence
- Response format: standardized success/error messages with user details on success
- Session management: browser sessionStorage for storing user identity
- Database integration: JSON file containing users with id, username, password, and role

Key implementation references:
- Endpoint definition and validation: [server.js:29-49](file://server.js#L29-L49)
- Client-side login request: [main.js:42-48](file://main.js#L42-L48)
- Session storage: [main.js:56-57](file://main.js#L56-L57)

**Section sources**
- [server.js:29-49](file://server.js#L29-L49)
- [main.js:42-48](file://main.js#L42-L48)
- [database.json:58-88](file://database.json#L58-L88)

## Architecture Overview
The authentication flow involves the client sending credentials to the server, which validates them against the stored user database and responds with either success (including user details) or failure.

```mermaid
sequenceDiagram
participant Client as "Client Browser"
participant Frontend as "main.js"
participant Server as "server.js"
participant DB as "database.json"
Client->>Frontend : Submit login form
Frontend->>Frontend : Validate local fields
Frontend->>Server : POST /api/login {username,password}
Server->>DB : Read users
Server->>Server : Match username/password
alt Match found
Server-->>Frontend : 200 OK {success : true,message,user{id,username,role}}
Frontend->>Frontend : Store user in sessionStorage
Frontend->>Client : Redirect to dashboard
else No match or missing fields
Server-->>Frontend : 400/401 {success : false,message}
Frontend->>Client : Show error message
end
```

**Diagram sources**
- [main.js:12-77](file://main.js#L12-L77)
- [server.js:29-49](file://server.js#L29-L49)
- [database.json:58-88](file://database.json#L58-L88)

## Detailed Component Analysis

### Authentication Endpoint: POST /api/login
Purpose: Authenticate users by validating username and password against the stored user database.

Request Schema
- Method: POST
- URL: /api/login
- Headers: Content-Type: application/json
- Body: JSON object with required fields
  - username: string (non-empty)
  - password: string (non-empty)

Response Schema (Success - 200 OK)
- success: boolean (true)
- message: string (human-readable success message)
- user: object
  - id: integer
  - username: string
  - role: string

Response Schema (Failure)
- success: boolean (false)
- message: string (human-readable error message)

HTTP Status Codes
- 200: Successful login with user details included
- 400: Missing username or password
- 401: Invalid username or password

Validation Rules
- Both username and password must be present in the request body
- Matching occurs by exact equality of username and password
- On success, the response includes user id, username, and role

Common Error Scenarios
- Missing credentials: 400 with message indicating required fields
- Invalid credentials: 401 with message indicating invalid username or password
- Network errors: handled by client-side try/catch, resulting in user notification

Request Payload Examples
- Proper JSON format:
  {
    "username": "admin",
    "password": "admin123"
  }

- Example with different role:
  {
    "username": "teacher1",
    "password": "teacher123"
  }

Response Examples
- Successful login:
  {
    "success": true,
    "message": "Login successful",
    "user": {
      "id": 1,
      "username": "admin",
      "role": "administrator"
    }
  }

- Failed authentication:
  {
    "success": false,
    "message": "Invalid username or password"
  }

- Missing credentials:
  {
    "success": false,
    "message": "Username and password required"
  }

Security Considerations
- Plain text passwords: The system stores passwords in plain text, which is insecure
- No rate limiting: The endpoint does not implement account lockout or throttling
- No CSRF protection: The login form uses a basic HTML form without CSRF tokens
- No HTTPS: The system runs locally without TLS encryption

Session Management
- Upon successful login, the client stores the user object in sessionStorage
- The dashboard checks for existing session on load and redirects unauthenticated users
- Logout clears the stored session

**Section sources**
- [server.js:29-49](file://server.js#L29-L49)
- [main.js:12-77](file://main.js#L12-L77)
- [main.js:100-108](file://main.js#L100-L108)
- [dashboard.js:14-23](file://dashboard.js#L14-L23)
- [dashboard.js:232-237](file://dashboard.js#L232-L237)
- [database.json:58-88](file://database.json#L58-L88)

### Client-Side Login Flow
The client performs basic field validation before sending the request to the server. It handles success by storing user data and redirecting, and handles failures by displaying an error message.

```mermaid
flowchart TD
Start(["Form Submission"]) --> Validate["Validate Fields<br/>- username length >= 3<br/>- password length >= 6"]
Validate --> Valid{"All validations pass?"}
Valid --> |No| ShowError["Show validation error"]
Valid --> |Yes| SendReq["Send POST /api/login"]
SendReq --> Resp{"Response received"}
Resp --> Success{"success == true?"}
Success --> |Yes| StoreUser["Store user in sessionStorage"]
StoreUser --> Redirect["Redirect to dashboard"]
Success --> |No| ShowFail["Show error message"]
ShowError --> End(["End"])
ShowFail --> End
Redirect --> End
```

**Diagram sources**
- [main.js:19-35](file://main.js#L19-L35)
- [main.js:37-77](file://main.js#L37-L77)

**Section sources**
- [main.js:19-35](file://main.js#L19-L35)
- [main.js:37-77](file://main.js#L37-L77)

### Database Integration
The authentication system reads from and writes to a JSON file containing users. The login endpoint searches for an exact match of username and password.

```mermaid
erDiagram
USER {
int id PK
string username
string password
string role
}
```

**Diagram sources**
- [database.json:58-88](file://database.json#L58-L88)

**Section sources**
- [server.js:18-27](file://server.js#L18-L27)
- [server.js:37-38](file://server.js#L37-L38)
- [database.json:58-88](file://database.json#L58-L88)

## Dependency Analysis
The authentication endpoint depends on:
- Express middleware for CORS, JSON parsing, and static serving
- File system for reading/writing the database
- Client-side JavaScript for form handling and session management

```mermaid
graph LR
Express["Express Server"] --> CORS["CORS Middleware"]
Express --> BodyParser["Body Parser"]
Express --> FS["File System"]
Express --> Login["/api/login Handler"]
Login --> DB["database.json"]
Client["main.js"] --> Login
```

**Diagram sources**
- [server.js:1-13](file://server.js#L1-L13)
- [server.js:29-49](file://server.js#L29-L49)
- [main.js:42-48](file://main.js#L42-L48)

**Section sources**
- [server.js:1-13](file://server.js#L1-L13)
- [package.json:13-17](file://package.json#L13-L17)

## Performance Considerations
- Single-file JSON database: Suitable for development but not recommended for production due to lack of indexing and concurrency support
- Linear search: User lookup uses Array.find, which is O(n) per request
- No caching: Responses are generated on each request without caching layers
- Memory usage: Entire database is loaded on each request

## Troubleshooting Guide
Common Issues and Resolutions
- Server not running: Ensure the server is started before making requests
  - Command: npm run dev or node server.js
- Wrong credentials: Verify username and password match entries in database.json
- Missing fields: Ensure both username and password are provided in the request body
- Network connectivity: Confirm the client can reach http://localhost:3000
- Session not persisting: Check browser storage availability and permissions

Debugging Steps
1. Verify server logs show successful startup
2. Test endpoint with curl or Postman to isolate client-side issues
3. Check browser developer tools for network errors
4. Confirm database.json contains expected user entries

Security Hardening Recommendations
- Hash passwords using bcrypt or similar
- Implement rate limiting and account lockout
- Add CSRF protection for forms
- Enforce HTTPS in production
- Use secure, HttpOnly cookies for session storage
- Add input sanitization and validation

**Section sources**
- [server.js:29-49](file://server.js#L29-L49)
- [main.js:70-76](file://main.js#L70-L76)
- [database.json:58-88](file://database.json#L58-L88)

## Conclusion
The authentication system provides a minimal working login mechanism with clear request/response patterns. While functional for development, it requires significant security enhancements for production use, particularly around credential storage, rate limiting, and transport security. The client-side session management using sessionStorage offers a simple approach suitable for single-page applications but should be replaced with secure server-side sessions in production environments.