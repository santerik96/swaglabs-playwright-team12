import { Page, Locator } from '@playwright/test';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

export class InventoryPage {
  readonly page: Page;
  readonly inventoryList: Locator;
  readonly sortDropdown: Locator;
  readonly items: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly itemImages: Locator;

  constructor(page: Page) {
    this.page = page;
    this.inventoryList = page.locator('[data-test="inventory-list"]');
    this.sortDropdown = page.locator('[data-test="product-sort-container"]');
    this.items = page.locator('[data-test="inventory-item"]');
    this.itemNames = page.locator('[data-test="inventory-item-name"]');
    this.itemPrices = page.locator('[data-test="inventory-item-price"]');
    this.itemImages = page.locator('img.inventory_item_img');
  }

  async sortBy(option: SortOption) {
    await this.sortDropdown.selectOption(option);
  }

  async getNames(): Promise<string[]> {
    return (await this.itemNames.allTextContents()).map((t) => t.trim());
  }

  /** Prices as numbers, in page order ("$29.99" -> 29.99). */
  async getPrices(): Promise<number[]> {
    const texts = await this.itemPrices.allTextContents();
    return texts.map((t) => parseFloat(t.replace('$', '').trim()));
  }

  /** The catalog card of one product, found by its exact name. */
  productCard(name: string): Locator {
    return this.items.filter({ has: this.page.getByText(name, { exact: true }) });
  }

  async getCardName(name: string): Promise<string> {
    return (await this.productCard(name).locator('[data-test="inventory-item-name"]').innerText()).trim();
  }

  async getCardPrice(name: string): Promise<string> {
    return (await this.productCard(name).locator('[data-test="inventory-item-price"]').innerText()).trim();
  }

  async openProduct(name: string) {
    await this.productCard(name).locator('[data-test="inventory-item-name"]').click();
  }

  /** Image src of every product card, in page order. */
  async getImageSources(): Promise<string[]> {
    const sources = await this.itemImages.evaluateAll((imgs) =>
      imgs.map((img) => (img as HTMLImageElement).getAttribute('src') ?? ''),
    );
    return sources;
  }

  /**
   * Products whose image is defective: placeholder image, failed to load
   * (naturalWidth 0) or missing src. Waits for all images to finish loading first,
   * so slow loading is not reported as a defect.
   * Returns "<alt> -> <src>" strings.
   */
  async getBrokenImages(placeholderMark: string): Promise<string[]> {
    return this.itemImages.evaluateAll(async (imgs, mark) => {
      const images = imgs as HTMLImageElement[];
      await Promise.all(
        images.map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise<void>((resolve) => {
                img.addEventListener('load', () => resolve(), { once: true });
                img.addEventListener('error', () => resolve(), { once: true });
              }),
        ),
      );
      return images
        .filter((img) => !img.getAttribute('src') || img.src.includes(mark) || img.naturalWidth === 0)
        .map((img) => `${img.alt} -> ${img.getAttribute('src')}`);
    }, placeholderMark);
  }
}
