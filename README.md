# Swag Labs Automated Testing Project (Playwright + TypeScript)

Laurea University of Applied Sciences - Team 12
- Members: Santeri Kukkanen, Petteri Elf, Jani Filman
- Application Under Test: Swag Labs (https://www.saucedemo.com)

## Test Strategy Summary
- Objective: Verify critical e-commerce workflows (authentication, catalog sorting, cart state, and checkout calculation) using repeatable automated tests.
- Architecture: Page Object Model (POM) separating UI locators (pages/), test data/variables (test-data/), and test assertions (tests/).
- Scope: Positive and negative test scenarios covering login, price sorting, form validation, and end-to-end order completion.

## Project Structure
- pages/LoginPage.ts
- pages/InventoryPage.ts
- test-data/testData.ts
- tests/login.spec.ts
- playwright.config.ts
- package.json
- README.md

## Setup & Execution
1. Install dependencies: npm install && npx playwright install chromium
2. Run all tests: npx playwright test
3. View HTML report: npx playwright show-report
