import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { CartCheckoutPage } from '../pages/CartCheckoutPage';
import { USERS } from '../test-data/testData';
import { CHECKOUT_USER, CHECKOUT_MESSAGES } from '../test-data/cartCheckoutData';

test.describe('Shopping Cart and Checkout Tests', () => {
  let loginPage: LoginPage;
  let cartCheckoutPage: CartCheckoutPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    cartCheckoutPage = new CartCheckoutPage(page);

    await loginPage.goto();
    await loginPage.login(USERS.standard.username, USERS.standard.password);
  });

  test('TC-09 Positive: Add product to cart and verify badge counter', {
    tag: ['@positive', '@cart', '@smoke'],
  }, async () => {
    await cartCheckoutPage.addBackpackToCart();
    await expect(cartCheckoutPage.cartBadge).toHaveText('1');
  });

  test('TC-10 Positive: Add multiple products and remove one from cart', {
    tag: ['@positive', '@cart', '@regression'],
  }, async () => {
    await cartCheckoutPage.addBackpackToCart();
    await cartCheckoutPage.addBikeLightToCart();
    await expect(cartCheckoutPage.cartBadge).toHaveText('2');

    await cartCheckoutPage.navigateToCart();
    await cartCheckoutPage.removeBackpackFromCart();
    await expect(cartCheckoutPage.cartBadge).toHaveText('1');
  });

  test('TC-11 Negative: Checkout form required field validation', {
    tag: ['@negative', '@checkout', '@regression'],
  }, async () => {
    await cartCheckoutPage.addBackpackToCart();
    await cartCheckoutPage.navigateToCart();
    await cartCheckoutPage.proceedToCheckout();

    await cartCheckoutPage.fillCheckoutInformationAndContinue(
      '',
      CHECKOUT_USER.lastName,
      CHECKOUT_USER.postalCode
    );

    await expect(cartCheckoutPage.errorMessage).toBeVisible();
    await expect(cartCheckoutPage.errorMessage).toContainText(CHECKOUT_MESSAGES.firstNameRequiredError);
  });

  test('TC-12 Positive: End-to-end checkout with tax calculation', {
    tag: ['@positive', '@checkout', '@smoke', '@regression'],
  }, async () => {
    await cartCheckoutPage.addBackpackToCart();
    await cartCheckoutPage.navigateToCart();
    await cartCheckoutPage.proceedToCheckout();

    await cartCheckoutPage.fillCheckoutInformationAndContinue(
      CHECKOUT_USER.firstName,
      CHECKOUT_USER.lastName,
      CHECKOUT_USER.postalCode
    );

    const { subtotal, tax, total } = await cartCheckoutPage.getSummaryAmounts();
    const calculatedTax = Number((subtotal * 0.08).toFixed(2));
    const calculatedTotal = Number((subtotal + calculatedTax).toFixed(2));

    expect(tax).toBe(calculatedTax);
    expect(total).toBe(calculatedTotal);

    await cartCheckoutPage.finishOrder();
    await expect(cartCheckoutPage.completeHeader).toHaveText(CHECKOUT_MESSAGES.orderCompleteHeader);
  });
});
