const { expect } = require('chai');
const { Key } = require('selenium-webdriver');
const DriverFactory = require('../utils/driverFactory');
const TestUtils = require('../utils/testUtils');
const HomePage = require('../pageObjects/HomePage');
const ProductDetailPage = require('../pageObjects/ProductDetailPage');
const config = require('../config/testConfig');

describe('Product Search Tests', function() {
  let driver;
  let homePage;
  let productDetailPage;
  
  this.timeout(30000);
  
  beforeEach(async function() {
    driver = await DriverFactory.createDriver();
    homePage = new HomePage(driver);
    productDetailPage = new ProductDetailPage(driver);
    await homePage.navigateToHome();
  });
  
  afterEach(async function() {
    if (this.currentTest.state === 'failed') {
      await TestUtils.takeScreenshot(driver, this.currentTest.title);
    }
    if (driver) {
      await driver.quit();
    }
  });
  
  describe('Basic Search Functionality', function() {
    it('should return results for valid product searches', async function() {
      const validQueries = config.testData.validSearchQueries;
      
      for (const query of validQueries) {
        await homePage.enterSearchQuery(query);
        await homePage.waitForSearchResults();
        
        const resultsCount = await homePage.getSearchResultsCount();
        expect(resultsCount).to.be.greaterThan(0, `No results found for query: ${query}`);
        
        // Clear search for next iteration
        await homePage.clearSearchInput();
        await homePage.waitForSearchDropdownToDisappear();
      }
    });
    
    it('should display search results dropdown when typing', async function() {
      await homePage.enterSearchQuery('mobile');
      
      const isDropdownDisplayed = await homePage.isSearchDropdownDisplayed();
      expect(isDropdownDisplayed).to.be.true;
      
      const resultsCount = await homePage.getSearchResultsCount();
      expect(resultsCount).to.be.greaterThan(0);
    });
  });
  
  describe('Search Result Quality', function() {
    it('should return relevant results containing search query', async function() {
      const searchQuery = 'phone';
      await homePage.performSearch(searchQuery);
      
      const containsQuery = await homePage.searchResultsContainQuery(searchQuery);
      expect(containsQuery).to.be.true;
    });
    
    it('should handle partial search terms correctly', async function() {
      const partialQueries = config.testData.partialSearchQueries;
      
      for (const query of partialQueries) {
        await homePage.enterSearchQuery(query);
        await homePage.waitForSearchResults();
        
        const resultsCount = await homePage.getSearchResultsCount();
        expect(resultsCount).to.be.greaterThan(0, `No results for partial query: ${query}`);
        
        await homePage.clearSearchInput();
        await homePage.waitForSearchDropdownToDisappear();
      }
    });
  });
  
  describe('Search Navigation', function() {
    it('should navigate to product page when clicking search result', async function() {
      await homePage.performSearch('mobile');
      
      const firstResultText = await homePage.getSearchResultText(0);
      expect(firstResultText).to.not.be.empty;
      
      await homePage.clickFirstSearchResult();
      
      const isOnProductPage = await productDetailPage.isOnProductDetailPage();
      expect(isOnProductPage).to.be.true;
    });
  });
});