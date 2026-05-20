# Frontend Architecture

<cite>
**Referenced Files in This Document**
- [index.html](file://index.html)
- [main.js](file://main.js)
- [main.css](file://main.css)
- [dashboard.html](file://dashboard.html)
- [dashboard.js](file://dashboard.js)
- [dashboard.css](file://dashboard.css)
- [reports.html](file://reports.html)
- [reports.js](file://reports.js)
- [reports.css](file://reports.css)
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
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)

## Introduction
This document describes the frontend Single Page Application (SPA) architecture for a guidance and counselling management system. The application consists of three distinct SPAs:
- Authentication/login interface
- Teacher management dashboard
- Monthly reporting interface

Each SPA maintains a strict separation between views (HTML), logic (JavaScript), and styling (CSS). The system uses browser storage for authentication state and integrates with a local Express server acting as a JSON-based backend.

## Project Structure
The project follows a modular, file-per-feature organization:
- index.html + main.js + main.css: Authentication/login SPA
- dashboard.html + dashboard.js + dashboard.css: Teacher management SPA
- reports.html + reports.js + reports.css: Monthly reporting SPA
- server.js: Local backend API server
- database.json: In-memory JSON database

```mermaid
graph TB
subgraph "Browser"
A_index["index.html<br/>main.js<br/>main.css"]
B_dashboard["dashboard.html<br/>dashboard.js<br/>dashboard.css"]
C_reports["reports.html<br/>reports.js<br/>reports.css"]
end
subgraph "Server"
S_server["server.js"]
S_db["database.json"]
end
A_index --> S_server
B_dashboard --> S_server
C_reports --> S_server
S_server --> S_db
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
- [dashboard.html](file://dashboard.html)
- [reports.html](file://reports.html)
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

## Core Components
The application is composed of three independent SPAs, each with dedicated HTML, JS, and CSS assets. They share common patterns:
- Centralized API base URL constant
- Session-based authentication using sessionStorage
- Modal-driven forms for create/update operations
- Real-time filtering and search capabilities
- Responsive grid layouts

Key shared patterns:
- Event delegation via inline onclick handlers in HTML templates
- Form submission handling with preventDefault and structured data extraction
- Async/await API communication with centralized error handling
- DOM manipulation through direct element selection and innerHTML updates

**Section sources**
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)

## Architecture Overview
The frontend architecture employs a thin client model:
- Each SPA is a self-contained module with its own HTML/CSS/JS
- All SPAs communicate with the same backend server
- Authentication state is stored in sessionStorage and validated on page load
- Data is fetched from and persisted to a JSON file via server endpoints

```mermaid
sequenceDiagram
participant U as "User"
participant L as "Login SPA<br/>index.html + main.js"
participant D as "Dashboard SPA<br/>dashboard.html + dashboard.js"
participant R as "Reports SPA<br/>reports.html + reports.js"
participant S as "Server<br/>server.js"
participant DB as "Database<br/>database.json"
U->>L : Enter credentials
L->>S : POST /api/login
S->>DB : Validate user
DB-->>S : User record
S-->>L : {success, user}
L->>L : Store user in sessionStorage
L-->>U : Redirect to dashboard
U->>D : Navigate to dashboard
D->>S : GET /api/teachers
S->>DB : Read teachers
DB-->>S : Teachers array
S-->>D : {success, teachers}
D->>D : Render table and stats
U->>R : Navigate to reports
R->>S : GET /api/reports
S->>DB : Read reports
DB-->>S : Reports array
S-->>R : {success, reports}
R->>R : Render overview and charts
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

## Detailed Component Analysis

### Authentication/Login SPA
The login SPA provides a focused interface for user authentication:
- HTML form with username/password fields and submit button
- Real-time input validation with visual feedback
- Async login flow with server-side validation
- Session persistence using sessionStorage
- Redirect to dashboard upon successful authentication

```mermaid
flowchart TD
Start(["Page Load"]) --> Focus["Focus username field"]
Focus --> Submit["User submits form"]
Submit --> Validate["Validate inputs<br/>length checks"]
Validate --> Valid{"Valid?"}
Valid --> |No| Alert["Show validation alert"]
Alert --> Submit
Valid --> |Yes| Fetch["Fetch /api/login"]
Fetch --> Success{"Login success?"}
Success --> |No| Error["Show error alert"]
Error --> Submit
Success --> |Yes| Store["Store user in sessionStorage"]
Store --> Redirect["Redirect to dashboard.html"]
Redirect --> End(["Authenticated"])
```

**Diagram sources**
- [index.html](file://index.html)
- [main.js](file://main.js)

**Section sources**
- [index.html](file://index.html)
- [main.js](file://main.js)
- [main.css](file://main.css)

### Teacher Management Dashboard SPA
The dashboard SPA manages guidance teachers with CRUD operations:
- Header with user greeting and navigation
- Action buttons for add, refresh, and search
- Statistics cards for counts
- Interactive table with action buttons
- Modal forms for add/edit operations
- Details modal for viewing records
- Persistent session validation

```mermaid
sequenceDiagram
participant U as "User"
participant D as "Dashboard SPA"
participant S as "Server"
participant DB as "Database"
U->>D : Click "Add New Teacher"
D->>D : Open modal and reset form
U->>D : Fill form and submit
D->>S : POST /api/teachers
S->>DB : Write teacher
DB-->>S : Updated dataset
S-->>D : {success}
D->>D : Close modal and reload teachers
D->>S : GET /api/teachers
S->>DB : Read teachers
DB-->>S : Teachers array
S-->>D : {success, teachers}
D->>D : Update table and stats
```

**Diagram sources**
- [dashboard.html](file://dashboard.html)
- [dashboard.js](file://dashboard.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

**Section sources**
- [dashboard.html](file://dashboard.html)
- [dashboard.js](file://dashboard.js)
- [dashboard.css](file://dashboard.css)

### Monthly Reporting SPA
The reporting SPA handles monthly guidance activity reports:
- Header with user greeting and logout
- Navigation breadcrumb to dashboard
- Action buttons for add and filters (month/year/teacher)
- Overview cards for aggregated metrics
- Detailed table with action buttons
- Detailed view modal with comprehensive breakdown
- Pregnancy-by-grades module with summary cards, bar chart, and table
- Modal forms for add/edit operations

```mermaid
flowchart TD
Load(["Page Load"]) --> Session["Check session"]
Session --> SessionOK{"Session valid?"}
SessionOK --> |No| Redirect["Redirect to login"]
SessionOK --> |Yes| Init["Initialize components"]
Init --> LoadTeachers["Load teachers dropdown"]
Init --> LoadReports["Load reports table"]
Init --> LoadPregnancy["Load pregnancy by grades"]
LoadReports --> Filter["Apply filters"]
Filter --> Display["Display filtered reports"]
LoadPregnancy --> Summary["Update summary cards"]
Summary --> Chart["Update bar chart"]
Chart --> Table["Update grades table"]
```

**Diagram sources**
- [reports.html](file://reports.html)
- [reports.js](file://reports.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

**Section sources**
- [reports.html](file://reports.html)
- [reports.js](file://reports.js)
- [reports.css](file://reports.css)

### State Management Patterns
The application uses browser storage for state management:
- Authentication state: sessionStorage with JSON serialization
- UI state: Local variables scoped to each SPA module
- Data state: Retrieved via API calls and cached in module-level arrays

```mermaid
stateDiagram-v2
[*] --> Unauthenticated
Unauthenticated --> Authenticating : "Login form submit"
Authenticating --> Authenticated : "sessionStorage set"
Authenticated --> LoadingData : "Page load"
LoadingData --> Ready : "Data loaded"
Ready --> Updating : "Form submit"
Updating --> Ready : "Success"
Ready --> LoggingOut : "Logout"
LoggingOut --> Unauthenticated : "sessionStorage cleared"
```

**Diagram sources**
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)

**Section sources**
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)

### Event Handling Mechanisms
Event handling follows a hybrid approach:
- Inline onclick handlers in HTML templates for simple actions
- Event listeners in JavaScript for form submissions and input validation
- Window click handlers for modal dismissal
- Keyboard events for input validation feedback

Common patterns:
- Prevent default form submission behavior
- Extract form data via element selectors
- Validate inputs before API calls
- Handle async errors with try/catch blocks
- Update UI state after successful operations

**Section sources**
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)

### Modular JavaScript Architecture
Each SPA is organized as a cohesive module:
- Shared constants (API base URL)
- Initialization functions (DOMContentLoaded/window load)
- Data fetching utilities (async functions)
- UI rendering functions (DOM manipulation)
- Event handlers (form submission, button clicks)
- Modal management (open/close/show/hide)
- Utility functions (validation, filtering)

Module boundaries:
- index.html/main.js/main.css: Authentication-only concerns
- dashboard.html/dashboard.js/dashboard.css: Teacher CRUD operations
- reports.html/reports.js/reports.css: Report management and analytics

**Section sources**
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)

### Responsive Design Principles
The application implements responsive design through:
- Mobile-first CSS with media queries
- Flexible grid layouts using CSS Grid and Flexbox
- Adaptive typography and spacing
- Touch-friendly button sizes and touch targets
- Horizontal scrolling containers for tables on small screens
- Reordered layouts for improved mobile usability

Responsive breakpoints:
- 768px: Major layout adjustments for mobile devices
- Flexible units (rem, em, %) for scalable layouts
- Min/max constraints for optimal readability

**Section sources**
- [main.css](file://main.css)
- [dashboard.css](file://dashboard.css)
- [reports.css](file://reports.css)

### Cross-Browser Compatibility Considerations
The codebase targets modern browsers with fallbacks:
- CSS Grid with fallbacks for older browsers
- Flexbox with vendor prefixes where necessary
- Modern JavaScript features with synchronous equivalents
- Feature detection for advanced APIs
- Polyfills for missing functionality (not included in this codebase)
- Consistent event handling across browsers

Compatibility focus areas:
- Input validation feedback styling
- Modal animations and transitions
- Table responsiveness
- Form submission handling

**Section sources**
- [main.css](file://main.css)
- [dashboard.css](file://dashboard.css)
- [reports.css](file://reports.css)
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)

### Component Composition Patterns
The application uses several composition patterns:
- Template-driven rendering with string concatenation
- Modal composition for forms and details
- Grid-based layout composition for statistics and tables
- Filter composition for multi-dimensional data
- Summary composition for analytics dashboards

Reusable patterns:
- Button classes (.btn, .btn-primary, .btn-secondary)
- Form group composition
- Card-based statistics
- Badge-based indicators
- Modal content composition

**Section sources**
- [dashboard.html](file://dashboard.html)
- [reports.html](file://reports.html)
- [dashboard.css](file://dashboard.css)
- [reports.css](file://reports.css)

### Styling Architecture
The styling architecture follows a layered approach:
- Reset/base styles for consistent foundation
- Component-specific styles with BEM-like naming
- Utility classes for common patterns
- Responsive variants for mobile adaptation
- Animation and transition effects
- Theme consistency across SPAs

Design system elements:
- Color palette: gradients, primary/secondary colors
- Typography scale: consistent sizing and weights
- Spacing system: margins, padding, gaps
- Border radius and shadows for depth
- Interactive states: hover, focus, active

**Section sources**
- [main.css](file://main.css)
- [dashboard.css](file://dashboard.css)
- [reports.css](file://reports.css)

## Dependency Analysis
The application exhibits clear module boundaries with minimal coupling:

```mermaid
graph LR
subgraph "Authentication SPA"
A_main_js["main.js"]
A_index_html["index.html"]
A_main_css["main.css"]
end
subgraph "Dashboard SPA"
B_dashboard_js["dashboard.js"]
B_dashboard_html["dashboard.html"]
B_dashboard_css["dashboard.css"]
end
subgraph "Reports SPA"
C_reports_js["reports.js"]
C_reports_html["reports.html"]
C_reports_css["reports.css"]
end
subgraph "Server Layer"
S_server["server.js"]
S_db["database.json"]
end
A_main_js --> S_server
B_dashboard_js --> S_server
C_reports_js --> S_server
S_server --> S_db
A_index_html --> A_main_js
A_main_js --> A_main_css
B_dashboard_html --> B_dashboard_js
B_dashboard_js --> B_dashboard_css
C_reports_html --> C_reports_js
C_reports_js --> C_reports_css
```

**Diagram sources**
- [main.js](file://main.js)
- [index.html](file://index.html)
- [main.css](file://main.css)
- [dashboard.js](file://dashboard.js)
- [dashboard.html](file://dashboard.html)
- [dashboard.css](file://dashboard.css)
- [reports.js](file://reports.js)
- [reports.html](file://reports.html)
- [reports.css](file://reports.css)
- [server.js](file://server.js)
- [database.json](file://database.json)

**Section sources**
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)
- [server.js](file://server.js)

## Performance Considerations
Performance optimization strategies implemented:
- Minimal DOM manipulation through innerHTML updates
- Efficient table rendering via template strings
- Debounced search/filter operations
- Lazy loading of heavy components (modals)
- CSS animations instead of JavaScript where possible
- Responsive images and scalable vector graphics
- Reduced reflows through batched DOM updates

Memory management practices:
- Event listener cleanup (implicit through page reloads)
- Module-level variable scoping
- Modal content removal on close
- No persistent global state beyond session storage

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:

Authentication Issues:
- Verify server is running on localhost:3000
- Check database.json contains valid user records
- Ensure sessionStorage is enabled in browser
- Confirm CORS policy allows local requests

Data Loading Problems:
- Verify API endpoints return success: true
- Check network connectivity to server
- Ensure database.json is properly formatted
- Validate endpoint URLs match server routes

UI Rendering Issues:
- Confirm CSS files are linked correctly
- Check viewport meta tag presence
- Verify JavaScript files are loaded in correct order
- Inspect browser console for JavaScript errors

Modal and Form Issues:
- Ensure modal IDs match JavaScript selectors
- Verify form field IDs exist in HTML
- Check event handler bindings
- Validate form validation logic

**Section sources**
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)
- [server.js](file://server.js)

## Conclusion
The frontend architecture demonstrates a clean separation of concerns with three well-defined SPAs. The modular design enables independent development and maintenance while sharing common patterns and utilities. The use of browser storage for authentication state and a simple JSON-based backend provides a lightweight yet effective solution for managing guidance and counselling data. The responsive design ensures usability across devices, and the consistent styling architecture promotes maintainability and scalability.