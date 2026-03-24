# Automated Testing Portfolio Project

This repository is a small end-to-end automation testing showcase built with Node.js, Express, Mocha, Chai, `chai-http`, and Zombie.js.

It began as a learning boilerplate and was refactored into a portfolio project that demonstrates practical QA automation skills:

- API testing with positive, negative, and edge-case scenarios
- UI automation for a browser-based form workflow
- regression coverage for business rules and request handling
- maintainable test design through reusable helper functions
- CI-ready test execution with GitHub Actions

## Project Goal

The goal of this project is to show how I approach automation testing on a small web application by combining:

- unit tests for isolated business logic
- functional tests for API and UI behavior
- regression tests for previously risky scenarios
- stable local execution and repeatable CI execution

## Application Under Test

The application is a simple explorer lookup service with both API and UI layers.

### Endpoints

- `GET /hello`
  Returns a plain-text greeting.
- `GET /health`
  Returns a simple health-check response.
- `PUT /travellers`
  Accepts a traveller surname and returns explorer details as JSON.
- `GET /`
  Serves a small frontend page that submits a surname and displays the result.

## Testing Strategy

### 1. Unit testing

Unit tests validate logic that should remain stable regardless of transport or UI:

- input normalization
- traveller lookup behavior
- filtering logic used by the custom test API

Why this matters:
These tests run fast, isolate failures clearly, and support safe refactoring.

### 2. Functional testing

Functional tests validate the application the way a user or client would interact with it:

- API requests using `chai-http`
- UI form submission using `Zombie.js`
- DOM assertions after asynchronous updates

Why this matters:
This layer verifies that the integrated system behaves correctly, not just individual functions.

### 3. Regression testing

Regression tests cover scenarios that often break during maintenance:

- unsupported surnames
- empty request payloads
- extra whitespace in input
- health-check availability
- static asset delivery

Why this matters:
Regression coverage reduces the risk of reintroducing previously fixed defects.

## Test Coverage Summary

The suite currently covers:

- business-rule validation
- API response status and payloads
- browser-based UI flow
- smoke checks for key routes
- negative and edge-case scenarios

Current status:

- 25 passing tests

## Project Structure

```text
.
|-- public/
|   |-- client.js
|   `-- style.css
|-- tests/
|   |-- 1_unit-tests.js
|   |-- 2_functional-tests.js
|   |-- 3_regression-tests.js
|   `-- helpers/
|       `-- zombie-windows-patch.js
|-- views/
|   `-- index.html
|-- server.js
|-- package.json
`-- README.md
```

## Tech Stack

- Node.js
- Express
- Mocha
- Chai
- chai-http
- Zombie.js
- GitHub Actions

## Getting Started

Install dependencies:

```bash
npm install
```

Run the full test suite:

```bash
npm test
```

Start the application locally:

```bash
npm start
```

## Available Scripts

- `npm test` runs the full test suite
- `npm run test:unit` runs unit tests only
- `npm run test:functional` runs functional and regression tests
- `npm run test:watch` reruns tests while developing

## CI

The project includes a GitHub Actions workflow that automatically runs the suite on pushes and pull requests.

This reflects a real automation workflow where test feedback is part of the development pipeline instead of being executed manually only.

## Key Improvements Made

Compared to the original learning boilerplate, this project now includes:

- refactored business logic for easier testing
- a dedicated health endpoint for smoke checks
- meaningful unit tests instead of assertion practice placeholders
- broader API and UI scenario coverage
- regression tests for edge cases
- Windows compatibility support for local Zombie.js execution
- clearer project documentation for reviewer onboarding

## Why This Project Fits an Automation Tester Portfolio

- It demonstrates both API and UI automation in one repository.
- It shows test design beyond happy-path checks.
- It reflects maintainability concerns, not only test execution.
- It includes CI integration, which is expected in real QA workflows.
- It documents the reasoning behind the test strategy.

## Future Enhancements

- add HTML test reporting
- add data-driven scenario coverage
- introduce page-object style abstractions if the UI grows
- add performance or contract-testing checks
