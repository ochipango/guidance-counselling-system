# Analytics Endpoints

<cite>
**Referenced Files in This Document**
- [server.js](file://server.js)
- [reports.js](file://reports.js)
- [reports.html](file://reports.html)
- [database.json](file://database.json)
- [reports.css](file://reports.css)
- [dashboard.html](file://dashboard.html)
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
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
This document provides specialized API documentation for analytics endpoints, with a focus on the aggregated pregnancy statistics endpoint GET /api/reports/pregnancy-by-grades. It explains query parameter support for month and year filtering, the response schema including grade-wise breakdown, total counts, and individual report details with teacher information. It also details the aggregation logic, data transformation processes, filtering mechanisms, and integration patterns for frontend analytics dashboards. Performance considerations and optimization strategies for real-time analytics are included.

## Project Structure
The project is a client-server application with a Node.js/Express backend serving static HTML/CSS/JavaScript frontend pages. The analytics endpoint is implemented in the server module and consumed by the reports page.

```mermaid
graph TB
subgraph "Client"
RH["reports.html"]
RC["reports.css"]
RJ["reports.js"]
DH["dashboard.html"]
DJ["dashboard.js"]
MJ["main.js"]
end
subgraph "Server"
SJS["server.js"]
DB["database.json"]
end
RH --> RJ
DH --> DJ
MJ --> SJS
RJ --> SJS
DJ --> SJS
SJS --> DB
```

**Diagram sources**
- [server.js:1-298](file://server.js#L1-L298)
- [reports.js:1-484](file://reports.js#L1-L484)
- [reports.html:1-371](file://reports.html#L1-L371)
- [database.json:1-185](file://database.json#L1-L185)

**Section sources**
- [server.js:1-298](file://server.js#L1-L298)
- [reports.js:1-484](file://reports.js#L1-L484)
- [reports.html:1-371](file://reports.html#L1-L371)
- [database.json:1-185](file://database.json#L1-L185)

## Core Components
- Analytics Endpoint: GET /api/reports/pregnancy-by-grades
- Query Parameters:
  - month (optional): Filters reports by month
  - year (optional): Filters reports by year
- Response Schema:
  - success: Boolean indicating operation success
  - summary: Aggregated analytics object containing:
    - grade10: Sum of pregnancies recorded for Grade 10
    - grade11: Sum of pregnancies recorded for Grade 11
    - grade12: Sum of pregnancies recorded for Grade 12
    - total: Grand total across all grades
    - reports: Array of individual report details with:
      - id: Report identifier
      - month: Report month
      - year: Report year
      - teacherName: Teacher who submitted the report
      - grade10: Grade 10 pregnancies recorded
      - grade11: Grade 11 pregnancies recorded
      - grade12: Grade 12 pregnancies recorded
      - total: Sum of grade10, grade11, grade12 for this report

**Section sources**
- [server.js:247-291](file://server.js#L247-L291)

## Architecture Overview
The analytics endpoint integrates with the frontend reporting page to provide real-time analytics dashboards. The frontend fetches filtered data based on user-selected filters and renders summary cards, charts, and detailed tables.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant ReportsJS as "reports.js"
participant Server as "server.js"
participant DB as "database.json"
Browser->>ReportsJS : User selects month/year filters
ReportsJS->>Server : GET /api/reports/pregnancy-by-grades?month=&year=
Server->>DB : Read reports
Server->>Server : Apply month/year filters
Server->>Server : Aggregate grade totals and compute per-report totals
Server-->>ReportsJS : {success : true, summary}
ReportsJS->>ReportsJS : Update summary cards, chart bars, and table
ReportsJS-->>Browser : Render analytics dashboard
```

**Diagram sources**
- [reports.js:407-428](file://reports.js#L407-L428)
- [server.js:247-291](file://server.js#L247-L291)
- [database.json:90-185](file://database.json#L90-L185)

## Detailed Component Analysis

### Analytics Endpoint Implementation
The endpoint performs dynamic filtering and aggregation:
- Reads all reports from the database
- Applies optional month and year filters
- Computes grade-wise totals and per-report totals
- Returns a structured summary object

```mermaid
flowchart TD
Start(["GET /api/reports/pregnancy-by-grades"]) --> ReadDB["Read reports from database"]
ReadDB --> CheckMonth{"month param present?"}
CheckMonth --> |Yes| FilterMonth["Filter by month"]
CheckMonth --> |No| CheckYear
FilterMonth --> CheckYear{"year param present?"}
CheckYear --> |Yes| FilterYear["Filter by year"]
CheckYear --> |No| Aggregate
FilterYear --> Aggregate["Aggregate grade totals"]
Aggregate --> ComputeTotals["Compute per-report totals"]
ComputeTotals --> BuildResponse["Build summary object"]
BuildResponse --> End(["Return {success: true, summary}"])
```

**Diagram sources**
- [server.js:247-291](file://server.js#L247-L291)

**Section sources**
- [server.js:247-291](file://server.js#L247-L291)

### Frontend Integration Patterns
The frontend implements:
- Filter controls for month and year selection
- Real-time data loading on filter change
- Dynamic rendering of summary cards, bar chart, and detailed table
- Responsive design for analytics visualization

```mermaid
classDiagram
class ReportsPage {
+loadPregnancyByGrades()
+displayPregnancyByGrades(summary)
+updatePregnancySummaryCards(summary)
+updatePregnancyChart(summary)
}
class AnalyticsEndpoint {
+GET /api/reports/pregnancy-by-grades?month&year
+response : {success, summary}
}
ReportsPage --> AnalyticsEndpoint : "fetches data"
```

**Diagram sources**
- [reports.js:407-484](file://reports.js#L407-L484)
- [reports.html:111-228](file://reports.html#L111-L228)

**Section sources**
- [reports.js:407-484](file://reports.js#L407-L484)
- [reports.html:111-228](file://reports.html#L111-L228)

### Response Schema Definition
The endpoint returns a standardized response structure:
- success: Boolean flag indicating operation success
- summary: Object containing:
  - grade10: Number (sum of Grade 10 pregnancies)
  - grade11: Number (sum of Grade 11 pregnancies)
  - grade12: Number (sum of Grade 12 pregnancies)
  - total: Number (grand total across all grades)
  - reports: Array of report objects with:
    - id: Number
    - month: String
    - year: Number
    - teacherName: String
    - grade10: Number
    - grade11: Number
    - grade12: Number
    - total: Number (computed sum)

**Section sources**
- [server.js:261-287](file://server.js#L261-L287)

### Filtering Mechanisms
The endpoint supports optional filtering via query parameters:
- month: String filter (case-sensitive match against report month)
- year: Integer filter (parsed from query string)

Filtering logic:
- If month is provided, filter reports by exact month match
- If year is provided, filter reports by exact year match
- Both filters can be combined for precise analytics scoping

**Section sources**
- [server.js:249-259](file://server.js#L249-L259)

### Data Transformation Processes
The endpoint transforms raw report data into analytics-ready structures:
- Extracts grade-specific pregnancy counts from each report
- Computes per-report totals using grade-wise counts
- Aggregates totals across all filtered reports
- Maintains original report metadata for detailed views

Transformation steps:
1. Initialize summary counters (grade10, grade11, grade12, total)
2. Iterate through filtered reports
3. For each report, extract grade counts and compute per-report total
4. Accumulate totals into summary counters
5. Return summary with reports array and computed totals

**Section sources**
- [server.js:261-287](file://server.js#L261-L287)

## Dependency Analysis
The analytics endpoint depends on:
- Database persistence for report storage
- Express server for HTTP routing and middleware
- Frontend JavaScript for data visualization and user interaction

```mermaid
graph LR
ReportsJS["reports.js"] --> API["/api/reports/pregnancy-by-grades"]
API --> Server["server.js"]
Server --> DB["database.json"]
ReportsHTML["reports.html"] --> ReportsJS
ReportsCSS["reports.css"] --> ReportsHTML
```

**Diagram sources**
- [reports.js:407-428](file://reports.js#L407-L428)
- [server.js:247-291](file://server.js#L247-L291)
- [reports.html:111-228](file://reports.html#L111-L228)

**Section sources**
- [reports.js:407-428](file://reports.js#L407-L428)
- [server.js:247-291](file://server.js#L247-L291)
- [reports.html:111-228](file://reports.html#L111-L228)

## Performance Considerations
For large datasets and real-time analytics, consider these optimization strategies:

- Database-level filtering: Implement indexed lookups for month/year combinations
- Pagination: Add limit/offset parameters for large result sets
- Caching: Cache frequently accessed analytics aggregates
- Client-side pagination: Limit rendered rows in analytics tables
- Debounced filtering: Throttle rapid filter changes to reduce API calls
- Efficient aggregation: Pre-compute aggregates during report creation
- Lazy loading: Load analytics data only when the analytics tab is active

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:

- Server connectivity errors:
  - Verify server is running on port 3000
  - Check CORS configuration for cross-origin requests
  - Confirm database file accessibility

- Empty analytics data:
  - Validate that reports exist in database
  - Check filter parameters for typos
  - Ensure month/year values match database entries

- Frontend rendering issues:
  - Verify DOM elements exist before accessing
  - Check for JavaScript errors in browser console
  - Ensure CSS styles are properly loaded

**Section sources**
- [reports.js:407-428](file://reports.js#L407-L428)
- [server.js:247-291](file://server.js#L247-L291)

## Conclusion
The GET /api/reports/pregnancy-by-grades endpoint provides a robust foundation for analytics dashboards with flexible filtering, comprehensive aggregation, and responsive frontend integration. The implementation supports real-time analytics through efficient data transformation and maintains a clean separation between server-side processing and client-side visualization. For production deployments, consider implementing caching, pagination, and pre-aggregation strategies to optimize performance with larger datasets.