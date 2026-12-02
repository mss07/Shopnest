const DriverFactory = require('./utils/driverFactory');
const config = require('./config/testConfig');
const { By } = require('selenium-webdriver');

async function debugTest() {
  let driver;
  try {
    console.log('Creating WebDriver...');
    driver = await DriverFactory.createDriver();
    
    console.log(`Navigating to ${config.baseUrl}...`);
    await driver.get(config.baseUrl);
    
    // Wait a bit for page to load
    await driver.sleep(3000);
    
    const title = await driver.getTitle();
    console.log(`Page title: ${title}`);
    
    // Try to find the logo
    try {
      const logo = await driver.findElement(By.xpath("//img[@alt='logo']"));
      console.log('Logo found!');
    } catch (e) {
      console.log('Logo not found with xpath //img[@alt=\'logo\']');
      
      // Try alternative selectors
      try {
        const logoAlt = await driver.findElement(By.css("img[alt*='logo']"));
        console.log('Logo found with alternative selector!');
      } catch (e2) {
        console.log('Logo not found with alternative selector either');
        
        // Get all images to see what's available
        const images = await driver.findElements(By.tagName('img'));
        console.log(`Found ${images.length} images on page`);
        
        for (let i = 0; i < Math.min(images.length, 5); i++) {
          const alt = await images[i].getAttribute('alt');
          const src = await images[i].getAttribute('src');
          console.log(`Image ${i}: alt="${alt}", src="${src}"`);
        }
      }
    }
    
    // Try to find search input
    try {
      const searchInput = await driver.findElement(By.xpath("//input[@placeholder='Search for products, brands and more']"));
      console.log('Search input found!');
    } catch (e) {
      console.log('Search input not found with expected placeholder');
      
      // Get all inputs
      const inputs = await driver.findElements(By.tagName('input'));
      console.log(`Found ${inputs.length} input elements`);
      
      for (let i = 0; i < inputs.length; i++) {
        const placeholder = await inputs[i].getAttribute('placeholder');
        const type = await inputs[i].getAttribute('type');
        console.log(`Input ${i}: placeholder="${placeholder}", type="${type}"`);
      }
    }
    
    // Get page source to see what's actually there
    const pageSource = await driver.getPageSource();
    console.log('Page source length:', pageSource.length);
    
    // Check if React has loaded
    const reactLoaded = pageSource.includes('react') || pageSource.includes('React');
    console.log('React content detected:', reactLoaded);
    
  } catch (error) {
    console.error('Debug test failed:', error.message);
  } finally {
    if (driver) {
      await driver.quit();
    }
  }
}

debugTest();