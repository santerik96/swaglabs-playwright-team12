import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { USERS, URLS, MESSAGES } from '../test-data/testData';

test.describe('Authentication & Menu Tests (Santeri)', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('TC-01 [Positive]: Successful standard user login', async ({ page }) => {
    await loginPage.login(USERS.standard.username, USERS.standard.password);
    await expect(page).toHaveURL(URLS.inventory);
    await expect(page.locator('.inventory_list')).toBeVisible();
  });

  test('TC-02 [Negative]: Locked out user receives error banner', async () => {
    await loginPage.login(USERS.locked.username, USERS.locked.password);
    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText(MESSAGES.lockedOutError);
  });

  test('TC-03 [Negative]: Empty credentials show required error', async () => {
    await loginPage.login('', '');
    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText(MESSAGES.usernameRequiredError);
  });

  test('TC-04 [Positive]: Logout via sidebar menu returns to login', async ({ page }) => {
    await loginPage.login(USERS.standard.username, USERS.standard.password);
    await page.locator('#react-burger-menu-btn').click();
    await page.locator('#logout_sidebar_link').click();
    await expect(loginPage.loginButton).toBeVisible();
  });
});
