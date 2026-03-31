import { ErrorLogger, SKU, loadSkus, sanitizeForCsv, ProductData } from './utils';
import { createObjectCsvWriter } from 'csv-writer';

/**
 * Demo version - logs what it would scrape without actually launching browsers
 */
async function demoDemoScraper(): Promise<void> {
  const logger = new ErrorLogger('errors.log');

  console.log('🧪 DEMO MODE - Web Scraper (No Browser Launch)\n');

  try {
    // Load SKUs
    const skus = loadSkus('skus.json');
    console.log(`✓ Loaded ${skus.length} SKUs from skus.json`);
    console.log(`\nSKUs to process:`);
    skus.forEach((sku) => {
      console.log(`  - ${sku.Type}: ${sku.SKU}`);
    });

    // Create mock products for demonstration
    const mockProducts: ProductData[] = [
      {
        sku: 'B0CT4BB651',
        source: 'Amazon',
        title: 'Example Amazon Product 1',
        description:
          'This is a sample product description from Amazon search results.',
        price: '$99.99',
        reviewCount: '1,234',
        rating: '4.5 out of 5 stars',
      },
      {
        sku: '5326288985',
        source: 'Walmart',
        title: 'Example Walmart Product',
        description: 'This is a sample product from Walmart search results.',
        price: '$79.99',
        reviewCount: '567',
        rating: '4.2 out of 5 stars',
      },
      {
        sku: 'B01LR5S6HK',
        source: 'Amazon',
        title: 'Example Amazon Product 2',
        description: 'Another sample Amazon product with detailed information.',
        price: '$129.99',
        reviewCount: '2,345',
        rating: '4.7 out of 5 stars',
      },
    ];

    // Save mock data to CSV
    console.log('\n--- Saving Demo Results ---');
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

    await csvWriter.writeRecords(mockProducts);
    console.log(`✓ Successfully saved ${mockProducts.length} products to product_data.csv`);

    // Print summary
    console.log(`\n=== DEMO SUMMARY ===`);
    console.log(`Total SKUs processed: ${skus.length}`);
    console.log(`Mock products created: ${mockProducts.length}`);
    console.log(`Output file: product_data.csv`);
    console.log(`\n✓ Demo completed successfully!`);
    console.log('\nIn production mode, the scraper would:');
    console.log('  1. Launch Playwright browser');
    console.log('  2. Fetch each product from Amazon/Walmart');
    console.log('  3. Extract real product data');
    console.log('  4. Handle errors and retries');
    console.log('  5. Log failures to errors.log');
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    logger.logGeneral(`Fatal error: ${errorMsg}`);
    console.error(`❌ Error: ${errorMsg}`);
    process.exit(1);
  }
}

demoDemoScraper();
