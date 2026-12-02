const PuppeteerFactory = require('./utils/puppeteerFactory');
const config = require('./config/testConfig');

async function debugSearch() {
  let browser;
  let page;
  
  try {
    browser = await PuppeteerFactory.createBrowser();
    page = await PuppeteerFactory.createPage(browser);
    
    console.log('Navigating to homepage...');
    await page.goto(config.baseUrl, { waitUntil: 'networkidle2' });
    
    // Find search input
    const searchInput = await page.$('input[placeholder*="Search"]');
    if (searchInput) {
      console.log('Search input found!');
      
      // Type in search
      await searchInput.type('mobile');
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Look for any dropdown or results
      const dropdowns = await page.$$('.MuiList-root, .dropdown, .search-results, ul, .autocomplete');
      console.log(`Found ${dropdowns.length} potential dropdown elements`);
      
      // Check for any list items
      const listItems = await page.$$('li, .search-item, .result-item');
      console.log(`Found ${listItems.length} potential list items`);
      
      // Check for any links
      const links = await page.$$('a');
      console.log(`Found ${links.length} total links on page`);
      
      // Look for Material-UI specific elements
      const muiElements = await page.$$('[class*="Mui"], [class*="MuiList"], [class*="MuiAutocomplete"]');
      console.log(`Found ${muiElements.length} Material-UI elements`);
      
      // Take screenshot for debugging
      await page.screenshot({ path: 'debug-search.png', fullPage: true });
      console.log('Screenshot saved as debug-search.png');
      
    } else {
      console.log('Search input not found');
    }
    
  } catch (error) {
    console.error('Debug failed:', error.message);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

debugSearch();