# Swag Labs Automated Testing Project (Playwright + TypeScript)

Laurea University of Applied Sciences - Team 12
- Members: Santeri Kukkanen, Petteri Elf, Jani Filman
- Application Under Test: Swag Labs (https://www.saucedemo.com)


## Test Strategy Summary
- Objective: Verify critical e-commerce workflows (authentication, catalog sorting, cart state, and checkout calculation) using repeatable automated tests.
- Architecture: Page Object Model (POM) separating UI locators (pages/), test data/variables (test-data/), and test assertions (tests/).
- Scope: Positive and negative test scenarios covering login, price sorting, form validation, and end-to-end order completion.

## Project Structure
- `pages/LoginPage.ts` (Santeri K)
- `pages/CartCheckoutPage.ts` (Petteri E)
- `test-data/testData.ts` (Santeri K)
- `test-data/cartCheckoutData.ts` (Petteri E)
- `tests/login.spec.ts` (Santeri K)
- `tests/cartAndCheckout.spec.ts` (Petteri E)
- `playwright.config.ts`
- `package.json`
- `README.md`

## Setup & Execution
1. Install dependencies: `npm install`
2. Install Playwright browsers: `npx playwright install`
3. Run all tests (headless by default): `npx playwright test`
4. Run all tests with visible browser: `npx playwright test --headed`
5. Run a specific test file: `npx playwright test tests/cartAndCheckout.spec.ts`
6. Run by tag: `npx playwright test --grep @smoke`
7. Open interactive UI mode: `npx playwright test --ui`
8. View HTML test report: `npx playwright show-report`

## Test Case Overview (TC-01 to TC-12)

### Santeri K: Authentication & Navigation (`tests/login.spec.ts`)

| Playwright test | Test Plan reference | Type | What it verifies |
|---|---|---|---|
| TC-01 Successful Standard Login | TS-01 / TC-01 | Positive | Valid credentials (`standard_user`) redirect to inventory page |
| TC-02 Locked Out User Error | TS-01 / TC-02 | Negative | `locked_out_user` displays locked out error message |
| TC-03 Invalid / Empty Credentials | new (extends TS-01) | Negative | Missing or wrong credentials display appropriate error banner |
| TC-04 Logout via Side Menu | TS-02 / TC-07 | Positive | Opening burger menu and clicking Logout returns to login screen |

### Petteri E: Shopping Cart & Checkout (`tests/cartAndCheckout.spec.ts`)

| Playwright test | Test Plan reference | Type | What it verifies |
|---|---|---|---|
| TC-09 Add Product To Cart And Verify Badge Counter | TS-04 / TC-04 | Positive | Adding a single product updates the cart badge counter to 1 |
| TC-10 Add Multiple Products And Remove One From Cart | new | Positive | Adding two products and removing one updates the badge to 1 |
| TC-11 Checkout Form Required Field Validation | TS-05 / TC-06 | Negative | Submitting checkout form without First Name displays required error banner |
| TC-12 End-To-End Checkout With Tax Calculation | TS-05 / TC-05 | Positive | Full checkout flow, 8% tax calculation ($2.40), total ($32.39), and order confirmation |
