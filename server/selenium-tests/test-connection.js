const DriverFactory = require('./utils/driverFactory');
const config = require('./config/testConfig');

async function testConnection() {
  let driver;
  try {
    console.log('Creating WebDriver...');
    driver = await DriverFactory.createDriver();
    console.log('WebDriver created successfully');
    
    console.log(`Navigating to ${config.baseUrl}...`);
    await driver.get(config.baseUrl);
    
    const title = await driver.getTitle();
    console.log(`Page title: ${title}`);
    
    const url = await driver.getCurrentUrl();
    console.log(`Current URL: ${url}`);
    
    console.log('Connection test successful!');
    
  } catch (error) {
    console.error('Connection test failed:', error.message);
  } finally {
    if (driver) {
      await driver.quit();
    }
  }
}

testConnection();