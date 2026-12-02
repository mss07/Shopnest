const puppeteer = require('puppeteer');
const config = require('../config/testConfig');

class PuppeteerFactory {
  static async createBrowser() {
    try {
      console.log(`Creating ${config.browser} browser...`);
      
      const launchOptions = {
        headless: config.headless,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-web-security',
          '--allow-running-insecure-content',
          '--disable-notifications',
          '--disable-popup-blocking'
        ]
      };
      
      if (!config.headless) {
        launchOptions.defaultViewport = null;
        launchOptions.args.push('--start-maximized');
      }
      
      const browser = await puppeteer.launch(launchOptions);
      console.log('Browser created successfully');
      
      return browser;
      
    } catch (error) {
      console.error('Failed to create browser:', error.message);
      throw error;
    }
  }
  
  static async createPage(browser) {
    const page = await browser.newPage();
    
    // Set timeouts
    page.setDefaultTimeout(config.explicitWait);
    page.setDefaultNavigationTimeout(config.pageLoadTimeout);
    
    // Set viewport if headless
    if (config.headless) {
      await page.setViewport({ width: 1920, height: 1080 });
    }
    
    return page;
  }
}

module.exports = PuppeteerFactory;