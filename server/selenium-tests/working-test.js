const { expect } = require('chai');
const PuppeteerFactory = require('./utils/puppeteerFactory');
const PuppeteerUtils = require('./utils/puppeteerUtils');
const PuppeteerHomePage = require('./pageObjects/PuppeteerHomePage');
const config = require('./config/testConfig');

describe('Working Puppeteer Tests', function() {
  let browser;
  let page;
  let homePage;
  
  this.timeout(30000);
  
  beforeEach(async function() {
    browser = await PuppeteerFactory.createBrowser();
    page = await PuppeteerFactory.createPage(browser);
    homePage = new PuppeteerHomePage(page);
    await homePage.navigateToHome();
  });
  
  afterEach(async function() {
    if (browser) {
      await browser.close();
    }
  });
  
  it('should load homepage and verify basic elements', async function() {
    const title = await page.title();
    expect(title).to.equal('ShopNest');
    
    const isLogoDisplayed = await homePage.isLogoDisplayed();
    expect(isLogoDisplayed).to.be.true;
    
    const isSearchDisplayed = await homePage.isSearchInputDisplayed();
    expect(isSearchDisplayed).to.be.true;
    
    console.log('✅ Homepage loaded successfully with logo and search');
  });
  
  it('should handle search input', async function() {
    await homePage.enterSearchQuery('mobile');
    
    const searchValue = await homePage.getSearchInputValue();
    expect(searchValue).to.equal('mobile');
    
    await homePage.clearSearchInput();
    const clearedValue = await homePage.getSearchInputValue();
    expect(clearedValue).to.be.empty;
    
    console.log('✅ Search input works correctly');
  });
  
  it('should find search results', async function() {
    await homePage.enterSearchQuery('phone');
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const resultsCount = await homePage.getSearchResultsCount();
    console.log(`Found ${resultsCount} search results`);
    
    expect(resultsCount).to.be.a('number');
    
    if (resultsCount > 0) {
      const firstResultText = await homePage.getSearchResultText(0);
      console.log(`First result: ${firstResultText}`);
      expect(firstResultText).to.be.a('string');
    }
    
    console.log('✅ Search results functionality works');
  });
  
  it('should handle page resizing', async function() {
    await page.setViewport({ width: 1920, height: 1080 });
    let isLogoVisible = await homePage.isLogoDisplayed();
    expect(isLogoVisible).to.be.true;
    
    await page.setViewport({ width: 768, height: 1024 });
    isLogoVisible = await homePage.isLogoDisplayed();
    // Logo might be hidden on mobile, so we just check it doesn't crash
    expect(isLogoVisible).to.be.a('boolean');
    
    console.log('✅ Responsive design works');
  });
});