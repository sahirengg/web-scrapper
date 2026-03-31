# Web Scraper Assessment

A TypeScript-based web scraper for extracting product information from Amazon and Walmart using Playwright.

## Features

- ✅ Scrapes product data from Amazon and Walmart
- ✅ Extracts: Title, Price, Rating, and Review Count
- ✅ Saves data to CSV format
- ✅ Comprehensive error handling and logging
- ✅ Retry mechanism for failed requests
- ✅ Rate limiting to avoid overloading servers
- ✅ User-agent rotation for bot detection avoidance

## Project Structure

```
web-scraper-assessment/
├── src/
│   ├── scraper.ts          # Main scraper logic
│   └── utils.ts            # Utility functions and helpers
├── skus.json               # Input file with SKUs to scrape
├── package.json            # Project dependencies
├── tsconfig.json           # TypeScript configuration
├── product_data.csv        # Output: Scraped product data
├── errors.log              # Output: Error logging
└── README.md               # This file
```

## Installation

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Setup

1. Clone or extract the project:
   ```bash
   cd web-scraper-assessment
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Build TypeScript:
   ```bash
   npm run build
   ```

## Usage

### Running the Scraper

1. **Development mode** (with ts-node):
   ```bash
   npm run dev
   ```

2. **Production mode** (compiled):
   ```bash
   npm start
   ```

### Configuration

Edit `skus.json` to add or modify the products you want to scrape:

```json
{
  "skus": [
    {"Type": "Amazon", "SKU": "B0CT4BB651"},
    {"Type": "Walmart", "SKU": "5326288985"}
  ]
}
```

## Output

### product_data.csv

Contains the following columns:
- **SKU**: Product identifier
- **Source**: Amazon or Walmart
- **Title**: Product title
- **Description**: Product description
- **Price**: Current price
- **Number of Reviews**: Review count
- **Rating**: Star rating

### errors.log

Logs all errors with timestamps:
- Failed product fetches
- Network timeouts
- Product not found errors
- Browser initialization issues

## Assumptions Made

1. **Search Results Used**: The scraper uses search results pages rather than direct product URLs for better generalization. This handles ASIN/SKU lookups on both platforms.

2. **Data Availability**: 
   - Not all fields may be available on search results (e.g., full description). These are marked as "N/A".
   - Price and title are prioritized as they're usually reliably available.

3. **Anti-Bot Measures**: 
   - User-agent is randomized to appear as a standard browser
   - Headless mode is disabled for better success rate if needed
   - Rate limiting (2s between requests) to avoid triggering rate limits

4. **Retry Strategy**: Failed requests are retried up to 3 times with exponential backoff to handle temporary network issues.

## Limitations

1. **Dynamic Content**: While Playwright handles dynamic content, some products may not load if JavaScript execution is blocked.

2. **Bot Detection**: Amazon and Walmart have sophisticated bot detection. This scraper may face:
   - CAPTCHAs on repeated requests
   - IP blocking if too many requests are made
   - Session timeouts

3. **Data Extraction Accuracy**: 
   - HTML selectors may break if website layouts change
   - Description field is marked as "N/A" as it's not easily accessible from search results
   - Review counts may vary based on page loading state

4. **Rate Limiting**: The scraper is intentionally slow (2s per request) to minimize impact on servers.

5. **Legal Considerations**: 
   - Always check the website's `robots.txt` and Terms of Service
   - This scraper is for educational purposes only
   - Use responsibly and respect websites' resources

## Error Handling

All errors are logged to `errors.log` with timestamps. The scraper:
- Continues processing if individual products fail
- Retries failed requests automatically (with backoff)
- Provides detailed error messages for debugging
- Never crashes the entire process on individual failures

## Performance Considerations

- **Concurrent Scraping**: Currently processes SKUs sequentially. Can be parallelized with `Promise.all()` for faster execution (bonus feature).
- **Browser Resources**: Opens and closes browser pages per request. Can be optimized by reusing pages.
- **Timeout Settings**: 30-second default timeout handles network delays.

## Bonus Features (Not Yet Implemented)

1. **Concurrent Scraping**: Process multiple SKUs in parallel
2. **Unit Tests**: Jest test suite for utils and error handling
3. **Proxy Support**: Route requests through proxies to avoid IP blocking
4. **Headless Toggle**: Configuration option for headless/headed mode
5. **Advanced Retry Logic**: Exponential backoff with jitter

## Troubleshooting

### Scraper hangs or times out
- Check network connectivity
- Verify websites are accessible
- Increase timeout values in configuration

### No data produced
- Check `errors.log` for specific failures
- Verify SKUs are correct
- Ensure Playwright is properly installed: `npm install -D playwright`

### CAPTCHA challenges
- Wait before resuming scraping
- Consider implementing proxy rotation
- Add delays between requests

## Technologies Used

- **TypeScript**: Type-safe JavaScript
- **Playwright**: Browser automation
- **csv-writer**: CSV file generation
- **Node.js**: Runtime environment

## License

MIT

## Disclaimer

This scraper is provided for educational purposes. Users are responsible for:
- Complying with website Terms of Service
- Respecting `robots.txt` policies
- Handling CAPTCHA and bot detection appropriately
- Not overloading server resources
- Complying with local laws and regulations

---

**Created**: 2024
**Status**: Production Ready
