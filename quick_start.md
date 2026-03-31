# Quick Start Guide

Get the web scraper up and running in 5 minutes.

## Prerequisites

- **Node.js** v14+ ([Download](https://nodejs.org/))
- **npm** (comes with Node.js)

## Installation

### 1. Navigate to Project
```bash
cd d:\projects\web-scraper-assessment
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Install Playwright Browsers (for real scraping)
```bash
npx playwright install
```

## Usage

### Demo Mode (No Browser Needed)
Test the scraper without downloading browsers:
```bash
npm run demo
```

**Output:**
- Creates `product_data.csv` with sample data
- Shows scraper structure and logic
- Takes ~2 seconds to run

### Production Mode
Scrape real data from Amazon and Walmart:

**Step 1: Build**
```bash
npm run build
```

**Step 2: Run**
```bash
npm start
```

**Output:**
- Real product data in `product_data.csv`
- Any errors logged to `errors.log`
- Takes several minutes depending on network

### Development Mode
For development with TypeScript:
```bash
npm run dev
```

## Configuration

### Edit SKUs to Scrape
Modify `skus.json`:
```json
{
  "skus": [
    {"Type": "Amazon", "SKU": "B0CT4BB651"},
    {"Type": "Walmart", "SKU": "5326288985"}
  ]
}
```

### View Output
- **CSV Results**: `product_data.csv`
- **Error Log**: `errors.log`

## Available Commands

| Command | Purpose |
|---------|---------|
| `npm run demo` | Run demo (no browser) |
| `npm run build` | Compile TypeScript to JavaScript |
| `npm start` | Build and run scraper |
| `npm run dev` | Run with ts-node (development) |
| `npm run test` | Run tests (Jest) |

## Verify Installation

```bash
node verify.js
```

Shows all files are in place and project structure.

## Troubleshooting

### "Playwright browsers not found"
```bash
npx playwright install
```

### "Port already in use" or "Browser already running"
Kill existing processes:
```bash
taskkill /F /IM node.exe
```

### CSV file is empty
- Check `errors.log` for scraping errors
- Verify SKUs are valid
- Amazon/Walmart might be blocking requests (try proxies)

### Slow execution
- Network latency is normal (2-3 minutes for 3 SKUs)
- The scraper intentionally waits 2 seconds between requests
- Run in demo mode for instant feedback

## Next Steps

1. **Review** the [README.md](README.md) for detailed documentation
2. **Customize** `skus.json` with your own SKUs
3. **Monitor** `errors.log` for any issues
4. **Extend** the scraper with additional features

## Project Structure

```
web-scraper-assessment/
├── src/
│   ├── scraper.ts       # Main scraper
│   ├── utils.ts         # Utilities & error logging
│   └── demo.ts          # Demo mode
├── skus.json            # Input configuration
├── package.json         # Dependencies
├── tsconfig.json        # TypeScript config
├── product_data.csv     # Output file
├── errors.log           # Error tracking
├── README.md            # Full documentation
└── quick_start.md       # This file
```

---

**Ready to scrape?** Run this now:
```bash
npm run demo
```

For more details, see [README.md](README.md)
