const fs = require('fs');
const path = require('path');
const config = require('../config/testConfig');

class PuppeteerUtils {
  static async takeScreenshot(page, testName) {
    if (!config.screenshots.onFailure) return;
    
    try {
      const screenshotDir = config.screenshots.path;
      
      // Create directory if it doesn't exist
      if (!fs.existsSync(screenshotDir)) {
        fs.mkdirSync(screenshotDir, { recursive: true });
      }
      
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `${testName}_${timestamp}.png`;
      const filepath = path.join(screenshotDir, filename);
      
      await page.screenshot({ path: filepath, fullPage: true });
      console.log(`Screenshot saved: ${filepath}`);
    } catch (error) {
      console.error('Failed to take screenshot:', error);
    }
  }
  
  static async waitForPageLoad(page) {
    await page.waitForNavigation({ waitUntil: 'networkidle2' });
  }
  
  static async scrollToElement(page, selector) {
    await page.evaluate((sel) => {
      const element = document.querySelector(sel);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, selector);
    await page.waitForTimeout(500);
  }
  
  static async waitForElement(page, selector, timeout = config.explicitWait) {
    return await page.waitForSelector(selector, { timeout, visible: true });
  }
  
  static async waitForElements(page, selector, timeout = config.explicitWait) {
    await page.waitForSelector(selector, { timeout });
    return await page.$$(selector);
  }
  
  static async clearAndType(page, selector, text) {
    await page.click(selector, { clickCount: 3 }); // Select all
    await page.keyboard.press('Backspace');
    await page.type(selector, text);
  }
  
  static async getElementText(page, selector) {
    try {
      return await page.$eval(selector, el => el.textContent.trim());
    } catch (error) {
      console.warn('Failed to get element text:', error);
      return '';
    }
  }
  
  static async isElementVisible(page, selector) {
    try {
      const element = await page.$(selector);
      if (!element) return false;
      
      return await element.isIntersectingViewport();
    } catch (error) {
      return false;
    }
  }
  
  static async sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
  
  static generateRandomString(length = 10) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }
  
  static async measureResponseTime(asyncFunction) {
    const startTime = Date.now();
    await asyncFunction();
    const endTime = Date.now();
    return endTime - startTime;
  }
}

module.exports = PuppeteerUtils;