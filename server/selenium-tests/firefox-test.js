const { expect } = require('chai');
const { Builder } = require('selenium-webdriver');
const firefox = require('selenium-webdriver/firefox');
const config = require('./config/testConfig');

describe('Firefox Connection Test', function() {
  let driver;
  
  this.timeout(60000);
  
  beforeEach(async function() {
    console.log('Creating Firefox driver...');
    const firefoxOptions = new firefox.Options();
    firefoxOptions.addArguments('--headless'); // Run headless to avoid GUI issues
    
    driver = await new Builder()
      .forBrowser('firefox')
      .setFirefoxOptions(firefoxOptions)
      .build();
      
    console.log('Firefox driver created');
  });
  
  afterEach(async function() {
    if (driver) {
      await driver.quit();
    }
  });
  
  it('should connect to the application with Firefox', async function() {
    console.log('Navigating to:', config.baseUrl);
    await driver.get(config.baseUrl);
    
    // Wait for page to load
    await driver.sleep(3000);
    
    const title = await driver.getTitle();
    console.log('Page title:', title);
    
    const url = await driver.getCurrentUrl();
    console.log('Current URL:', url);
    
    expect(title).to.not.be.empty;
    expect(url).to.include('localhost:3000');
  });
});