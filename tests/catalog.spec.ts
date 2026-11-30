import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { ProductDetailsPage } from '../pages/ProductDetailsPage';
import { USERS, URLS } from '../test-data/testData';
import { PROBLEM_USER, SORT_OPTIONS, CATALOG } from '../test-data/catalogData';

test.describe('Catalog Sorting and Product Details Tests', () => {
  let inventoryPage: InventoryPage;

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    inventoryPage = new InventoryPage(page);

    await loginPage.goto();
    await loginPage.login(USERS.standard.username, USERS.standard.password);
    await expect(page).toHaveURL(URLS.inventory);
  });

  test('TC-05 Positive: Sort products by price low to high', {
    tag: ['@positive', '@catalog', '@sorting', '@regression'],
  }, async () => {
    await inventoryPage.sortBy(SORT_OPTIONS.priceLowHigh);

    // Web-first: wait until the cheapest item is first, then read the whole list
    await expect(inventoryPage.itemPrices.first()).toHaveText(`$${CATALOG.cheapestPrice}`);
    const prices = await inventoryPage.getPrices();
    expect(prices).toHaveLength(CATALOG.productCount);
    // Non-strict: two products cost $15.99, so equal neighbours are valid
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
    expect(prices[prices.length - 1]).toBe(CATALOG.priciestPrice);
  });

  test('TC-06 Positive: Sort products by name Z to A', {
    tag: ['@positive', '@catalog', '@sorting', '@regression'],
  }, async () => {
    await inventoryPage.sortBy(SORT_OPTIONS.nameZA);

    await expect(inventoryPage.itemNames.first()).toHaveText(CATALOG.firstProductZA);
    const names = await inventoryPage.getNames();
    expect(names).toHaveLength(CATALOG.productCount);
    expect(names).toEqual([...names].sort().reverse());
    expect(names[names.length - 1]).toBe(CATALOG.lastProductZA);
  });

  test('TC-07 Positive: Product details page matches catalog title and price', {
    tag: ['@positive', '@catalog', '@product-details', '@regression'],
  }, async ({ page }) => {
    const details = new ProductDetailsPage(page);

    const catalogName = await inventoryPage.getCardName(CATALOG.detailProduct);
    const catalogPrice = await inventoryPage.getCardPrice(CATALOG.detailProduct);
    await inventoryPage.openProduct(CATALOG.detailProduct);

    await expect(page).toHaveURL(/.*inventory-item\.html\?id=\d+/);
    await expect(details.name).toHaveText(catalogName);
    await expect(details.price).toHaveText(catalogPrice);
    await expect(details.backButton).toBeVisible();
  });

  test('TC-08a Control: standard_user has no broken product images', {
    tag: ['@positive', '@images', '@regression'],
  }, async () => {
    // Control for TC-08: proves the detection does not give false positives.
    await expect(inventoryPage.items).toHaveCount(CATALOG.productCount);

    const broken = await inventoryPage.getBrokenImages(CATALOG.placeholderImageMark);
    expect(broken, `Broken images for standard_user: ${broken.join(', ')}`).toEqual([]);

    const sources = await inventoryPage.getImageSources();
    expect(new Set(sources).size).toBe(CATALOG.productCount);
  });
});

test.describe('problem_user Image Tests', () => {
  test('TC-08 Negative: Broken product images are detected for problem_user', {
    tag: ['@negative', '@problem-user', '@images', '@known-issue'],
  }, async ({ page }) => {
    // Special case: problem_user is a deliberately glitchy persona. The test PASSES when the
    // defect (every product showing the same placeholder image) is detected.
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    await loginPage.goto();
    await loginPage.login(PROBLEM_USER.username, PROBLEM_USER.password);
    await expect(page).toHaveURL(URLS.inventory);
    await expect(inventoryPage.items).toHaveCount(CATALOG.productCount);

    const broken = await inventoryPage.getBrokenImages(CATALOG.placeholderImageMark);
    console.log('Broken images for problem_user:\n' + broken.join('\n'));
    expect(broken, 'No broken product images detected for problem_user').toHaveLength(CATALOG.productCount);

    const sources = await inventoryPage.getImageSources();
    expect(new Set(sources).size).toBe(1);
  });
});
