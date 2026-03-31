import { chromium, Browser, Page } from 'playwright';
import { createObjectCsvWriter } from 'csv-writer';
import * as fs from 'fs';
import {
  ErrorLogger,
  ProductData,
  SKU,
  sleep,
  loadSkus,
  parsePrice,
  sanitizeForCsv,
} from './utils';

class WebScraper {
  private browser: Browser | null = null;
  private errorLogger: ErrorLogger;
  private products: ProductData[] = [];
  private maxRetries = 3;
  private retryDelay = 2000; // milliseconds

  constructor() {
    this.errorLogger = new ErrorLogger('errors.log');
  }

  /**
   * Initialize browser
   */
  async initBrowser(): Promise<void> {
    try {
      this.browser = await chromium.launch({
        headless: true,
        timeout: 30000,
      });
      console.log('Browser initialized successfully');
    } catch (error) {
      this.errorLogger.logGeneral(
        `Failed to initialize browser: ${error instanceof Error ? error.message : String(error)}`
      );
      throw error;
    }
  }

  /**
   * Close browser
   */
  async closeBrowser(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      console.log('Browser closed');
    }
  }

  /**
   * Scrape Amazon product
   */
  async scrapeAmazon(sku: string): Promise<ProductData | null> {
    let page: Page | null = null;
    let retries = 0;

    while (retries < this.maxRetries) {
      try {
        if (!this.browser) throw new Error('Browser not initialized');

        page = await this.browser.newPage({
          userAgent:
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        });
        page.setDefaultTimeout(30000);

        const url = `https://www.amazon.com/s?k=${sku}`;
        console.log(`Fetching Amazon: ${url}`);

        await page.goto(url, { waitUntil: 'networkidle' });

        // Wait for products to load
        await page.waitForSelector('[data-component-type="s-search-result"]', {
          timeout: 10000,
        }).catch(() => {
          console.warn(`Product selector not found for Amazon SKU: ${sku}`);
        });

        // Extract first product details
        const productData: { title: string; price: string; rating: string } | null = await page.evaluate(() => {
          const firstProduct = document.querySelector('[data-component-type="s-search-result"]');
          if (!firstProduct) return null;

          const title = firstProduct.querySelector('h2 a span')?.textContent || 'N/A';
          const priceElem = firstProduct.querySelector('.a-price-whole');
          const price = priceElem?.textContent ? priceElem.textContent.trim() : 'N/A';
          const ratingElem = firstProduct.querySelector('[aria-label*="out of 5"]');
          const rating = ratingElem?.getAttribute('aria-label') || 'N/A';

          return { title, price, rating };
        });

        if (productData && productData.title !== 'N/A') {
          await page.close();
          return {
            sku,
            source: 'Amazon',
            title: sanitizeForCsv(productData.title),
            description: 'N/A', // Description not easily accessible on search results
            price: productData.price,
            reviewCount: 'N/A',
            rating: productData.rating,
          };
        }

        await page.close();
        this.errorLogger.log(`Product not found on Amazon search`, sku, 'Amazon');
        return null;
      } catch (error) {
        retries++;
        if (page) await page.close();

        if (retries < this.maxRetries) {
          console.log(
            `Retry ${retries}/${this.maxRetries} for Amazon SKU ${sku}...`
          );
          await sleep(this.retryDelay);
        } else {
          const errorMsg = error instanceof Error ? error.message : String(error);
          this.errorLogger.log(
            `Failed after ${this.maxRetries} retries: ${errorMsg}`,
            sku,
            'Amazon'
          );
        }
      }
    }

    return null;
  }

  /**
   * Scrape Walmart product
   */
  async scrapeWalmart(sku: string): Promise<ProductData | null> {
    let page: Page | null = null;
    let retries = 0;

    while (retries < this.maxRetries) {
      try {
        if (!this.browser) throw new Error('Browser not initialized');

        page = await this.browser.newPage({
          userAgent:
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        });
        page.setDefaultTimeout(30000);

        const url = `https://www.walmart.com/search/?query=${sku}`;
        console.log(`Fetching Walmart: ${url}`);

        await page.goto(url, { waitUntil: 'networkidle' });

        // Wait for products to load
        await page.waitForSelector('[data-testid*="product"]', {
          timeout: 10000,
        }).catch(() => {
          console.warn(`Product selector not found for Walmart SKU: ${sku}`);
        });

        // Extract product details
        const productData: { title: string; price: string; rating: string } | null = await page.evaluate(() => {
          const productDiv = document.querySelector('[data-testid*="product"]');
          if (!productDiv) return null;

          const title =
            productDiv.querySelector('[data-automation-id="product-title"]')
              ?.textContent || 'N/A';
          const priceElem = productDiv.querySelector('[data-automation-id*="price"]');
          const price = priceElem?.textContent || 'N/A';
          const ratingElem = productDiv.querySelector('[role="img"][aria-label*="out of"]');
          const rating = ratingElem?.getAttribute('aria-label') || 'N/A';

          return { title, price, rating };
        });

        if (productData && productData.title !== 'N/A') {
          await page.close();
          return {
            sku,
            source: 'Walmart',
            title: sanitizeForCsv(productData.title),
            description: 'N/A',
            price: productData.price,
            reviewCount: 'N/A',
            rating: productData.rating,
          };
        }

        await page.close();
        this.errorLogger.log(`Product not found on Walmart search`, sku, 'Walmart');
        return null;
      } catch (error) {
        retries++;
        if (page) await page.close();

        if (retries < this.maxRetries) {
          console.log(
            `Retry ${retries}/${this.maxRetries} for Walmart SKU ${sku}...`
          );
          await sleep(this.retryDelay);
        } else {
          const errorMsg = error instanceof Error ? error.message : String(error);
          this.errorLogger.log(
            `Failed after ${this.maxRetries} retries: ${errorMsg}`,
            sku,
            'Walmart'
          );
        }
      }
    }

    return null;
  }

  /**
   * Save products to CSV file
   */
  async saveProductsToCsv(products: ProductData[]): Promise<void> {
    try {
      const csvWriter = createObjectCsvWriter({
        path: 'product_data.csv',
        header: [
          { id: 'sku', title: 'SKU' },
          { id: 'source', title: 'Source' },
          { id: 'title', title: 'Title' },
          { id: 'description', title: 'Description' },
          { id: 'price', title: 'Price' },
          { id: 'reviewCount', title: 'Number of Reviews' },
          { id: 'rating', title: 'Rating' },
        ],
      });

      await csvWriter.writeRecords(products);
      console.log(`✓ Successfully saved ${products.length} products to product_data.csv`);
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      this.errorLogger.logGeneral(`Failed to save CSV: ${errorMsg}`);
      throw error;
    }
  }

  /**
   * Main scraping orchestration
   */
  async scrapeAll(skusFilePath: string): Promise<void> {
    try {
      // Load SKUs
      const skus = loadSkus(skusFilePath);
      console.log(`Loaded ${skus.length} SKUs from ${skusFilePath}`);

      // Initialize browser
      await this.initBrowser();

      // Scrape each SKU
      for (const skuEntry of skus) {
        console.log(
          `\n--- Processing ${skuEntry.Type} SKU: ${skuEntry.SKU} ---`
        );

        let product: ProductData | null = null;

        if (skuEntry.Type === 'Amazon') {
          product = await this.scrapeAmazon(skuEntry.SKU);
        } else if (skuEntry.Type === 'Walmart') {
          product = await this.scrapeWalmart(skuEntry.SKU);
        }

        if (product) {
          this.products.push(product);
          console.log(`✓ Successfully scraped ${product.source} product`);
        } else {
          console.log(`✗ Failed to scrape ${skuEntry.Type} product`);
        }

        // Rate limiting - wait between requests
        await sleep(2000);
      }

      // Save to CSV
      console.log(`\n--- Saving Results ---`);
      await this.saveProductsToCsv(this.products);

      // Print summary
      console.log(`\n=== SCRAPING SUMMARY ===`);
      console.log(`Total SKUs processed: ${skus.length}`);
      console.log(`Successfully scraped: ${this.products.length}`);
      console.log(`Failed: ${skus.length - this.products.length}`);
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      this.errorLogger.logGeneral(`Fatal error: ${errorMsg}`);
      throw error;
    } finally {
      await this.closeBrowser();
    }
  }
}

/**
 * Main entry point
 */
async function main(): Promise<void> {
  const scraper = new WebScraper();

  try {
    console.log('Starting Web Scraper...\n');
    await scraper.scrapeAll('skus.json');
    console.log('\n✓ Scraping completed successfully');
  } catch (error) {
    console.error('Scraping failed:', error);
    process.exit(1);
  }
}

main();
