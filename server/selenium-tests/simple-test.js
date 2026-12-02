const { expect } = require('chai');
const DriverFactory = require('./utils/driverFactory');
const config = require('./config/testConfig');

describe('Simple Connection Test', function() {
  let driver;
  
  this.timeout(60000);
  
  beforeEach(async function() {
    driver = await DriverFactory.createDriver();
  });
  
  afterEach(async function() {
    if (driver) {
      await driver.quit();
    }
  });
  
  it('should connect to the application', async function() {
    console.log('Navigating to:', config.baseUrl);
    await driver.get(config.baseUrl);
    
    // Wait for page to load
    await driver.sleep(5000);
    
    const title = await driver.getTitle();
    console.log('Page title:', title);
    
    const url = await driver.getCurrentUrl();
    console.log('Current URL:', url);
    
    expect(title).to.not.be.empty;
    expect(url).to.include('localhost:3000');
  });
});