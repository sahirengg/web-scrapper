import * as fs from 'fs';
import * as path from 'path';

/**
 * Error logging utility
 */
export class ErrorLogger {
  private logPath: string;

  constructor(logPath: string = 'errors.log') {
    this.logPath = logPath;
    this.initializeLogFile();
  }

  private initializeLogFile(): void {
    if (!fs.existsSync(this.logPath)) {
      fs.writeFileSync(this.logPath, '');
    }
  }

  public log(error: string, sku: string, source: string): void {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] SKU: ${sku}, Source: ${source} - ${error}\n`;
    fs.appendFileSync(this.logPath, logMessage);
    console.error(`[ERROR] ${logMessage.trim()}`);
  }

  public logGeneral(message: string): void {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] ${message}\n`;
    fs.appendFileSync(this.logPath, logMessage);
    console.error(`[ERROR] ${logMessage.trim()}`);
  }
}

/**
 * Product data interface
 */
export interface ProductData {
  sku: string;
  source: string;
  title: string;
  description: string;
  price: string;
  reviewCount: string;
  rating: string;
}

/**
 * SKU interface from input file
 */
export interface SKU {
  Type: 'Amazon' | 'Walmart';
  SKU: string;
}

/**
 * Sleep utility for rate limiting
 */
export async function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Load SKUs from JSON file
 */
export function loadSkus(filePath: string): SKU[] {
  try {
    const data = fs.readFileSync(filePath, 'utf-8');
    const parsed = JSON.parse(data);
    return parsed.skus;
  } catch (error) {
    throw new Error(`Failed to load SKUs from ${filePath}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Validate if file exists
 */
export function fileExists(filePath: string): boolean {
  return fs.existsSync(filePath);
}

/**
 * Create directory if not exists
 */
export function ensureDirectoryExists(dirPath: string): void {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

/**
 * Parse price string to a standard format
 */
export function parsePrice(priceText: string): string {
  // Extract numeric price value (e.g., "$99.99" -> "$99.99")
  const match = priceText.match(/\$?[\d,]+\.?\d*/);
  return match ? match[0] : 'N/A';
}

/**
 * Sanitize text for CSV
 */
export function sanitizeForCsv(text: string): string {
  // Remove special characters and line breaks
  text = text.replace(/"/g, '""'); // Escape quotes
  text = text.replace(/[\n\r]+/g, ' '); // Remove line breaks
  return text.trim();
}
