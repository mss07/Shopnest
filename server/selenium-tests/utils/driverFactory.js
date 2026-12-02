const { Builder } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const firefox = require('selenium-webdriver/firefox');
const edge = require('selenium-webdriver/edge');
const { ServiceBuilder } = require('selenium-webdriver/chrome');
const config = require('../config/testConfig');

class DriverFactory {
  static async createDriver() {
    try {
      switch (config.browser.toLowerCase()) {
        case 'chrome':
          const chromeOptions = new chrome.Options();
          chromeOptions.addArguments('--disable-notifications');
          chromeOptions.addArguments('--disable-popup-blocking');
          chromeOptions.addArguments('--disable-web-security');
          chromeOptions.addArguments('--allow-running-insecure-content');
          chromeOptions.addArguments('--no-sandbox');
          chromeOptions.addArguments('--disable-dev-shm-usage');
          chromeOptions.addArguments('--disable-extensions');
          chromeOptions.addArguments('--disable-gpu');
          chromeOptions.addArguments('--remote-debugging-port=9222');
          
          if (config.headless) {
            chromeOptions.addArguments('--headless');
          }
          
          // Try to use local chromedriver
          const service = new ServiceBuilder();
          
          console.log(`Creating ${config.browser} driver...`);
          const driver = await new Builder()
            .forBrowser('chrome')
            .setChromeOptions(chromeOptions)
            .setChromeService(service)
            .build();
            
          console.log('Driver created successfully');
          
          // Configure timeouts
          await driver.manage().setTimeouts({
            implicit: config.implicitWait,
            pageLoad: config.pageLoadTimeout,
            script: config.explicitWait
          });
          
          // Maximize window
          await driver.manage().window().maximize();
          
          return driver;
          
        case 'firefox':
          const firefoxOptions = new firefox.Options();
          
          if (config.headless) {
            firefoxOptions.addArguments('--headless');
          }
          
          console.log(`Creating ${config.browser} driver...`);
          const firefoxDriver = await new Builder()
            .forBrowser('firefox')
            .setFirefoxOptions(firefoxOptions)
            .build();
            
          console.log('Driver created successfully');
          
          await firefoxDriver.manage().setTimeouts({
            implicit: config.implicitWait,
            pageLoad: config.pageLoadTimeout,
            script: config.explicitWait
          });
          
          await firefoxDriver.manage().window().maximize();
          
          return firefoxDriver;
          
        default:
          throw new Error(`Unsupported browser: ${config.browser}`);
      }
      
    } catch (error) {
      console.error('Failed to create driver:', error.message);
      throw error;
    }
  }
}

module.exports = DriverFactory;