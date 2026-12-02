const { By } = require('selenium-webdriver');
const TestUtils = require('../utils/testUtils');

class ProductDetailPage {
  constructor(driver) {
    this.driver = driver;
    
    // Page Elements
    this.locators = {
      productDetailContainer: By.xpath("//div[contains(@style, 'Background: #f2f2f2')]"),
      productTitle: By.xpath("//h1 | //h2 | //div[contains(@class, 'MuiTypography-root')]"),
      priceElement: By.xpath("//*[contains(text(), '₹')]"),
      productImage: By.xpath("//img"),
      ratingElement: By.xpath("//*[contains(text(), 'Rating')]"),
      discountElement: By.xpath("//*[contains(text(), 'off')]"),
      addToCartButton: By.xpath("//button[contains(text(), 'ADD TO CART') or contains(text(), 'Add to Cart')]"),
      buyNowButton: By.xpath("//button[contains(text(), 'BUY NOW') or contains(text(), 'Buy Now')]")
    };
  }
  
  async waitForPageToLoad() {
    await TestUtils.waitForElementToBeVisible(this.driver, this.locators.productDetailContainer);
    await TestUtils.waitForElementToBeVisible(this.driver, this.locators.productTitle);
  }
  
  async isProductDetailPageLoaded() {
    try {
      await TestUtils.waitForElementToBeVisible(this.driver, this.locators.productDetailContainer, 10000);
      return true;
    } catch (error) {
      return false;
    }
  }
  
  async isProductTitleDisplayed() {
    try {
      const productTitle = await TestUtils.waitForElementToBeVisible(this.driver, this.locators.productTitle);
      return await TestUtils.isElementDisplayed(productTitle);
    } catch (error) {
      return false;
    }
  }
  
  async getProductTitle() {
    try {
      const productTitle = await TestUtils.waitForElementToBeVisible(this.driver, this.locators.productTitle);
      return await TestUtils.getElementText(productTitle);
    } catch (error) {
      return '';
    }
  }
  
  async isPriceDisplayed() {
    try {
      const priceElement = await TestUtils.waitForElementToBeVisible(this.driver, this.locators.priceElement);
      return await TestUtils.isElementDisplayed(priceElement);
    } catch (error) {
      return false;
    }
  }
  
  async getPrice() {
    try {
      const priceElement = await TestUtils.waitForElementToBeVisible(this.driver, this.locators.priceElement);
      return await TestUtils.getElementText(priceElement);
    } catch (error) {
      return '';
    }
  }
  
  async isProductImageDisplayed() {
    try {
      const productImage = await TestUtils.waitForElementToBeVisible(this.driver, this.locators.productImage);
      return await TestUtils.isElementDisplayed(productImage);
    } catch (error) {
      return false;
    }
  }
  
  async isRatingDisplayed() {
    try {
      const ratingElement = await this.driver.findElement(this.locators.ratingElement);
      return await TestUtils.isElementDisplayed(ratingElement);
    } catch (error) {
      return false;
    }
  }
  
  async getRating() {
    if (await this.isRatingDisplayed()) {
      const ratingElement = await this.driver.findElement(this.locators.ratingElement);
      return await TestUtils.getElementText(ratingElement);
    }
    return '';
  }
  
  async isDiscountDisplayed() {
    try {
      const discountElement = await this.driver.findElement(this.locators.discountElement);
      return await TestUtils.isElementDisplayed(discountElement);
    } catch (error) {
      return false;
    }
  }
  
  async getDiscount() {
    if (await this.isDiscountDisplayed()) {
      const discountElement = await this.driver.findElement(this.locators.discountElement);
      return await TestUtils.getElementText(discountElement);
    }
    return '';
  }
  
  async isAddToCartButtonDisplayed() {
    try {
      const addToCartButton = await this.driver.findElement(this.locators.addToCartButton);
      return await TestUtils.isElementDisplayed(addToCartButton);
    } catch (error) {
      return false;
    }
  }
  
  async clickAddToCartButton() {
    if (await this.isAddToCartButtonDisplayed()) {
      const addToCartButton = await TestUtils.waitForElementToBeClickable(this.driver, this.locators.addToCartButton);
      await addToCartButton.click();
    }
  }
  
  async isBuyNowButtonDisplayed() {
    try {
      const buyNowButton = await this.driver.findElement(this.locators.buyNowButton);
      return await TestUtils.isElementDisplayed(buyNowButton);
    } catch (error) {
      return false;
    }
  }
  
  async clickBuyNowButton() {
    if (await this.isBuyNowButtonDisplayed()) {
      const buyNowButton = await TestUtils.waitForElementToBeClickable(this.driver, this.locators.buyNowButton);
      await buyNowButton.click();
    }
  }
  
  async areEssentialElementsDisplayed() {
    const titleDisplayed = await this.isProductTitleDisplayed();
    const priceDisplayed = await this.isPriceDisplayed();
    const imageDisplayed = await this.isProductImageDisplayed();
    
    return titleDisplayed && priceDisplayed && imageDisplayed;
  }
  
  async isOnProductDetailPage() {
    const currentUrl = await this.driver.getCurrentUrl();
    return currentUrl.includes('/product/');
  }
  
  async getProductIdFromUrl() {
    const currentUrl = await this.driver.getCurrentUrl();
    if (currentUrl.includes('/product/')) {
      const urlParts = currentUrl.split('/product/');
      if (urlParts.length > 1) {
        return urlParts[1].split('?')[0]; // Remove query parameters if any
      }
    }
    return '';
  }
  
  async navigateToProduct(productId) {
    const productUrl = `${require('../config/testConfig').baseUrl}/product/${productId}`;
    await this.driver.get(productUrl);
    await this.waitForPageToLoad();
  }
  
  async getAllProductDetails() {
    return {
      title: await this.getProductTitle(),
      price: await this.getPrice(),
      rating: await this.getRating(),
      discount: await this.getDiscount(),
      productId: await this.getProductIdFromUrl()
    };
  }
}

module.exports = ProductDetailPage;