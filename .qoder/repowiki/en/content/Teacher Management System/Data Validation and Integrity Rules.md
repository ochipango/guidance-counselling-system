# Data Validation and Integrity Rules

<cite>
**Referenced Files in This Document**
- [server.js](file://server.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)
- [main.js](file://main.js)
- [index.html](file://index.html)
- [dashboard.html](file://dashboard.html)
- [reports.html](file://reports.html)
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
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)

## Introduction
This document describes the data validation and integrity rules implemented in the Guidance Teachers Database application. It covers both frontend and backend validation, error handling, and data integrity measures. The system manages teacher profiles and monthly guidance reports with minimal built-in validation, relying primarily on HTML5 form attributes and basic JavaScript checks on the client side, and simple presence checks on the server side.

## Project Structure
The application consists of:
- A static HTML/CSS/JS frontend with two primary pages: a login page and a dashboard for managing teachers and reports.
- A Node.js/Express server that serves the frontend and exposes REST endpoints for CRUD operations on teachers and reports.
- A local JSON file acting as the application’s database.

```mermaid
graph TB
Browser["Browser"]
LoginHTML["index.html<br/>Login Page"]
DashboardHTML["dashboard.html<br/>Teachers Management"]
ReportsHTML["reports.html<br/>Monthly Reports"]
MainJS["main.js<br/>Login Validation"]
DashboardJS["dashboard.js<br/>Teachers CRUD"]
ReportsJS["reports.js<br/>Reports CRUD"]
ServerJS["server.js<br/>REST API"]
DBJSON["database.json<br/>Local DB"]
Browser --> LoginHTML
Browser --> DashboardHTML
Browser --> ReportsHTML
LoginHTML --> MainJS
DashboardHTML --> DashboardJS
ReportsHTML --> ReportsJS
MainJS --> ServerJS
DashboardJS --> ServerJS
ReportsJS --> ServerJS
ServerJS --> DBJSON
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
- [server.js](file://server.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)
- [main.js](file://main.js)
- [index.html](file://index.html)
- [dashboard.html](file://dashboard.html)
- [reports.html](file://reports.html)
- [database.json](file://database.json)

## Core Components
- Frontend validation:
  - HTML5 required attributes and input types for teacher and report forms.
  - Real-time feedback for login credentials length constraints.
  - Dropdown selection requirements enforced by required attributes.
- Backend validation:
  - Presence checks for required fields on teacher and report creation.
  - Type conversion and defaults for numeric fields in report creation.
  - Basic error handling with HTTP status codes and JSON responses.
- Data integrity:
  - Unique ID generation for new records.
  - No explicit duplicate prevention for emails or foreign key enforcement.
  - JSON file storage with manual persistence.

**Section sources**
- [dashboard.html](file://dashboard.html)
- [reports.html](file://reports.html)
- [main.js](file://main.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

## Architecture Overview
The system follows a thin-client architecture:
- The browser renders pages and handles user interactions.
- Client-side scripts send HTTP requests to the Express server.
- The server reads/writes the JSON database file and returns structured responses.

```mermaid
sequenceDiagram
participant U as "User"
participant L as "Login Page (index.html)"
participant M as "main.js"
participant S as "server.js"
participant D as "database.json"
U->>L : Enter credentials
L->>M : Submit form
M->>M : Validate length constraints
M->>S : POST /api/login
S->>D : Read users
S-->>M : {success,message,user}
M-->>U : Redirect or show error
```

**Diagram sources**
- [index.html](file://index.html)
- [main.js](file://main.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

## Detailed Component Analysis

### Frontend Validation Rules

#### Login Page (index.html + main.js)
- Required fields: Both username and password are required.
- Length constraints:
  - Username must be at least 3 characters.
  - Password must be at least 6 characters.
- Real-time feedback:
  - Input fields change border color based on validity during typing.
- User feedback:
  - Alerts inform the user of missing fields, invalid lengths, or login failures.

Validation scenarios:
- Missing username or password: Alert “Please fill in all fields”.
- Username shorter than 3 characters: Alert “Username must be at least 3 characters long”.
- Password shorter than 6 characters: Alert “Password must be at least 6 characters long”.

Correction procedures:
- Correct the length of username or password until the border turns green.
- Retry login after correcting invalid entries.

Security considerations:
- Client-side validation does not replace server-side checks; credentials are still sent to the server for verification.

**Section sources**
- [index.html](file://index.html)
- [main.js](file://main.js)

#### Teachers Management (dashboard.html + dashboard.js)
- Required fields for teacher creation/editing:
  - Full name: required.
  - Email: required and type=email.
  - Specialization: required selection from predefined options.
  - Phone: optional.
  - School: optional.
  - Qualification: optional.
- User feedback:
  - Success alerts on save/update/delete.
  - Error alerts with server-provided messages.

Validation scenarios:
- Missing required fields: Server responds with “Missing required fields”.
- Non-existent teacher ID: Update/Delete returns “Teacher not found”.
- Successful operations: Server returns success with updated record.

Correction procedures:
- Fill all required fields marked with asterisks.
- Select a specialization from the dropdown.
- Retry after resolving server errors.

**Section sources**
- [dashboard.html](file://dashboard.html)
- [dashboard.js](file://dashboard.js)
- [server.js](file://server.js)

#### Monthly Reports (reports.html + reports.js)
- Required fields for report creation/editing:
  - Month: required selection.
  - Year: required number within a defined range.
  - Guidance Teacher: required selection from a populated dropdown.
  - Numeric inputs: minimum 0; defaults to 0 when empty.
- User feedback:
  - Success alerts on save/update/delete.
  - Error alerts with server-provided messages.

Validation scenarios:
- Missing required fields: Server responds with “Missing required fields”.
- Non-existent report ID: Update/Delete returns “Report not found”.
- Successful operations: Server returns success with updated record.

Correction procedures:
- Select a valid month and year.
- Choose a teacher from the dropdown.
- Ensure numeric fields are non-negative integers.

**Section sources**
- [reports.html](file://reports.html)
- [reports.js](file://reports.js)
- [server.js](file://server.js)

### Backend Validation Mechanisms

#### Server Endpoints and Validation
- Login endpoint:
  - Checks presence of username and password.
  - Returns 400 for missing fields, 401 for invalid credentials.
- Teachers endpoints:
  - POST: Requires name, email, specialization; writes new record with auto-generated ID.
  - PUT: Updates existing record by ID; returns 404 if not found.
  - DELETE: Removes record by ID; returns 404 if not found.
- Reports endpoints:
  - POST: Requires month, year, teacherId; sets defaults for nested numeric fields; writes new record with auto-generated ID.
  - PUT: Updates existing record by ID; returns 404 if not found.
  - DELETE: Removes record by ID; returns 404 if not found.

Data sanitization and type checking:
- Numeric conversions:
  - Year is parsed to integer.
  - Numeric fields are parsed to integers with default 0.
- Defaults:
  - Nested objects initialized with default values when absent.
- No explicit email uniqueness checks or XSS sanitization.

Error handling:
- Try/catch blocks around database operations.
- HTTP status codes aligned with success/failure.
- JSON responses include a success flag and message.

**Section sources**
- [server.js](file://server.js)
- [database.json](file://database.json)

### Data Integrity Measures

#### Unique Constraints
- Teacher email uniqueness:
  - Not enforced by the server; duplicates are allowed.
  - Potential for conflicts if multiple records share the same email.
- Teacher ID:
  - Auto-generated as the maximum existing ID plus one; ensures uniqueness within the dataset.

#### Referential Integrity
- Reports reference teachers via teacherId:
  - No foreign key enforcement; teacherId can point to non-existent teacher.
  - Filtering and aggregation rely on teacherId matching existing records.

#### Data Consistency Checks
- Default values for nested fields:
  - Ensures predictable structure for report data.
- Type coercion:
  - Converts numeric inputs to integers; prevents malformed numeric data.

Recommendations:
- Enforce email uniqueness at the server level.
- Validate teacherId existence before creating/updating reports.
- Add input sanitization and XSS protections.

**Section sources**
- [server.js](file://server.js)
- [database.json](file://database.json)

### Security Considerations
- Input sanitization:
  - No dedicated sanitization library is used; raw input is written to the database.
- SQL injection:
  - Not applicable; the application uses a JSON file, not a relational database.
- XSS protection:
  - Output is embedded directly into HTML; consider escaping or templating to prevent XSS.
- Authentication:
  - Credentials stored in sessionStorage; ensure HTTPS in production.
  - Server performs basic credential matching; consider hashing passwords.

Mitigation steps:
- Sanitize and escape all user-generated content before rendering.
- Hash and salt passwords on the server.
- Add rate limiting and CSRF protections if extending to a production environment.

**Section sources**
- [server.js](file://server.js)
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)

## Architecture Overview

```mermaid
graph TB
subgraph "Client"
FE["HTML/CSS/JS"]
Dash["dashboard.js"]
Rep["reports.js"]
Login["main.js"]
end
subgraph "Server"
Express["server.js"]
Routes["REST Routes"]
DB["database.json"]
end
FE --> Dash
FE --> Rep
FE --> Login
Dash --> Express
Rep --> Express
Login --> Express
Express --> Routes
Routes --> DB
```

**Diagram sources**
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)
- [main.js](file://main.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

## Detailed Component Analysis

### Frontend Validation Flow (Login)

```mermaid
flowchart TD
Start(["Form Submit"]) --> ValidateFields["Check username and password present"]
ValidateFields --> FieldsOK{"Both fields filled?"}
FieldsOK --> |No| ShowMissing["Alert: fill all fields"] --> End
FieldsOK --> |Yes| CheckLengths["Check length constraints"]
CheckLengths --> LengthOK{"Username>=3 and Password>=6?"}
LengthOK --> |No| ShowLengthError["Alert: length requirements"] --> End
LengthOK --> SendReq["Send POST /api/login"]
SendReq --> Resp{"Response success?"}
Resp --> |Yes| StoreSession["Store user in sessionStorage"] --> Redirect["Redirect to dashboard"]
Resp --> |No| ShowLoginError["Alert: login failed"] --> End
End(["Exit"])
```

**Diagram sources**
- [index.html](file://index.html)
- [main.js](file://main.js)
- [server.js](file://server.js)

### Backend Teacher Creation Flow

```mermaid
sequenceDiagram
participant C as "Client"
participant S as "server.js"
participant DB as "database.json"
C->>S : POST /api/teachers
S->>S : Validate required fields
alt Missing fields
S-->>C : 400 {success : false,message : "Missing required fields"}
else Valid
S->>DB : Read teachers
S->>S : Compute new ID
S->>DB : Write new teacher
S-->>C : 200 {success : true,teacher}
end
```

**Diagram sources**
- [server.js](file://server.js)
- [database.json](file://database.json)

### Backend Report Creation Flow

```mermaid
sequenceDiagram
participant C as "Client"
participant S as "server.js"
participant DB as "database.json"
C->>S : POST /api/reports
S->>S : Validate required fields
alt Missing fields
S-->>C : 400 {success : false,message : "Missing required fields"}
else Valid
S->>DB : Read reports
S->>S : Compute new ID
S->>S : Apply defaults for nested fields
S->>DB : Write new report
S-->>C : 200 {success : true,report}
end
```

**Diagram sources**
- [server.js](file://server.js)
- [database.json](file://database.json)

## Dependency Analysis

```mermaid
graph LR
MainJS["main.js"] --> ServerJS["server.js"]
DashboardJS["dashboard.js"] --> ServerJS
ReportsJS["reports.js"] --> ServerJS
ServerJS --> DBJSON["database.json"]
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
- JSON file I/O:
  - Reads and writes occur synchronously; consider asynchronous operations for larger datasets.
- Memory usage:
  - Entire database is loaded into memory on each request; optimize for scalability.
- Network overhead:
  - Minimal; ensure server remains responsive under concurrent requests.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common validation failures and resolutions:
- Login failures:
  - Cause: Missing credentials or invalid length.
  - Resolution: Fill both fields and meet length requirements.
- Teacher creation failures:
  - Cause: Missing required fields (name, email, specialization).
  - Resolution: Ensure all required fields are filled; select a specialization.
- Report creation failures:
  - Cause: Missing required fields (month, year, teacher).
  - Resolution: Select month/year and a teacher; ensure numeric fields are non-negative.
- Non-existent IDs:
  - Cause: Updating/deleting with an ID not present.
  - Resolution: Refresh the list and confirm the ID exists.

Error messages:
- “Username and password required”
- “Username must be at least 3 characters long”
- “Password must be at least 6 characters long”
- “Missing required fields”
- “Teacher not found”
- “Report not found”

User feedback mechanisms:
- Alerts for success and error conditions.
- Redirects on successful login.

**Section sources**
- [main.js](file://main.js)
- [server.js](file://server.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)

## Conclusion
The Guidance Teachers Database implements minimal but functional validation:
- Frontend validation focuses on required fields and basic input constraints.
- Backend validation enforces presence of required fields and applies defaults for numeric data.
- Data integrity relies on manual uniqueness and referential checks; enhancements are recommended for production readiness.

[No sources needed since this section summarizes without analyzing specific files]