const fs = require('fs');
const path = require('path');
const { until } = require('selenium-webdriver');
const config = require('../config/testConfig');

class TestUtils {
  static async takeScreenshot(driver, testName) {
    if (!config.screenshots.onFailure) return;
    
    try {
      const screenshot = await driver.takeScreenshot();
      const screenshotDir = config.screenshots.path;
      
      // Create directory if it doesn't exist
      if (!fs.existsSync(screenshotDir)) {
        fs.mkdirSync(screenshotDir, { recursive: true });
      }
      
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `${testName}_${timestamp}.png`;
      const filepath = path.join(screenshotDir, filename);
      
      fs.writeFileSync(filepath, screenshot, 'base64');
      console.log(`Screenshot saved: ${filepath}`);
    } catch (error) {
      console.error('Failed to take screenshot:', error);
    }
  }
  
  static async waitForPageLoad(driver) {
    await driver.wait(until.titleMatches(/.+/), config.explicitWait);
    await driver.executeScript('return document.readyState').then(state => {
      if (state !== 'complete') {
        return driver.wait(() => {
          return driver.executeScript('return document.readyState')
            .then(state => state === 'complete');
        }, config.explicitWait);
      }
    });
  }
  
  static async scrollToElement(driver, element) {
    await driver.executeScript('arguments[0].scrollIntoView(true);', element);
    await driver.sleep(500); // Small delay for smooth scrolling
  }
  
  static async waitForElementToBeVisible(driver, locator, timeout = config.explicitWait) {
    return await driver.wait(until.elementLocated(locator), timeout)
      .then(element => driver.wait(until.elementIsVisible(element), timeout));
  }
  
  static async waitForElementToBeClickable(driver, locator, timeout = config.explicitWait) {
    const element = await driver.wait(until.elementLocated(locator), timeout);
    await driver.wait(until.elementIsVisible(element), timeout);
    await driver.wait(until.elementIsEnabled(element), timeout);
    return element;
  }
  
  static async waitForElementsToBePresent(driver, locator, timeout = config.explicitWait) {
    return await driver.wait(until.elementsLocated(locator), timeout);
  }
  
  static async waitForElementToDisappear(driver, locator, timeout = config.explicitWait) {
    try {
      await driver.wait(until.stalenessOf(await driver.findElement(locator)), timeout);
      return true;
    } catch (error) {
      // Element might not exist, which is fine
      return true;
    }
  }
  
  static async clearAndType(driver, element, text) {
    await element.clear();
    await element.sendKeys(text);
  }
  
  static async getElementText(element) {
    try {
      return await element.getText();
    } catch (error) {
      console.warn('Failed to get element text:', error);
      return '';
    }
  }
  
  static async isElementDisplayed(element) {
    try {
      return await element.isDisplayed();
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

module.exports = TestUtils;