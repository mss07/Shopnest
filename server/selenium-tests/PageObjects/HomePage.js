const { By, until } = require('selenium-webdriver');
const TestUtils = require('../utils/testUtils');
const config = require('../config/testConfig');

class HomePage {
  constructor(driver) {
    this.driver = driver;
    
    // Page Elements
    this.locators = {
      logo: By.xpath("//img[@alt='logo']"),
      searchInput: By.xpath("//input[@placeholder='Search for products, brands and more']"),
      searchIcon: By.xpath("//div[contains(@class, 'MuiSvgIcon-root') or contains(@data-testid, 'SearchIcon')]"),
      searchDropdown: By.xpath("//ul[contains(@class, 'MuiList-root')]"),
      searchResults: By.xpath("//ul[contains(@class, 'MuiList-root')]//li//a"),
      categoryItems: By.xpath("//img[@alt='nav']"),
      
      // Product sections
      discountsSection: By.xpath("//div[contains(text(), 'Discounts for You')]"),
      suggestedItemsSection: By.xpath("//div[contains(text(), 'Suggested Items')]"),
      topSelectionSection: By.xpath("//div[contains(text(), 'Top Selection')]"),
      recommendedItemsSection: By.xpath("//div[contains(text(), 'Recommended Items')]")
    };
  }
  
  async navigateToHome() {
    await this.driver.get(config.baseUrl);
    await this.waitForPageToLoad();
  }
  
  async waitForPageToLoad() {
    await TestUtils.waitForElementToBeVisible(this.driver, this.locators.logo);
    await TestUtils.waitForElementToBeVisible(this.driver, this.locators.searchInput);
  }
  
  async isLogoDisplayed() {
    try {
      const logo = await this.driver.findElement(this.locators.logo);
      return await TestUtils.isElementDisplayed(logo);
    } catch (error) {
      return false;
    }
  }
  
  async isSearchInputDisplayed() {
    try {
      const searchInput = await this.driver.findElement(this.locators.searchInput);
      return await TestUtils.isElementDisplayed(searchInput);
    } catch (error) {
      return false;
    }
  }
  
  async enterSearchQuery(query) {
    const searchInput = await TestUtils.waitForElementToBeClickable(this.driver, this.locators.searchInput);
    await TestUtils.clearAndType(this.driver, searchInput, query);
  }
  
  async clearSearchInput() {
    const searchInput = await this.driver.findElement(this.locators.searchInput);
    await searchInput.clear();
  }
  
  async clickSearchIcon() {
    const searchIcon = await TestUtils.waitForElementToBeClickable(this.driver, this.locators.searchIcon);
    await searchIcon.click();
  }
  
  async isSearchDropdownDisplayed() {
    try {
      await TestUtils.waitForElementToBeVisible(this.driver, this.locators.searchDropdown, 5000);
      return true;
    } catch (error) {
      return false;
    }
  }
  
  async getSearchResults() {
    await TestUtils.waitForElementsToBePresent(this.driver, this.locators.searchResults);
    return await this.driver.findElements(this.locators.searchResults);
  }
  
  async getSearchResultsCount() {
    const results = await this.getSearchResults();
    return results.length;
  }
  
  async clickFirstSearchResult() {
    const results = await this.getSearchResults();
    if (results.length > 0) {
      await results[0].click();
    }
  }
  
  async clickSearchResult(index) {
    const results = await this.getSearchResults();
    if (index < results.length) {
      await results[index].click();
    }
  }
  
  async getSearchResultText(index) {
    const results = await this.getSearchResults();
    if (index < results.length) {
      return await TestUtils.getElementText(results[index]);
    }
    return '';
  }
  
  async getAllSearchResultTexts() {
    const results = await this.getSearchResults();
    const texts = [];
    for (const result of results) {
      const text = await TestUtils.getElementText(result);
      texts.push(text);
    }
    return texts;
  }
  
  async areAllProductSectionsDisplayed() {
    try {
      await TestUtils.waitForElementToBeVisible(this.driver, this.locators.discountsSection);
      await TestUtils.waitForElementToBeVisible(this.driver, this.locators.suggestedItemsSection);
      await TestUtils.waitForElementToBeVisible(this.driver, this.locators.topSelectionSection);
      await TestUtils.waitForElementToBeVisible(this.driver, this.locators.recommendedItemsSection);
      return true;
    } catch (error) {
      return false;
    }
  }
  
  async isProductSectionDisplayed(sectionName) {
    try {
      const sectionLocator = By.xpath(`//div[contains(text(), '${sectionName}')]`);
      await TestUtils.waitForElementToBeVisible(this.driver, sectionLocator);
      return true;
    } catch (error) {
      return false;
    }
  }
  
  async getCategoryItemsCount() {
    const categoryItems = await this.driver.findElements(this.locators.categoryItems);
    return categoryItems.length;
  }
  
  async areCategoryItemsDisplayed() {
    try {
      const categoryItems = await this.driver.findElements(this.locators.categoryItems);
      if (categoryItems.length === 0) return false;
      
      for (const item of categoryItems) {
        if (!(await TestUtils.isElementDisplayed(item))) {
          return false;
        }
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
      await this.driver.wait(
        until.stalenessOf(await this.driver.findElement(this.locators.searchDropdown)),
        config.explicitWait
      );
    } catch (error) {
      // Element might not exist, which is fine
    }
  }
  
  async getSearchInputValue() {
    const searchInput = await this.driver.findElement(this.locators.searchInput);
    return await searchInput.getAttribute('value');
  }
  
  async waitForSearchResults() {
    await TestUtils.waitForElementsToBePresent(this.driver, this.locators.searchResults);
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

module.exports = HomePage;