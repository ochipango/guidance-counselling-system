# Shared Styling Architecture

<cite>
**Referenced Files in This Document**
- [main.css](file://main.css)
- [dashboard.css](file://dashboard.css)
- [reports.css](file://reports.css)
- [index.html](file://index.html)
- [dashboard.html](file://dashboard.html)
- [reports.html](file://reports.html)
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)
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
This document describes the shared CSS architecture across three Single Page Applications (SPAs): the login interface, the dashboard, and the reports interface. It explains the base styles in main.css, component-specific styling in dashboard.css and reports.css, responsive design principles, CSS architecture patterns, cross-browser compatibility considerations, and methodologies such as BEM naming conventions, CSS custom properties, and component isolation strategies. It also covers performance optimization through CSS minification, critical path optimization, and maintainability patterns for large-scale styling.

## Project Structure
The project follows a simple, static-file architecture with three HTML pages, three CSS files, and three JavaScript files. Each SPA shares a common base stylesheet and augments it with interface-specific styles.

```mermaid
graph TB
subgraph "Static Assets"
HTML_Index["index.html"]
HTML_Dashboard["dashboard.html"]
HTML_Reports["reports.html"]
CSS_Main["main.css"]
CSS_Dashboard["dashboard.css"]
CSS_Reports["reports.css"]
JS_Main["main.js"]
JS_Dashboard["dashboard.js"]
JS_Reports["reports.js"]
Server["server.js"]
DB["database.json"]
end
HTML_Index --> CSS_Main
HTML_Dashboard --> CSS_Dashboard
HTML_Reports --> CSS_Reports
HTML_Index --> JS_Main
HTML_Dashboard --> JS_Dashboard
HTML_Reports --> JS_Reports
JS_Main --> Server
JS_Dashboard --> Server
JS_Reports --> Server
Server --> DB
```

**Diagram sources**
- [index.html](file://index.html)
- [dashboard.html](file://dashboard.html)
- [reports.html](file://reports.html)
- [main.css](file://main.css)
- [dashboard.css](file://dashboard.css)
- [reports.css](file://reports.css)
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

**Section sources**
- [index.html](file://index.html)
- [dashboard.html](file://dashboard.html)
- [reports.html](file://reports.html)
- [main.css](file://main.css)
- [dashboard.css](file://dashboard.css)
- [reports.css](file://reports.css)
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

## Core Components
- Base styles: Reset, global typography, color scheme, layout foundations, and reusable utility classes are defined in main.css.
- Dashboard-specific styles: Container, header, actions, stats, table, modals, and responsive adjustments are defined in dashboard.css.
- Reports-specific styles: Container, header, breadcrumb, filters, overview cards, tables, modals, and specialized pregnancy-by-grades module are defined in reports.css.
- Shared patterns: Consistent use of utility classes, button variants, form groups, and grid layouts across all SPAs.

Key shared patterns:
- Global reset and box sizing normalization.
- Typography and color palette derived from gradient backgrounds and consistent brand colors.
- Flexbox and CSS Grid for layout composition.
- Modal animations and transitions for interactive components.
- Responsive breakpoints targeting mobile-first design.

**Section sources**
- [main.css](file://main.css)
- [dashboard.css](file://dashboard.css)
- [reports.css](file://reports.css)

## Architecture Overview
The styling architecture is layered:
- Base layer: main.css defines global resets, typography, colors, and foundational utilities.
- Component layer: dashboard.css and reports.css extend the base with interface-specific components.
- Integration layer: HTML pages link to their respective stylesheets and JavaScript for dynamic behavior.

```mermaid
graph TB
Base["Base Styles<br/>main.css"]
Dash["Dashboard Styles<br/>dashboard.css"]
Rep["Reports Styles<br/>reports.css"]
Base --> Dash
Base --> Rep
Dash --> Dash_HTML["dashboard.html"]
Rep --> Rep_HTML["reports.html"]
Base --> Index_HTML["index.html"]
Dash --> Dash_JS["dashboard.js"]
Rep --> Rep_JS["reports.js"]
Base --> Main_JS["main.js"]
Dash_JS --> Server["server.js"]
Rep_JS --> Server
Main_JS --> Server
Server --> DB["database.json"]
```

**Diagram sources**
- [main.css](file://main.css)
- [dashboard.css](file://dashboard.css)
- [reports.css](file://reports.css)
- [index.html](file://index.html)
- [dashboard.html](file://dashboard.html)
- [reports.html](file://reports.html)
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

## Detailed Component Analysis

### Base Styles (main.css)
- Resets and box model: Normalized margins and paddings with border-box sizing.
- Body and forms: Centered layout, gradient background, form container with shadow and rounded corners.
- Typography: Consistent font stack, heading sizes, and paragraph spacing.
- Inputs and buttons: Unified focus states, transitions, and hover effects.
- Color scheme: Brand gradient for buttons and highlights; neutral backgrounds and text colors.

BEM usage patterns observed:
- Block-level containers (e.g., form) and element-level children (labels, inputs).
- Modifier-like states (hover, focus) applied to base elements.

Cross-browser considerations:
- Vendor prefixes are not present; modern browsers support flexbox and gradients used here.
- Focus-visible behavior is implicit; consider explicit focus styles if accessibility is a concern.

**Section sources**
- [main.css](file://main.css)

### Dashboard Styles (dashboard.css)
- Layout: Container with max-width and centered content; header with user info and navigation links.
- Actions: Primary and secondary buttons with hover transforms and shadows.
- Stats: Grid-based stat cards with gradient backgrounds and centered text.
- Table: Collapsible table with hover effects and responsive adjustments.
- Modals: Animated fade-in and slide-in, with close controls and form groups.
- Forms: Grouped inputs with labels and focus states; action buttons aligned.
- Details grid: Responsive grid for displaying teacher details.
- Responsive: Media query adjusts header layout, search box, table font size, and padding for smaller screens.

BEM usage patterns:
- Blocks: header, main-content, actions-section, stats-section, table-section, modal, form-group, details-grid.
- Elements: header-content, nav-link, logout-btn, stat-card, teachers-table, modal-content, form-actions, detail-item.
- Variants: btn-primary, btn-secondary, btn-small, btn-view, btn-edit, btn-delete.

Responsive design principles:
- Mobile-first approach with media queries targeting 768px breakpoint.
- Flexible grids and wrapping sections adapt to narrow screens.

**Section sources**
- [dashboard.css](file://dashboard.css)
- [dashboard.html](file://dashboard.html)

### Reports Styles (reports.css)
- Layout: Similar container and header structure; breadcrumb navigation included.
- Filters: Select-based filters for month, year, and teacher with focus states.
- Overview: Grid-based cards mirroring dashboard stats.
- Table: Reports table with badges for pregnancy counts and grouped attendance metrics.
- Modals: Large modal variant for detailed views; form rows using CSS Grid.
- Report details: Boxed detail blocks with labels and values.
- Pregnancy-by-grades module: Dedicated section with summary cards, bar chart visualization, and a table with totals.
- Responsive: Adjusts filters to column layout, table font sizes, and modal margins.

BEM usage patterns:
- Blocks: header, breadcrumb, main-content, actions-section, overview-section, table-section, modal, form-row, detail-box, pregnancy-grades-section, pregnancy-chart-container.
- Variants: btn-primary, btn-secondary, btn-danger, btn-small, btn-view, btn-edit, btn-delete, modal-large, overview-card, stat-card.

**Section sources**
- [reports.css](file://reports.css)
- [reports.html](file://reports.html)

### Component Isolation Strategies
- Scoped selectors: Each interface uses class names scoped to its block (e.g., .dashboard-specific classes vs. .reports-specific classes).
- Minimal global pollution: Base styles are kept minimal and non-destructive.
- Utility-first approach: Buttons, form groups, and grid utilities reduce duplication and promote reuse.

### Styling Methodology
- BEM naming conventions: Blocks, elements, and modifiers are consistently used across stylesheets.
- CSS custom properties: Not currently used; colors and gradients are repeated in styles.
- Component isolation: Each SPA’s stylesheet is loaded only by its HTML page, preventing cross-pollution.

**Section sources**
- [dashboard.css](file://dashboard.css)
- [reports.css](file://reports.css)

## Architecture Overview

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant HTML as "HTML Page"
participant CSS as "Stylesheet"
participant JS as "JavaScript"
participant Server as "Express Server"
participant DB as "database.json"
Browser->>HTML : Request page
HTML->>CSS : Link stylesheet
CSS-->>Browser : Apply base and component styles
HTML->>JS : Load script
JS->>Server : Fetch data (GET /api/...)
Server-->>JS : Return JSON data
JS->>Browser : Update DOM with styled components
JS->>Server : Mutate data (POST/PUT/DELETE)
Server-->>JS : Confirm operation
JS->>Browser : Re-render with updated styles
```

**Diagram sources**
- [index.html](file://index.html)
- [dashboard.html](file://dashboard.html)
- [reports.html](file://reports.html)
- [main.css](file://main.css)
- [dashboard.css](file://dashboard.css)
- [reports.css](file://reports.css)
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

## Detailed Component Analysis

### Dashboard Component Analysis
- Header: Contains branding, user greeting, navigation link, and logout button.
- Actions: Primary and secondary buttons, plus a flexible search box.
- Stats: Three stat cards with gradient backgrounds and centered values.
- Table: Scrollable wrapper for the teachers table with hover effects and action buttons.
- Modals: Add/edit teacher modal and view details modal with form groups and action buttons.
- Responsive: Adjusts layout and spacing for mobile devices.

```mermaid
flowchart TD
Start(["Page Load"]) --> Init["Initialize Session and Load Data"]
Init --> RenderHeader["Render Header with User Info"]
RenderHeader --> RenderStats["Render Stats Cards"]
RenderStats --> RenderTable["Render Teachers Table"]
RenderTable --> Interact{"User Interaction?"}
Interact --> |Add/Edit| OpenModal["Open Modal"]
Interact --> |View| OpenDetails["Open Details Modal"]
Interact --> |Search| FilterTable["Filter Teachers"]
Interact --> |Logout| ClearSession["Clear Session"]
OpenModal --> SubmitForm["Submit Form"]
SubmitForm --> UpdateList["Refresh Teachers List"]
OpenDetails --> EditAction["Edit Action"]
EditAction --> OpenModal
FilterTable --> RenderTable
ClearSession --> Redirect["Redirect to Login"]
UpdateList --> RenderStats
RenderStats --> RenderTable
```

**Diagram sources**
- [dashboard.html](file://dashboard.html)
- [dashboard.css](file://dashboard.css)
- [dashboard.js](file://dashboard.js)

**Section sources**
- [dashboard.html](file://dashboard.html)
- [dashboard.css](file://dashboard.css)
- [dashboard.js](file://dashboard.js)

### Reports Component Analysis
- Header and Breadcrumb: Navigation and context breadcrumbs.
- Filters: Month, year, and teacher filters with dynamic population.
- Overview: Cards summarizing total reports, pregnancies, and guidance sessions.
- Table: Reports table with badges and grouped attendance metrics.
- Modals: Add/edit report modal and view report modal with detailed sections.
- Pregnancy-by-grades: Dedicated module with summary cards, bar chart visualization, and a table with totals.
- Responsive: Adapts filters, table, and modal layouts for smaller screens.

```mermaid
sequenceDiagram
participant User as "User"
participant Page as "Reports Page"
participant Filters as "Filters"
participant Table as "Reports Table"
participant Modal as "Report Modal"
participant Server as "Express Server"
User->>Page : Load Reports
Page->>Server : GET /api/reports
Server-->>Page : Reports JSON
Page->>Table : Render Reports
User->>Filters : Change Month/Year/Teacher
Filters->>Page : Trigger Filter
Page->>Server : GET filtered reports
Server-->>Page : Filtered JSON
Page->>Table : Update Table
User->>Modal : Open Add/Edit
Modal->>Server : POST/PUT Report
Server-->>Modal : Success
Modal-->>Page : Close and Refresh
```

**Diagram sources**
- [reports.html](file://reports.html)
- [reports.css](file://reports.css)
- [reports.js](file://reports.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

**Section sources**
- [reports.html](file://reports.html)
- [reports.css](file://reports.css)
- [reports.js](file://reports.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

### Conceptual Overview
- Shared base styles provide a consistent foundation across all SPAs.
- Component-specific styles encapsulate interface concerns while maintaining cohesion.
- Responsive design ensures usability across device sizes.
- JavaScript dynamically updates the DOM, leveraging CSS for presentation.

```mermaid
graph TB
Base["Base Styles<br/>main.css"]
Dash["Dashboard Styles<br/>dashboard.css"]
Rep["Reports Styles<br/>reports.css"]
Resp["Responsive Breakpoints<br/>768px"]
Base --> Dash
Base --> Rep
Resp --> Dash
Resp --> Rep
```

[No sources needed since this diagram shows conceptual workflow, not actual code structure]

[No sources needed since this section doesn't analyze specific source files]

## Dependency Analysis
- HTML pages depend on their respective CSS files for styling.
- JavaScript files depend on the Express server for data operations.
- The server reads from and writes to the database.json file.

```mermaid
graph LR
HTML_Index["index.html"] --> CSS_Main["main.css"]
HTML_Dashboard["dashboard.html"] --> CSS_Dashboard["dashboard.css"]
HTML_Reports["reports.html"] --> CSS_Reports["reports.css"]
JS_Main["main.js"] --> Server["server.js"]
JS_Dashboard["dashboard.js"] --> Server
JS_Reports["reports.js"] --> Server
Server --> DB["database.json"]
```

**Diagram sources**
- [index.html](file://index.html)
- [dashboard.html](file://dashboard.html)
- [reports.html](file://reports.html)
- [main.css](file://main.css)
- [dashboard.css](file://dashboard.css)
- [reports.css](file://reports.css)
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

**Section sources**
- [index.html](file://index.html)
- [dashboard.html](file://dashboard.html)
- [reports.html](file://reports.html)
- [main.css](file://main.css)
- [dashboard.css](file://dashboard.css)
- [reports.css](file://reports.css)
- [main.js](file://main.js)
- [dashboard.js](file://dashboard.js)
- [reports.js](file://reports.js)
- [server.js](file://server.js)
- [database.json](file://database.json)

## Performance Considerations
- CSS minification: Compress stylesheets to reduce transfer size and improve load times.
- Critical path optimization: Inline critical CSS for above-the-fold content and defer non-critical styles.
- Maintainability patterns: 
  - Use a consistent naming convention (BEM) to prevent selector conflicts.
  - Prefer utility classes for common patterns to reduce duplication.
  - Keep base styles minimal and component-specific styles scoped to their interfaces.
- Cross-browser compatibility: Test with target browsers; consider vendor prefixes if legacy support is required.
- Asset delivery: Combine and minify CSS for production builds; leverage caching headers.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common styling issues and resolutions:
- Selector specificity conflicts: Ensure component-specific selectors are sufficiently specific and avoid overly broad base styles.
- Responsive layout breakage: Verify media queries and ensure flex/grid fallbacks are considered.
- Modal visibility: Confirm display properties and z-index stacking contexts.
- Button hover/focus states: Ensure transitions and focus outlines remain accessible.

**Section sources**
- [dashboard.css](file://dashboard.css)
- [reports.css](file://reports.css)
- [main.css](file://main.css)

## Conclusion
The shared CSS architecture establishes a clean separation between base styles and interface-specific styling, enabling maintainability and scalability across multiple SPAs. By adhering to BEM conventions, isolating components, and implementing responsive design, the system remains robust and extensible. Adopting performance optimizations such as CSS minification and critical path optimization will further enhance user experience.