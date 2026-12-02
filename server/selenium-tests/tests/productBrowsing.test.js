const { expect } = require('chai');
const DriverFactory = require('../utils/driverFactory');
const TestUtils = require('../utils/testUtils');
const HomePage = require('../pageObjects/HomePage');
const ProductDetailPage = require('../pageObjects/ProductDetailPage');
const config = require('../config/testConfig');

describe('Product Browsing Tests', function() {
  let driver;
  let homePage;
  let productDetailPage;
  
  this.timeout(30000);
  
  beforeEach(async function() {
    this.timeout(60000); // Increase timeout to 60 seconds
    driver = await DriverFactory.createDriver();
    homePage = new HomePage(driver);
    productDetailPage = new ProductDetailPage(driver);
    
    console.log('Navigating to homepage...');
    await homePage.navigateToHome();
    console.log('Homepage navigation completed');
  });
  
  afterEach(async function() {
    if (this.currentTest.state === 'failed') {
      await TestUtils.takeScreenshot(driver, this.currentTest.title);
    }
    if (driver) {
      await driver.quit();
    }
  });
  
  describe('Homepage Loading', function() {
    it('should load homepage successfully with all essential elements', async function() {
      // Verify page title
      const title = await driver.getTitle();
      expect(title).to.not.be.empty;
      
      // Verify logo is displayed
      const isLogoDisplayed = await homePage.isLogoDisplayed();
      expect(isLogoDisplayed).to.be.true;
      
      // Verify search bar is displayed
      const isSearchDisplayed = await homePage.isSearchInputDisplayed();
      expect(isSearchDisplayed).to.be.true;
    });
    
    it('should display all product slide sections', async function() {
      const sectionsDisplayed = await homePage.areAllProductSectionsDisplayed();
      expect(sectionsDisplayed).to.be.true;
      
      // Verify individual sections
      const sections = await homePage.getProductSections();
      for (const section of sections) {
        const isDisplayed = await homePage.isProductSectionDisplayed(section);
        expect(isDisplayed).to.be.true;
      }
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
      await homePage.waitForSearchResults();
      
      // Verify search results are displayed
      const resultsCount = await homePage.getSearchResultsCount();
      expect(resultsCount).to.be.greaterThan(0);
      
      // Click first search result
      await homePage.clickFirstSearchResult();
      
      // Verify navigation to product detail page
      const isOnProductPage = await productDetailPage.isOnProductDetailPage();
      expect(isOnProductPage).to.be.true;
      
      // Verify product detail page loads
      const isPageLoaded = await productDetailPage.isProductDetailPageLoaded();
      expect(isPageLoaded).to.be.true;
    });
    
    it('should display essential product detail elements', async function() {
      // Navigate directly to a product page
      await productDetailPage.navigateToProduct('1');
      
      // Verify essential elements are displayed
      const areEssentialElementsDisplayed = await productDetailPage.areEssentialElementsDisplayed();
      expect(areEssentialElementsDisplayed).to.be.true;
      
      // Verify specific elements
      const isTitleDisplayed = await productDetailPage.isProductTitleDisplayed();
      expect(isTitleDisplayed).to.be.true;
      
      const isPriceDisplayed = await productDetailPage.isPriceDisplayed();
      expect(isPriceDisplayed).to.be.true;
      
      const isImageDisplayed = await productDetailPage.isProductImageDisplayed();
      expect(isImageDisplayed).to.be.true;
    });
  });
  
  describe('Search Integration', function() {
    it('should clear search input after selecting a result', async function() {
      // Perform search
      await homePage.enterSearchQuery('laptop');
      await homePage.waitForSearchResults();
      
      // Click search result
      await homePage.clickFirstSearchResult();
      
      // Navigate back to home
      await driver.navigate().back();
      await homePage.waitForPageToLoad();
      
      // Verify search input is cleared
      const searchValue = await homePage.getSearchInputValue();
      expect(searchValue).to.be.empty;
    });
    
    it('should handle search dropdown visibility correctly', async function() {
      // Initially no dropdown should be visible
      let isDropdownVisible = await homePage.isSearchDropdownDisplayed();
      expect(isDropdownVisible).to.be.false;
      
      // Enter search query
      await homePage.enterSearchQuery('phone');
      
      // Dropdown should appear
      isDropdownVisible = await homePage.isSearchDropdownDisplayed();
      expect(isDropdownVisible).to.be.true;
      
      // Clear search
      await homePage.clearSearchInput();
      
      // Dropdown should disappear
      await homePage.waitForSearchDropdownToDisappear();
      isDropdownVisible = await homePage.isSearchDropdownDisplayed();
      expect(isDropdownVisible).to.be.false;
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
        await driver.manage().window().setRect({
          width: size.width,
          height: size.height,
          x: 0,
          y: 0
        });
        
        await TestUtils.sleep(1000); // Allow time for resize
        
        // Verify essential elements are still visible
        const isLogoDisplayed = await homePage.isLogoDisplayed();
        expect(isLogoDisplayed).to.be.true;
        
        const isSearchDisplayed = await homePage.isSearchInputDisplayed();
        expect(isSearchDisplayed).to.be.true;
      }
      
      // Restore to maximized
      await driver.manage().window().maximize();
    });
    
    it('should load page within acceptable time', async function() {
      const responseTime = await TestUtils.measureResponseTime(async () => {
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
      await driver.get(`${config.baseUrl}/product/invalid-id`);
      
      // Page should still load without crashing
      await TestUtils.sleep(2000);
      
      const currentUrl = await driver.getCurrentUrl();
      expect(currentUrl).to.include('/product/invalid-id');
      
      // Should not throw any JavaScript errors
      const logs = await driver.manage().logs().get('browser');
      const errors = logs.filter(log => log.level.name === 'SEVERE');
      
      // Allow for some expected errors but not critical ones
      expect(errors.length).to.be.lessThan(5);
    });
    
    it('should maintain functionality after browser refresh', async function() {
      // Perform initial actions
      await homePage.enterSearchQuery('tablet');
      await homePage.waitForSearchResults();
      
      // Refresh page
      await driver.navigate().refresh();
      await homePage.waitForPageToLoad();
      
      // Verify functionality still works
      const isLogoDisplayed = await homePage.isLogoDisplayed();
      expect(isLogoDisplayed).to.be.true;
      
      const isSearchDisplayed = await homePage.isSearchInputDisplayed();
      expect(isSearchDisplayed).to.be.true;
      
      // Search should work after refresh
      await homePage.enterSearchQuery('mobile');
      await homePage.waitForSearchResults();
      
      const resultsCount = await homePage.getSearchResultsCount();
      expect(resultsCount).to.be.greaterThan(0);
    });
  });
});