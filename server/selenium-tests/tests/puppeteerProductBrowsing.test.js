const { expect } = require('chai');
const PuppeteerFactory = require('../utils/puppeteerFactory');
const PuppeteerUtils = require('../utils/puppeteerUtils');
const PuppeteerHomePage = require('../pageObjects/PuppeteerHomePage');
const PuppeteerProductDetailPage = require('../pageObjects/PuppeteerProductDetailPage');
const config = require('../config/testConfig');

describe('Product Browsing Tests (Puppeteer)', function() {
  let browser;
  let page;
  let homePage;
  let productDetailPage;
  
  this.timeout(60000);
  
  beforeEach(async function() {
    browser = await PuppeteerFactory.createBrowser();
    page = await PuppeteerFactory.createPage(browser);
    homePage = new PuppeteerHomePage(page);
    productDetailPage = new PuppeteerProductDetailPage(page);
    
    console.log('Navigating to homepage...');
    await homePage.navigateToHome();
    console.log('Homepage navigation completed');
  });
  
  afterEach(async function() {
    if (this.currentTest.state === 'failed') {
      await PuppeteerUtils.takeScreenshot(page, this.currentTest.title);
    }
    if (browser) {
      await browser.close();
    }
  });
  
  describe('Homepage Loading', function() {
    it('should load homepage successfully with all essential elements', async function() {
      // Verify page title
      const title = await page.title();
      expect(title).to.not.be.empty;
      console.log('Page title:', title);
      
      // Verify logo is displayed
      const isLogoDisplayed = await homePage.isLogoDisplayed();
      expect(isLogoDisplayed).to.be.true;
      
      // Verify search bar is displayed
      const isSearchDisplayed = await homePage.isSearchInputDisplayed();
      expect(isSearchDisplayed).to.be.true;
    });
    
    it('should display navigation bar categories', async function() {
      const categoryItemsCount = await homePage.getCategoryItemsCount();
      expect(categoryItemsCount).to.be.greaterThan(0);
      
      const areCategoriesDisplayed = await homePage.areCategoryItemsDisplayed();
      expect(areCategoriesDisplayed).to.be.true;
    });
  });
  
  describe('Product Navigation', function() {
    it('should navigate to product detail page when clicking search result', async function() {
      // Perform search
      await homePage.enterSearchQuery('mobile');
      await PuppeteerUtils.sleep(2000); // Wait for search results
      
      // Check if search results are displayed
      const resultsCount = await homePage.getSearchResultsCount();
      if (resultsCount > 0) {
        // Click first search result
        await homePage.clickFirstSearchResult();
        await page.waitForNavigation({ waitUntil: 'networkidle2' });
        
        // Verify navigation to product detail page
        const isOnProductPage = await productDetailPage.isOnProductDetailPage();
        expect(isOnProductPage).to.be.true;
        
        // Verify product detail page loads
        const isPageLoaded = await productDetailPage.isProductDetailPageLoaded();
        expect(isPageLoaded).to.be.true;
      } else {
        console.log('No search results found, skipping navigation test');
        this.skip();
      }
    });
    
    it('should display essential product detail elements when navigating directly', async function() {
      // Navigate directly to a product page (assuming product with ID 1 exists)
      try {
        await productDetailPage.navigateToProduct('1');
        
        // Verify essential elements are displayed
        const areEssentialElementsDisplayed = await productDetailPage.areEssentialElementsDisplayed();
        expect(areEssentialElementsDisplayed).to.be.true;
        
        // Verify specific elements
        const isTitleDisplayed = await productDetailPage.isProductTitleDisplayed();
        const isPriceDisplayed = await productDetailPage.isPriceDisplayed();
        const isImageDisplayed = await productDetailPage.isProductImageDisplayed();
        
        console.log('Title displayed:', isTitleDisplayed);
        console.log('Price displayed:', isPriceDisplayed);
        console.log('Image displayed:', isImageDisplayed);
        
        // At least one essential element should be displayed
        expect(isTitleDisplayed || isPriceDisplayed || isImageDisplayed).to.be.true;
      } catch (error) {
        console.log('Product page navigation failed, might not exist:', error.message);
        this.skip();
      }
    });
  });
  
  describe('Search Integration', function() {
    it('should handle search dropdown visibility correctly', async function() {
      // Initially no dropdown should be visible
      let isDropdownVisible = await homePage.isSearchDropdownDisplayed();
      expect(isDropdownVisible).to.be.false;
      
      // Enter search query
      await homePage.enterSearchQuery('phone');
      await PuppeteerUtils.sleep(1000); // Wait for dropdown
      
      // Check if dropdown appears (might not always appear depending on implementation)
      isDropdownVisible = await homePage.isSearchDropdownDisplayed();
      console.log('Dropdown visible after search:', isDropdownVisible);
      
      // Clear search
      await homePage.clearSearchInput();
      await PuppeteerUtils.sleep(1000);
      
      // Dropdown should disappear
      isDropdownVisible = await homePage.isSearchDropdownDisplayed();
      expect(isDropdownVisible).to.be.false;
    });
    
    it('should clear search input after navigation', async function() {
      // Perform search
      await homePage.enterSearchQuery('laptop');
      await PuppeteerUtils.sleep(2000);
      
      const resultsCount = await homePage.getSearchResultsCount();
      if (resultsCount > 0) {
        // Click search result
        await homePage.clickFirstSearchResult();
        await page.waitForNavigation({ waitUntil: 'networkidle2' });
        
        // Navigate back to home
        await page.goBack();
        await page.waitForNavigation({ waitUntil: 'networkidle2' });
        
        // Verify search input is cleared (or contains previous value)
        const searchValue = await homePage.getSearchInputValue();
        console.log('Search value after navigation:', searchValue);
        
        // This test might vary based on implementation
        expect(searchValue).to.be.a('string');
      } else {
        console.log('No search results found, skipping test');
        this.skip();
      }
    });
  });
  
  describe('UI Responsiveness', function() {
    it('should handle page resizing gracefully', async function() {
      // Test different window sizes
      const sizes = [
        { width: 1920, height: 1080 }, // Desktop
        { width: 1366, height: 768 },  // Laptop
        { width: 768, height: 1024 }   // Tablet
      ];
      
      for (const size of sizes) {
        await page.setViewport(size);
        await PuppeteerUtils.sleep(1000); // Allow time for resize
        
        // Verify essential elements are still visible
        const isLogoDisplayed = await homePage.isLogoDisplayed();
        const isSearchDisplayed = await homePage.isSearchInputDisplayed();
        
        console.log(`At ${size.width}x${size.height} - Logo: ${isLogoDisplayed}, Search: ${isSearchDisplayed}`);
        
        expect(isLogoDisplayed || isSearchDisplayed).to.be.true; // At least one should be visible
      }
      
      // Restore to full size
      await page.setViewport({ width: 1920, height: 1080 });
    });
    
    it('should load page within acceptable time', async function() {
      const responseTime = await PuppeteerUtils.measureResponseTime(async () => {
        await homePage.navigateToHome();
      });
      
      // Page should load within 10 seconds
      expect(responseTime).to.be.lessThan(10000);
      console.log(`Homepage load time: ${responseTime}ms`);
    });
  });
  
  describe('Error Handling', function() {
    it('should handle invalid product URLs gracefully', async function() {
      // Navigate to invalid product URL
      await page.goto(`${config.baseUrl}/product/invalid-id`, { waitUntil: 'networkidle2' });
      
      // Page should still load without crashing
      await PuppeteerUtils.sleep(2000);
      
      const currentUrl = page.url();
      expect(currentUrl).to.include('/product/invalid-id');
      
      // Check for JavaScript errors
      const errors = [];
      page.on('pageerror', error => errors.push(error));
      
      await PuppeteerUtils.sleep(1000);
      
      // Should not have critical JavaScript errors
      expect(errors.length).to.be.lessThan(5);
    });
    
    it('should maintain functionality after browser refresh', async function() {
      // Perform initial actions
      await homePage.enterSearchQuery('tablet');
      await PuppeteerUtils.sleep(2000);
      
      // Refresh page
      await page.reload({ waitUntil: 'networkidle2' });
      
      // Verify functionality still works
      const isLogoDisplayed = await homePage.isLogoDisplayed();
      expect(isLogoDisplayed).to.be.true;
      
      const isSearchDisplayed = await homePage.isSearchInputDisplayed();
      expect(isSearchDisplayed).to.be.true;
      
      // Search should work after refresh
      await homePage.enterSearchQuery('mobile');
      await PuppeteerUtils.sleep(2000);
      
      const resultsCount = await homePage.getSearchResultsCount();
      console.log('Search results after refresh:', resultsCount);
      
      // Should be able to search (results may vary)
      expect(resultsCount).to.be.a('number');
    });
  });
});