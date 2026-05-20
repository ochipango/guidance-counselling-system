# Teacher CRUD Operations

<cite>
**Referenced Files in This Document**
- [server.js](file://server.js)
- [database.json](file://database.json)
- [dashboard.js](file://dashboard.js)
- [dashboard.html](file://dashboard.html)
- [main.js](file://main.js)
- [index.html](file://index.html)
- [dashboard.css](file://dashboard.css)
- [main.css](file://main.css)
- [reports.html](file://reports.html)
- [reports.js](file://reports.js)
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
This document describes the teacher CRUD operations subsystem of the Guidance Teachers Management System. It covers the complete Create, Read, Update, and Delete lifecycle for teacher records, including form validation, modal-based UI, backend API endpoints, data persistence, and error handling. The teacher data model includes id, name, email, specialization, phone, school, and qualification. The system uses a file-based JSON database with synchronous writes and provides user feedback via modals and alerts.

## Project Structure
The project is a small client-server application with:
- A Node.js/Express backend serving teacher and report APIs
- A static frontend with HTML/CSS/JavaScript for login, dashboard, and reporting
- A JSON file acting as the database

```mermaid
graph TB
subgraph "Browser"
IDX["index.html<br/>Login Page"]
DASH["dashboard.html<br/>Dashboard UI"]
REP["reports.html<br/>Reports UI"]
end
subgraph "Frontend Scripts"
MAINJS["main.js<br/>Login Form Validation"]
DASHJS["dashboard.js<br/>Teacher CRUD UI"]
REPJS["reports.js<br/>Reports UI"]
DASHCSS["dashboard.css"]
MAINCSS["main.css"]
end
subgraph "Server"
SRV["server.js<br/>Express API"]
DB["database.json<br/>File Database"]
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
- [server.js:1-300](file://server.js#L1-L300)
- [database.json:1-185](file://database.json#L1-L185)
- [dashboard.js:1-251](file://dashboard.js#L1-L251)
- [dashboard.html:1-158](file://dashboard.html#L1-L158)
- [main.js:1-134](file://main.js#L1-L134)
- [index.html:1-38](file://index.html#L1-L38)
- [reports.js:1-479](file://reports.js#L1-L479)
- [reports.html:1-387](file://reports.html#L1-L387)

**Section sources**
- [server.js:1-300](file://server.js#L1-L300)
- [database.json:1-185](file://database.json#L1-L185)
- [dashboard.js:1-251](file://dashboard.js#L1-L251)
- [dashboard.html:1-158](file://dashboard.html#L1-L158)
- [main.js:1-134](file://main.js#L1-L134)
- [index.html:1-38](file://index.html#L1-L38)
- [reports.js:1-479](file://reports.js#L1-L479)
- [reports.html:1-387](file://reports.html#L1-L387)

## Core Components
- Backend API server exposing endpoints for teacher management
- Frontend dashboard with modal forms for add/edit and view details
- File-based JSON database with read/write helpers
- Login page with basic client-side validation

Key responsibilities:
- server.js: Define routes, read/write database, and return standardized success/error responses
- dashboard.js: Fetch teachers, render table, manage modals, and submit updates
- dashboard.html: Modal forms and table layout for teacher records
- database.json: Persistent storage of teachers, users, and reports
- main.js: Login form validation and submission to server

**Section sources**
- [server.js:51-139](file://server.js#L51-L139)
- [dashboard.js:25-40](file://dashboard.js#L25-L40)
- [dashboard.js:96-119](file://dashboard.js#L96-L119)
- [dashboard.js:146-189](file://dashboard.js#L146-L189)
- [dashboard.html:74-119](file://dashboard.html#L74-L119)
- [database.json:1-185](file://database.json#L1-L185)
- [main.js:11-77](file://main.js#L11-L77)

## Architecture Overview
The system follows a thin-client architecture:
- Browser renders UI and handles user interactions
- JavaScript fetches data from Express endpoints
- Express reads/writes the JSON database file
- Responses are standardized with a success flag and message

```mermaid
sequenceDiagram
participant U as "User"
participant UI as "Dashboard UI (dashboard.html)"
participant JS as "dashboard.js"
participant API as "server.js"
participant FS as "database.json"
U->>UI : Click "Add/Edit Teacher"
UI->>JS : Open modal and populate fields
JS->>API : POST/PUT /api/teachers/ : id
API->>FS : Read JSON, modify array, write JSON
FS-->>API : Updated dataset
API-->>JS : {success, message, teacher}
JS->>UI : Close modal, reload table
```

**Diagram sources**
- [dashboard.js:96-119](file://dashboard.js#L96-L119)
- [dashboard.js:146-189](file://dashboard.js#L146-L189)
- [server.js:77-121](file://server.js#L77-L121)
- [database.json:1-185](file://database.json#L1-L185)

## Detailed Component Analysis

### Teacher Data Model
The teacher record includes:
- id: integer (auto-generated)
- name: string (required)
- email: string (required)
- specialization: string (required)
- phone: string (optional)
- school: string (optional)
- qualification: string (optional)

The database snapshot demonstrates these fields and typical values.

**Section sources**
- [database.json:2-57](file://database.json#L2-L57)

### Backend API Endpoints

- GET /api/teachers
  - Purpose: Retrieve all teachers
  - Success response: { success: true, teachers: [...] }
  - Error response: { success: false, message: string }

- GET /api/teachers/:id
  - Purpose: Retrieve a specific teacher by ID
  - Success response: { success: true, teacher: {...} }
  - Not found: { success: false, message: "Teacher not found" }

- POST /api/teachers
  - Purpose: Create a new teacher
  - Request body: { name, email, specialization, phone?, school?, qualification? }
  - Validation: name, email, specialization required
  - Success response: { success: true, message: string, teacher: {...} }
  - Error response: { success: false, message: string }

- PUT /api/teachers/:id
  - Purpose: Update an existing teacher
  - Request body: Partial fields to update
  - Success response: { success: true, message: string, teacher: {...} }
  - Not found: { success: false, message: "Teacher not found" }

- DELETE /api/teachers/:id
  - Purpose: Remove a teacher
  - Success response: { success: true, message: string, teacher: {...} }
  - Not found: { success: false, message: "Teacher not found" }

Notes:
- Email uniqueness is not enforced by the backend.
- No explicit sanitization is performed; inputs are passed through.

**Section sources**
- [server.js:51-139](file://server.js#L51-L139)

### Frontend Dashboard and Modal Forms

- Modal-based add/edit form
  - Fields: name, email, specialization (required), phone, school, qualification
  - Behavior: On submit, dashboard.js sends POST or PUT to the backend
  - Feedback: Alerts show success or error messages; table reloads on success

- View details modal
  - Displays teacher attributes in a structured layout
  - Provides “Edit” button to open the edit modal

- Search and stats
  - Real-time filtering across name, email, school, and specialization
  - Statistics computed client-side (total teachers, specializations, schools)

- Action buttons
  - View, Edit, Delete per row; Delete confirms before sending DELETE request

**Section sources**
- [dashboard.html:74-119](file://dashboard.html#L74-L119)
- [dashboard.html:121-153](file://dashboard.html#L121-L153)
- [dashboard.js:96-119](file://dashboard.js#L96-L119)
- [dashboard.js:146-189](file://dashboard.js#L146-L189)
- [dashboard.js:191-212](file://dashboard.js#L191-L212)
- [dashboard.js:26-40](file://dashboard.js#L26-L40)

### Data Persistence and Integrity

- Database file: database.json
- Read helper: reads and parses the JSON file
- Write helper: writes JSON back to disk with indentation
- Atomicity: The write replaces the entire file; there is no transaction rollback on failure
- Integrity checks: None at the server level (no duplicate email enforcement)

```mermaid
flowchart TD
Start(["Write Database"]) --> Read["Read existing JSON"]
Read --> Modify["Modify in-memory data"]
Modify --> Stringify["Stringify with indentation"]
Stringify --> WriteFile["Write to file"]
WriteFile --> End(["Done"])
```

**Diagram sources**
- [server.js:18-27](file://server.js#L18-L27)
- [database.json:1-185](file://database.json#L1-L185)

**Section sources**
- [server.js:18-27](file://server.js#L18-L27)
- [database.json:1-185](file://database.json#L1-L185)

### Form Validation and User Feedback

- Client-side validation (login page)
  - Ensures username and password are present
  - Enforces minimum length for username and password
  - Visual feedback via input borders during typing

- Dashboard form submission
  - Collects fields from modal form
  - Sends either POST (add) or PUT (edit) depending on currentEditingTeacherId
  - Shows alerts for success/error and reloads the teacher list

- Error handling
  - Try/catch around fetch calls
  - Server errors return { success: false, message }
  - Client displays user-friendly alerts

**Section sources**
- [main.js:11-77](file://main.js#L11-L77)
- [dashboard.js:146-189](file://dashboard.js#L146-L189)

### Practical API Call Examples

- Create a teacher
  - Method: POST
  - URL: http://localhost:3000/api/teachers
  - Headers: Content-Type: application/json
  - Body: { name, email, specialization, phone?, school?, qualification? }
  - Success: { success: true, message, teacher }

- Update a teacher
  - Method: PUT
  - URL: http://localhost:3000/api/teachers/:id
  - Body: Partial fields to update
  - Success: { success: true, message, teacher }

- Delete a teacher
  - Method: DELETE
  - URL: http://localhost:3000/api/teachers/:id
  - Success: { success: true, message, teacher }

- Get a teacher by ID
  - Method: GET
  - URL: http://localhost:3000/api/teachers/:id
  - Success: { success: true, teacher }

- Get all teachers
  - Method: GET
  - URL: http://localhost:3000/api/teachers
  - Success: { success: true, teachers }

**Section sources**
- [server.js:51-139](file://server.js#L51-L139)

### Security Considerations
- Authentication: Basic login endpoint returns user info; roles are present in database
- CORS: Enabled for development
- Input sanitization: Not implemented; consider validating and sanitizing inputs on the server
- Duplicate prevention: Email uniqueness is not enforced; consider checking existing emails before insert
- Transport: Running locally; for production, use HTTPS and secure headers

**Section sources**
- [server.js:29-49](file://server.js#L29-L49)
- [database.json:58-89](file://database.json#L58-L89)

## Dependency Analysis

```mermaid
graph LR
MAINJS["main.js"] --> SERVER["server.js"]
DASHJS["dashboard.js"] --> SERVER
REPJS["reports.js"] --> SERVER
SERVER --> DB["database.json"]
```

**Diagram sources**
- [main.js:1-134](file://main.js#L1-L134)
- [dashboard.js:1-251](file://dashboard.js#L1-L251)
- [reports.js:1-479](file://reports.js#L1-L479)
- [server.js:1-300](file://server.js#L1-L300)
- [database.json:1-185](file://database.json#L1-L185)

**Section sources**
- [package.json:1-22](file://package.json#L1-L22)
- [server.js:1-16](file://server.js#L1-L16)

## Performance Considerations
- Synchronous file I/O: Reads/writes occur on the main thread; for larger datasets, consider asynchronous file operations or a lightweight database
- In-memory manipulation: Array operations (find, splice) are O(n); acceptable for small to medium datasets
- Network overhead: Minimize unnecessary reloads; batch UI updates when possible
- Modal rendering: Re-rendering the entire table on each change is fine for small lists; consider virtualization for large datasets

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Server not running
  - Symptom: Alerts indicate server unreachable
  - Resolution: Start the server using npm scripts and ensure port 3000 is free

- Login failures
  - Symptom: Error message indicates invalid credentials
  - Resolution: Verify username/password match entries in database.json users

- Teacher not found
  - Symptom: 404 responses when editing/deleting
  - Resolution: Confirm the teacher ID exists in database.json

- Duplicate email behavior
  - Symptom: No duplicate prevention
  - Resolution: Implement server-side duplicate check before insert/update

- Modal does not close
  - Symptom: After save, modal remains open
  - Resolution: Ensure closeModal() is called on success and errors

- Search yields no results
  - Symptom: Empty table after filtering
  - Resolution: Verify search term matches name, email, school, or specialization

**Section sources**
- [server.js:51-139](file://server.js#L51-L139)
- [dashboard.js:146-189](file://dashboard.js#L146-L189)
- [dashboard.js:214-223](file://dashboard.js#L214-L223)

## Conclusion
The teacher CRUD subsystem provides a functional foundation for managing guidance teachers with a clean separation between frontend UI and backend API. While the current implementation lacks duplicate prevention and input sanitization, it offers a clear extension point for enhancing data integrity and security. The file-based JSON database is straightforward and suitable for small deployments, with room for improvement in scalability and resilience.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### API Endpoint Reference

- GET /api/teachers
  - Description: List all teachers
  - Response: { success: boolean, teachers: array }

- GET /api/teachers/:id
  - Description: Retrieve a teacher by ID
  - Response: { success: boolean, teacher: object }

- POST /api/teachers
  - Description: Create a new teacher
  - Request: { name, email, specialization, phone?, school?, qualification? }
  - Response: { success: boolean, message: string, teacher: object }

- PUT /api/teachers/:id
  - Description: Update an existing teacher
  - Request: Partial fields
  - Response: { success: boolean, message: string, teacher: object }

- DELETE /api/teachers/:id
  - Description: Remove a teacher
  - Response: { success: boolean, message: string, teacher: object }

**Section sources**
- [server.js:51-139](file://server.js#L51-L139)