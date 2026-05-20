# Getting Started

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [server.js](file://server.js)
- [index.html](file://index.html)
- [main.js](file://main.js)
- [dashboard.html](file://dashboard.html)
- [dashboard.js](file://dashboard.js)
- [reports.html](file://reports.html)
- [reports.js](file://reports.js)
- [database.json](file://database.json)
- [main.css](file://main.css)
- [dashboard.css](file://dashboard.css)
- [reports.css](file://reports.css)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Prerequisites](#prerequisites)
3. [Installation](#installation)
4. [Local Server Setup](#local-server-setup)
5. [Initial Application Launch](#initial-application-launch)
6. [First-Time Login](#first-time-login)
7. [Basic Navigation](#basic-navigation)
8. [Default Credentials and Roles](#default-credentials-and-roles)
9. [Troubleshooting](#troubleshooting)
10. [Conclusion](#conclusion)

## Introduction
This guide helps you set up and run the Guidance and Counselling System locally. It covers installing prerequisites, cloning and preparing the repository, starting the server, logging in, and navigating the three main interfaces: Authentication, Dashboard, and Reports.

## Prerequisites
- Node.js installed on your machine. The project uses Express, CORS, and body-parser, which are declared as dependencies.
- npm (Node Package Manager) included with Node.js.
- A modern web browser to access the application.

Key indicators from the repository:
- Dependencies include Express, CORS, and body-parser.
- Scripts define how to start the server and development mode.

**Section sources**
- [package.json:13-17](file://package.json#L13-L17)
- [package.json:6-8](file://package.json#L6-L8)

## Installation
Follow these steps to prepare the project locally:

1. Clone the repository to your local machine.
2. Navigate into the project directory.
3. Install dependencies using npm:
   - Run: npm install
4. Verify that node_modules was created and contains the expected packages.

Notes:
- The project’s package.json defines scripts for starting the server and development mode.
- The server listens on port 3000 by default.

**Section sources**
- [package.json:6-8](file://package.json#L6-L8)
- [server.js:8](file://server.js#L8)

## Local Server Setup
Two ways to run the server:

- Production mode:
  - Command: npm start
  - Starts the server using Node.js and Express.

- Development mode:
  - Command: npm run dev
  - Starts the server with nodemon for automatic restarts during development.

After starting the server, you should see console logs indicating the server is running and the database path.

**Section sources**
- [package.json:6-8](file://package.json#L6-L8)
- [server.js:296-299](file://server.js#L296-L299)

## Initial Application Launch
Open your browser and go to:
- http://localhost:3000

You will land on the Authentication page. If the server is not running, the browser will show a connection error.

**Section sources**
- [server.js:8](file://server.js#L8)

## First-Time Login
- On the Authentication page, enter a username and password.
- Click Submit to log in.
- Successful login redirects you to the Dashboard.

Important:
- The login endpoint validates credentials against the database.
- The application stores the current user in session storage.

**Section sources**
- [index.html:11-28](file://index.html#L11-L28)
- [main.js:12-77](file://main.js#L12-L77)
- [server.js:29-49](file://server.js#L29-L49)

## Basic Navigation
Once logged in, you can navigate between the main interfaces:

- From the Authentication page:
  - Enter credentials and click Submit to reach the Dashboard.

- From the Dashboard:
  - Use the “Reports” link in the header to switch to the Reports interface.
  - Use the “Logout” button to return to the Authentication page.

- From the Reports page:
  - Use the breadcrumb “Dashboard > Monthly Reports” to return to the Dashboard.
  - Use the “Logout” button to return to the Authentication page.

Navigation is handled by client-side JavaScript and HTML links.

**Section sources**
- [dashboard.html:17-18](file://dashboard.html#L17-L18)
- [reports.html:26](file://reports.html#L26)
- [main.js:63-65](file://main.js#L63-L65)
- [dashboard.js:232-237](file://dashboard.js#L232-L237)
- [reports.js:378-383](file://reports.js#L378-L383)

## Default Credentials and Roles
The database includes predefined users with roles. Use these for testing:

- Administrator
  - Username: admin
  - Password: admin123
  - Role: administrator

- Teachers
  - Username: teacher1
    - Password: teacher123
    - Role: teacher
  - Username: john
    - Password: john123
    - Role: teacher
  - Username: sarah
    - Password: sarah123
    - Role: teacher

- Coordinator
  - Username: coordinator
  - Password: coord123
  - Role: coordinator

These credentials are validated by the login endpoint against the database.

**Section sources**
- [database.json:58-88](file://database.json#L58-L88)
- [server.js:30-49](file://server.js#L30-L49)

## Troubleshooting
Common issues and resolutions:

- Server does not start:
  - Ensure Node.js is installed and accessible from your terminal.
  - Run npm install to install dependencies.
  - Confirm port 3000 is free; otherwise, change the port in server.js.

- Browser shows connection errors:
  - Verify the server is running with npm start or npm run dev.
  - Check that the browser is pointing to http://localhost:3000.

- Login fails:
  - Ensure the server is running before attempting to log in.
  - Verify credentials match entries in the database.
  - Check for typos in the username or password.

- Session not persisting:
  - The application uses sessionStorage to keep the logged-in user. Clear browser cache or disable extensions that block storage if needed.

- Static assets not loading:
  - The server serves static files from the project root. Ensure CSS and JS files are present and named correctly.

**Section sources**
- [server.js:8](file://server.js#L8)
- [main.js:70-76](file://main.js#L70-L76)
- [database.json:58-88](file://database.json#L58-L88)

## Conclusion
You now have the Guidance and Counselling System running locally. Use the provided credentials to log in, explore the Dashboard and Reports interfaces, and leverage the built-in navigation to move between pages. If you encounter issues, refer to the troubleshooting section to resolve common problems.