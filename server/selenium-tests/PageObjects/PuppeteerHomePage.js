const PuppeteerUtils = require('../utils/puppeteerUtils');
const config = require('../config/testConfig');

class PuppeteerHomePage {
  constructor(page) {
    this.page = page;
    
    // Page Elements - using CSS selectors for Puppeteer
    this.selectors = {
      logo: 'img[alt*="logo"]',
      searchInput: 'input[placeholder*="Search"]',
      searchIcon: '[data-testid="SearchIcon"], .MuiSvgIcon-root',
      searchDropdown: '.MuiList-root',
      searchResults: '.MuiList-root li a',
      categoryItems: 'img[alt="nav"]',
      
      // Product sections
      discountsSection: 'div:has-text("Discounts for You")',
      suggestedItemsSection: 'div:has-text("Suggested Items")',
      topSelectionSection: 'div:has-text("Top Selection")',
      recommendedItemsSection: 'div:has-text("Recommended Items")'
    };
  }
  
  async navigateToHome() {
    await this.page.goto(config.baseUrl, { waitUntil: 'networkidle2' });
    await this.waitForPageToLoad();
  }
  
  async waitForPageToLoad() {
    await PuppeteerUtils.waitForElement(this.page, this.selectors.logo);
    await PuppeteerUtils.waitForElement(this.page, this.selectors.searchInput);
  }
  
  async isLogoDisplayed() {
    return await PuppeteerUtils.isElementVisible(this.page, this.selectors.logo);
  }
  
  async isSearchInputDisplayed() {
    return await PuppeteerUtils.isElementVisible(this.page, this.selectors.searchInput);
  }
  
  async enterSearchQuery(query) {
    await this.page.waitForSelector(this.selectors.searchInput);
    await PuppeteerUtils.clearAndType(this.page, this.selectors.searchInput, query);
  }
  
  async clearSearchInput() {
    await this.page.click(this.selectors.searchInput, { clickCount: 3 });
    await this.page.keyboard.press('Backspace');
  }
  
  async clickSearchIcon() {
    await this.page.click(this.selectors.searchIcon);
  }
  
  async isSearchDropdownDisplayed() {
    try {
      await this.page.waitForSelector(this.selectors.searchDropdown, { timeout: 5000 });
      return await PuppeteerUtils.isElementVisible(this.page, this.selectors.searchDropdown);
    } catch (error) {
      return false;
    }
  }
  
  async getSearchResults() {
    // Try multiple selectors for search results
    const selectors = [
      '.MuiList-root li a',
      '.MuiAutocomplete-listbox li',
      '.search-results a',
      '.dropdown-menu a',
      'ul li a',
      '[role="listbox"] [role="option"]',
      '.autocomplete-item'
    ];
    
    for (const selector of selectors) {
      try {
        await this.page.waitForSelector(selector, { timeout: 3000 });
        const results = await this.page.$$(selector);
        if (results.length > 0) {
          console.log(`Found ${results.length} search results with selector: ${selector}`);
          return results;
        }
      } catch (error) {
        // Try next selector
        continue;
      }
    }
    
    console.log('No search results found with any selector');
    return [];
  }
  
  async getSearchResultsCount() {
    const results = await this.getSearchResults();
    return results.length;
  }
  
  async clickFirstSearchResult() {
    const results = await this.getSearchResults();
    if (results.length > 0) {
      try {
        // Scroll to element first
        await results[0].scrollIntoView();
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Try to click
        await results[0].click();
      } catch (error) {
        console.log('Direct click failed, trying alternative method');
        
        // Alternative: get href and navigate
        try {
          const href = await results[0].evaluate(el => el.href);
          if (href) {
            await this.page.goto(href);
          } else {
            console.log('No href found, trying to click with JavaScript');
            await results[0].evaluate(el => el.click());
          }
        } catch (altError) {
          console.log('All click methods failed:', altError.message);
        }
      }
    }
  }
  
  async clickSearchResult(index) {
    const results = await this.getSearchResults();
    if (index < results.length) {
      try {
        await results[index].scrollIntoView();
        await new Promise(resolve => setTimeout(resolve, 500));
        await results[index].click();
      } catch (error) {
        console.log(`Click failed for result ${index}, trying alternative method`);
        try {
          const href = await results[index].evaluate(el => el.href);
          if (href) {
            await this.page.goto(href);
          } else {
            await results[index].evaluate(el => el.click());
          }
        } catch (altError) {
          console.log('All click methods failed:', altError.message);
        }
      }
    }
  }
  
  async getSearchResultText(index) {
    const results = await this.getSearchResults();
    if (index < results.length) {
      return await results[index].evaluate(el => el.textContent.trim());
    }
    return '';
  }
  
  async getAllSearchResultTexts() {
    const results = await this.getSearchResults();
    const texts = [];
    for (const result of results) {
      const text = await result.evaluate(el => el.textContent.trim());
      texts.push(text);
    }
    return texts;
  }
  
  async areAllProductSectionsDisplayed() {
    try {
      // Use more flexible selectors for product sections
      const sections = [
        'div:has-text("Discounts")',
        'div:has-text("Suggested")',
        'div:has-text("Selection")',
        'div:has-text("Recommended")'
      ];
      
      for (const section of sections) {
        const element = await this.page.$(section);
        if (!element) return false;
      }
      return true;
    } catch (error) {
      return false;
    }
  }
  
  async isProductSectionDisplayed(sectionName) {
    try {
      const selector = `div:has-text("${sectionName}")`;
      return await PuppeteerUtils.isElementVisible(this.page, selector);
    } catch (error) {
      return false;
    }
  }
  
  async getCategoryItemsCount() {
    const categoryItems = await this.page.$$(this.selectors.categoryItems);
    return categoryItems.length;
  }
  
  async areCategoryItemsDisplayed() {
    try {
      const categoryItems = await this.page.$$(this.selectors.categoryItems);
      if (categoryItems.length === 0) return false;
      
      for (const item of categoryItems) {
        const isVisible = await item.isIntersectingViewport();
        if (!isVisible) return false;
      }
      return true;
    } catch (error) {
      return false;
    }
  }
  
  async searchResultsContainQuery(query) {
    const resultTexts = await this.getAllSearchResultTexts();
    return resultTexts.some(text => 
      text.toLowerCase().includes(query.toLowerCase())
    );
  }
  
  async waitForSearchDropdownToDisappear() {
    try {
      await this.page.waitForSelector(this.selectors.searchDropdown, { 
        state: 'hidden', 
        timeout: config.explicitWait 
      });
    } catch (error) {
      // Element might not exist, which is fine
    }
  }
  
  async getSearchInputValue() {
    return await this.page.$eval(this.selectors.searchInput, el => el.value);
  }
  
  async waitForSearchResults() {
    // Try to wait for search results with multiple selectors
    const selectors = [
      '.MuiList-root li a',
      '.MuiAutocomplete-listbox li',
      '.search-results a',
      'ul li a'
    ];
    
    for (const selector of selectors) {
      try {
        await this.page.waitForSelector(selector, { timeout: 3000 });
        console.log(`Search results found with selector: ${selector}`);
        return;
      } catch (error) {
        continue;
      }
    }
    
    console.log('No search results found, continuing anyway');
  }
  
  async performSearch(query) {
    await this.enterSearchQuery(query);
    await this.waitForSearchResults();
  }
  
  async getProductSections() {
    return [
      'Discounts for You',
      'Suggested Items',
      'Top Selection',
      'Recommended Items'
    ];
  }
}

module.exports = PuppeteerHomePage;