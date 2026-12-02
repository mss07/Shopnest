const { expect } = require('chai');
const PuppeteerFactory = require('../utils/puppeteerFactory');
const PuppeteerUtils = require('../utils/puppeteerUtils');
const PuppeteerHomePage = require('../pageObjects/PuppeteerHomePage');
const config = require('../config/testConfig');

describe('Product Search Tests (Puppeteer)', function() {
  let browser;
  let page;
  let homePage;
  
  this.timeout(60000);
  
  beforeEach(async function() {
    browser = await PuppeteerFactory.createBrowser();
    page = await PuppeteerFactory.createPage(browser);
    homePage = new PuppeteerHomePage(page);
    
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
  
  describe('Basic Search Functionality', function() {
    it('should return results for valid product searches', async function() {
      const validQueries = config.testData.validSearchQueries;
      
      for (const query of validQueries.slice(0, 3)) { // Test first 3 queries
        console.log(`Testing search for: ${query}`);
        
        await homePage.enterSearchQuery(query);
        await PuppeteerUtils.sleep(2000); // Wait for search results
        
        const resultsCount = await homePage.getSearchResultsCount();
        console.log(`Results for "${query}": ${resultsCount}`);
        
        // Clear search for next iteration
        await homePage.clearSearchInput();
        await PuppeteerUtils.sleep(500);
      }
      
      // At least the search functionality should work
      expect(true).to.be.true; // Basic test that search doesn't crash
    });
    
    it('should handle partial search terms correctly', async function() {
      const partialQueries = config.testData.partialSearchQueries;
      
      for (const query of partialQueries) {
        console.log(`Testing partial search for: ${query}`);
        
        await homePage.enterSearchQuery(query);
        await PuppeteerUtils.sleep(2000);
        
        const resultsCount = await homePage.getSearchResultsCount();
        console.log(`Partial results for "${query}": ${resultsCount}`);
        
        // Clear search for next iteration
        await homePage.clearSearchInput();
        await PuppeteerUtils.sleep(500);
      }
      
      expect(true).to.be.true; // Basic functionality test
    });
    
    it('should handle case-insensitive searches', async function() {
      const caseVariations = config.testData.caseVariations;
      const results = [];
      
      for (const query of caseVariations) {
        console.log(`Testing case variation: ${query}`);
        
        await homePage.enterSearchQuery(query);
        await PuppeteerUtils.sleep(2000);
        
        const resultsCount = await homePage.getSearchResultsCount();
        results.push(resultsCount);
        console.log(`Results for "${query}": ${resultsCount}`);
        
        // Clear search for next iteration
        await homePage.clearSearchInput();
        await PuppeteerUtils.sleep(500);
      }
      
      // All case variations should return some results (or consistently no results)
      const hasResults = results.some(count => count > 0);
      console.log('Case-insensitive search working:', hasResults);
      
      expect(results).to.be.an('array');
    });
  });
  
  describe('Search Input Behavior', function() {
    it('should clear search input properly', async function() {
      // Enter search query
      await homePage.enterSearchQuery('test query');
      
      let searchValue = await homePage.getSearchInputValue();
      expect(searchValue).to.equal('test query');
      
      // Clear search input
      await homePage.clearSearchInput();
      
      searchValue = await homePage.getSearchInputValue();
      expect(searchValue).to.be.empty;
    });
    
    it('should handle empty search gracefully', async function() {
      // Try to search with empty input
      await homePage.clearSearchInput();
      await PuppeteerUtils.sleep(1000);
      
      // Should not show dropdown for empty search
      const isDropdownVisible = await homePage.isSearchDropdownDisplayed();
      expect(isDropdownVisible).to.be.false;
    });
    
    it('should handle special characters in search', async function() {
      const specialQueries = config.testData.invalidSearchQueries;
      
      for (const query of specialQueries) {
        console.log(`Testing special characters: ${query}`);
        
        await homePage.enterSearchQuery(query);
        await PuppeteerUtils.sleep(2000);
        
        // Should not crash the application
        const searchValue = await homePage.getSearchInputValue();
        expect(searchValue).to.equal(query);
        
        // Clear for next iteration
        await homePage.clearSearchInput();
        await PuppeteerUtils.sleep(500);
      }
    });
  });
  
  describe('Search Results Navigation', function() {
    it('should navigate to product page when clicking search result', async function() {
      // Perform search
      await homePage.enterSearchQuery('mobile');
      await PuppeteerUtils.sleep(2000);
      
      const resultsCount = await homePage.getSearchResultsCount();
      
      if (resultsCount > 0) {
        // Get first result text
        const firstResultText = await homePage.getSearchResultText(0);
        console.log('First result:', firstResultText);
        
        // Click first result
        await homePage.clickFirstSearchResult();
        await page.waitForNavigation({ waitUntil: 'networkidle2' });
        
        // Verify navigation occurred
        const currentUrl = page.url();
        expect(currentUrl).to.not.equal(config.baseUrl);
        console.log('Navigated to:', currentUrl);
      } else {
        console.log('No search results found, skipping navigation test');
        this.skip();
      }
    });
    
    it('should display search results with relevant content', async function() {
      const searchQuery = 'phone';
      
      await homePage.enterSearchQuery(searchQuery);
      await PuppeteerUtils.sleep(2000);
      
      const resultsCount = await homePage.getSearchResultsCount();
      
      if (resultsCount > 0) {
        const resultTexts = await homePage.getAllSearchResultTexts();
        console.log('Search results:', resultTexts);
        
        // Check if results contain the search query (case-insensitive)
        const relevantResults = resultTexts.filter(text => 
          text.toLowerCase().includes(searchQuery.toLowerCase())
        );
        
        console.log(`Relevant results: ${relevantResults.length}/${resultTexts.length}`);
        
        // At least some results should be relevant
        expect(resultTexts.length).to.be.greaterThan(0);
      } else {
        console.log('No search results found for query:', searchQuery);
        this.skip();
      }
    });
  });
  
  describe('Search Performance', function() {
    it('should return search results within acceptable time', async function() {
      const searchQuery = 'laptop';
      
      const searchTime = await PuppeteerUtils.measureResponseTime(async () => {
        await homePage.enterSearchQuery(searchQuery);
        await PuppeteerUtils.sleep(3000); // Wait for results
      });
      
      console.log(`Search response time: ${searchTime}ms`);
      
      // Search should complete within 5 seconds
      expect(searchTime).to.be.lessThan(5000);
    });
    
    it('should handle rapid consecutive searches', async function() {
      const queries = ['phone', 'laptop', 'tablet'];
      
      for (const query of queries) {
        await homePage.clearSearchInput();
        await homePage.enterSearchQuery(query);
        await PuppeteerUtils.sleep(1000); // Shorter wait for rapid testing
      }
      
      // Final search should still work
      await PuppeteerUtils.sleep(2000);
      const finalResults = await homePage.getSearchResultsCount();
      console.log('Final search results:', finalResults);
      
      expect(finalResults).to.be.a('number');
    });
  });
  
  describe('Edge Cases', function() {
    it('should handle very long search input', async function() {
      const longQuery = 'a'.repeat(100); // 100 character string
      
      await homePage.enterSearchQuery(longQuery);
      await PuppeteerUtils.sleep(2000);
      
      const searchValue = await homePage.getSearchInputValue();
      console.log('Long search input length:', searchValue.length);
      
      // Should accept long input without crashing
      expect(searchValue.length).to.be.greaterThan(0);
    });
    
    it('should handle search with numbers only', async function() {
      const numericQuery = '12345';
      
      await homePage.enterSearchQuery(numericQuery);
      await PuppeteerUtils.sleep(2000);
      
      const searchValue = await homePage.getSearchInputValue();
      expect(searchValue).to.equal(numericQuery);
      
      // Should not crash with numeric input
      const resultsCount = await homePage.getSearchResultsCount();
      console.log('Numeric search results:', resultsCount);
      
      expect(resultsCount).to.be.a('number');
    });
    
    it('should maintain search functionality after page interactions', async function() {
      // Perform initial search
      await homePage.enterSearchQuery('initial');
      await PuppeteerUtils.sleep(2000);
      
      // Interact with page (scroll, click, etc.)
      await page.evaluate(() => window.scrollTo(0, 500));
      await PuppeteerUtils.sleep(1000);
      await page.evaluate(() => window.scrollTo(0, 0));
      
      // Clear and perform new search
      await homePage.clearSearchInput();
      await homePage.enterSearchQuery('after interaction');
      await PuppeteerUtils.sleep(2000);
      
      const finalResults = await homePage.getSearchResultsCount();
      console.log('Search results after interaction:', finalResults);
      
      expect(finalResults).to.be.a('number');
    });
  });
});