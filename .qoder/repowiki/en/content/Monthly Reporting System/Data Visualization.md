# Data Visualization

<cite>
**Referenced Files in This Document**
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
This document focuses on the data visualization components for pregnancy distribution by grade levels. It explains the bar chart implementation with dynamic width calculation, real-time updates, color coding by grade levels, responsive design, and interaction patterns. It also documents the data binding from backend analytics to frontend visual representation, CSS styling patterns, and guidance for customization and extension.

## Project Structure
The visualization is implemented in the reports module:
- reports.html defines the DOM structure for the chart, summary cards, and table.
- reports.js handles data fetching, aggregation, and rendering logic for the chart and summary cards.
- reports.css provides the styling for the chart, bars, labels, and responsive layout.
- server.js exposes the analytics endpoint that aggregates pregnancy counts by grade.
- database.json supplies the underlying dataset used by the server.

```mermaid
graph TB
subgraph "Browser"
HTML["reports.html"]
JS["reports.js"]
CSS["reports.css"]
end
subgraph "Server"
SJS["server.js"]
DB["database.json"]
end
HTML --> JS
JS --> SJS
SJS --> DB
JS --> CSS
```

**Diagram sources**
- [reports.html](file://reports.html)
- [reports.js](file://reports.js)
- [reports.css](file://reports.css)
- [server.js](file://server.js)
- [database.json](file://database.json)

**Section sources**
- [reports.html](file://reports.html)
- [reports.js](file://reports.js)
- [reports.css](file://reports.css)
- [server.js](file://server.js)
- [database.json](file://database.json)

## Core Components
- Pregnancy summary cards: Four cards show grade-specific totals and a grand total.
- Bar chart: Three horizontal bars represent Grade 10, 11, and 12 counts with dynamic widths.
- Data table: Lists per-month breakdown by grade with foot totals.
- Filters: Month/year filters drive real-time updates to the chart and cards.

Key behaviors:
- Dynamic width calculation: Bars scale proportionally to the maximum value among the three grades.
- Real-time updates: Changing filters triggers a reload and re-render.
- Color coding: Each grade has a distinct gradient color for visual differentiation.
- Responsive design: Layout adapts to smaller screens with stacked elements and adjusted spacing.

**Section sources**
- [reports.html](file://reports.html)
- [reports.js](file://reports.js)
- [reports.css](file://reports.css)

## Architecture Overview
The visualization pipeline:
1. User selects month/year filters.
2. reports.js calls the analytics endpoint to fetch aggregated pregnancy data by grade.
3. The server computes grade totals and per-report contributions.
4. reports.js updates summary cards and the bar chart dynamically.
5. The table below reflects the same filtered dataset.

```mermaid
sequenceDiagram
participant U as "User"
participant H as "reports.html"
participant J as "reports.js"
participant S as "server.js"
participant D as "database.json"
U->>H : Change month/year filter
H->>J : loadPregnancyByGrades()
J->>S : GET /api/reports/pregnancy-by-grades?month&year
S->>D : Read reports
S-->>J : {success : true, summary}
J->>J : updatePregnancySummaryCards(summary)
J->>J : updatePregnancyChart(summary)
J-->>H : DOM updated (cards + chart + table)
```

**Diagram sources**
- [reports.html](file://reports.html)
- [reports.js](file://reports.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

## Detailed Component Analysis

### Bar Chart Implementation
The bar chart is composed of three horizontal bars with labels and values:
- Wrapper container with a subtle background and rounded corners.
- Each bar group includes a label, a wrapper with overflow hidden, the animated bar, and a numeric value indicator.
- Colors are applied via dedicated classes for each grade.

Dynamic width calculation:
- The maximum value among the three grades determines the 100% width baseline.
- Each bar’s width is computed as (count / maxVal) * 100%.
- Values are updated alongside widths to reflect current counts.

Real-time updates:
- Filtering triggers a fetch to the analytics endpoint.
- On success, summary totals are rendered into cards and chart bars.

Hover and interaction:
- Summary cards have a hover lift effect.
- Bars animate width transitions for smooth updates.

```mermaid
flowchart TD
Start(["Filter changed"]) --> Fetch["Fetch analytics from /api/reports/pregnancy-by-grades"]
Fetch --> ComputeMax["Compute max of grade10, grade11, grade12"]
ComputeMax --> CalcWidths["Calculate widths:<br/>gradeX / max * 100%"]
CalcWidths --> UpdateBars["Apply widths to bars"]
CalcWidths --> UpdateValues["Update numeric values"]
UpdateBars --> Render["Render updated chart"]
UpdateValues --> Render
Render --> End(["UI updated"])
```

**Diagram sources**
- [reports.js](file://reports.js)
- [reports.html](file://reports.html)
- [reports.css](file://reports.css)

**Section sources**
- [reports.js](file://reports.js)
- [reports.html](file://reports.html)
- [reports.css](file://reports.css)

### Pregnancy Summary Cards
Structure:
- Four cards arranged in a grid with equal width columns.
- Each card contains an icon, a large number, and a short description.
- Hover effect adds a subtle lift for interactivity.

Color coding:
- Each grade card uses a distinct gradient background.
- Grand total card uses a vibrant gradient.

Responsive behavior:
- On small screens, the grid stacks into two rows for readability.

**Section sources**
- [reports.html](file://reports.html)
- [reports.css](file://reports.css)

### Data Binding and Backend Analytics
Backend endpoint:
- Endpoint: GET /api/reports/pregnancy-by-grades
- Query parameters: month, year (optional)
- Aggregation logic:
  - Sum grade10, grade11, grade12 across filtered reports.
  - Build a reports array with per-report grade counts and totals.
  - Compute grand total as the sum of grade totals.

Frontend consumption:
- reports.js constructs the URL with filters.
- On success, it calls updatePregnancySummaryCards and updatePregnancyChart.

**Section sources**
- [server.js](file://server.js)
- [reports.js](file://reports.js)

### Chart Rendering Logic
Rendering steps:
- Compute max value among the three grades.
- Select DOM elements for each bar and value display.
- Apply width styles and update text content.
- Trigger CSS transitions for smooth animations.

Interaction patterns:
- Filters trigger a reload; no manual hover effects are defined for bars.
- Cards support hover for emphasis.

**Section sources**
- [reports.js](file://reports.js)
- [reports.html](file://reports.html)
- [reports.css](file://reports.css)

### Responsive Design Features
Media queries adjust:
- Layout stacking for filters and cards on small screens.
- Font sizes and paddings for tables and modals.
- Grid behavior for summary cards to ensure visibility.

Consistency:
- Flexbox and CSS Grid are used to maintain alignment and spacing across breakpoints.

**Section sources**
- [reports.css](file://reports.css)

### CSS Styling Patterns
Common patterns:
- Gradient backgrounds for cards and bars.
- Rounded corners and subtle shadows for depth.
- Consistent typography scales and spacing units.
- Transition effects for interactive states.

Bar-specific styles:
- Wrapper constrains bar growth and hides overflow.
- Minimum width ensures visibility for low values.
- Smooth width transitions for updates.

Summary cards:
- Icon containers with centered content.
- Hover transforms for feedback.

**Section sources**
- [reports.css](file://reports.css)

## Dependency Analysis
- reports.html depends on reports.js for behavior and reports.css for styling.
- reports.js depends on server.js for data and database.json for the dataset.
- server.js reads database.json and exposes the analytics endpoint.

```mermaid
graph LR
HTML["reports.html"] --> JS["reports.js"]
JS --> CSS["reports.css"]
JS --> SJS["server.js"]
SJS --> DB["database.json"]
```

**Diagram sources**
- [reports.html](file://reports.html)
- [reports.js](file://reports.js)
- [reports.css](file://reports.css)
- [server.js](file://server.js)
- [database.json](file://database.json)

**Section sources**
- [reports.html](file://reports.html)
- [reports.js](file://reports.js)
- [reports.css](file://reports.css)
- [server.js](file://server.js)
- [database.json](file://database.json)

## Performance Considerations
- Efficient DOM updates: Only widths and text content are updated during chart refresh.
- Minimal reflows: Using computed percentages avoids layout thrashing.
- Transition duration: 0.8s ease balances smoothness with responsiveness.
- Data size: Current dataset is small; for larger datasets, consider pagination or client-side caching.

## Troubleshooting Guide
Common issues and resolutions:
- Chart not updating after filter change:
  - Verify the analytics endpoint returns success and summary.
  - Confirm updatePregnancySummaryCards and updatePregnancyChart are invoked.
- Zero or unexpected values:
  - Ensure filters match report records.
  - Check that pregnanciesRecorded fields exist and are numeric.
- Visual anomalies:
  - Confirm CSS classes for bars and cards are present.
  - Validate media queries for small screens.

**Section sources**
- [reports.js](file://reports.js)
- [server.js](file://server.js)

## Conclusion
The pregnancy distribution visualization combines a clean, responsive bar chart with grade-specific summary cards. Dynamic width calculation and real-time updates provide immediate insights into trends across grade levels. The modular structure allows straightforward customization of colors, transitions, and layout while maintaining accessibility and cross-browser compatibility.