const PuppeteerUtils = require('../utils/puppeteerUtils');
const config = require('../config/testConfig');

class PuppeteerProductDetailPage {
  constructor(page) {
    this.page = page;
    
    // Page Elements
    this.selectors = {
      productTitle: 'h1, .product-title, [data-testid="product-title"]',
      productPrice: '.price, .product-price, [data-testid="product-price"]',
      productImage: '.product-image img, .MuiCardMedia-img, img[alt*="product"]',
      addToCartButton: 'button:has-text("Add to Cart"), [data-testid="add-to-cart"]',
      productDescription: '.product-description, .description',
      breadcrumb: '.breadcrumb, nav[aria-label="breadcrumb"]',
      backButton: 'button:has-text("Back"), .back-button'
    };
  }
  
  async navigateToProduct(productId) {
    const productUrl = `${config.baseUrl}/product/${productId}`;
    await this.page.goto(productUrl, { waitUntil: 'networkidle2' });
    await this.waitForPageToLoad();
  }
  
  async waitForPageToLoad() {
    // Wait for any of the essential elements to load
    try {
      await this.page.waitForSelector(this.selectors.productTitle, { timeout: 10000 });
    } catch (error) {
      // If specific selectors don't work, wait for general page load
      await this.page.waitForNavigation({ waitUntil: 'networkidle2' });
    }
  }
  
  async isOnProductDetailPage() {
    const url = this.page.url();
    return url.includes('/product/') || url.includes('/products/');
  }
  
  async isProductDetailPageLoaded() {
    try {
      // Check if essential elements are present
      const titleExists = await this.page.$(this.selectors.productTitle) !== null;
      const imageExists = await this.page.$(this.selectors.productImage) !== null;
      
      return titleExists || imageExists;
    } catch (error) {
      return false;
    }
  }
  
  async areEssentialElementsDisplayed() {
    try {
      const title = await this.isProductTitleDisplayed();
      const price = await this.isPriceDisplayed();
      const image = await this.isProductImageDisplayed();
      
      // At least 2 out of 3 essential elements should be displayed
      const displayedCount = [title, price, image].filter(Boolean).length;
      return displayedCount >= 2;
    } catch (error) {
      return false;
    }
  }
  
  async isProductTitleDisplayed() {
    return await PuppeteerUtils.isElementVisible(this.page, this.selectors.productTitle);
  }
  
  async isPriceDisplayed() {
    return await PuppeteerUtils.isElementVisible(this.page, this.selectors.productPrice);
  }
  
  async isProductImageDisplayed() {
    return await PuppeteerUtils.isElementVisible(this.page, this.selectors.productImage);
  }
  
  async getProductTitle() {
    return await PuppeteerUtils.getElementText(this.page, this.selectors.productTitle);
  }
  
  async getProductPrice() {
    return await PuppeteerUtils.getElementText(this.page, this.selectors.productPrice);
  }
  
  async clickAddToCart() {
    try {
      await this.page.click(this.selectors.addToCartButton);
    } catch (error) {
      console.warn('Add to cart button not found or not clickable');
    }
  }
  
  async getProductDescription() {
    return await PuppeteerUtils.getElementText(this.page, this.selectors.productDescription);
  }
  
  async clickBackButton() {
    try {
      await this.page.click(this.selectors.backButton);
    } catch (error) {
      // If no back button, use browser back
      await this.page.goBack();
    }
  }
  
  async isBreadcrumbDisplayed() {
    return await PuppeteerUtils.isElementVisible(this.page, this.selectors.breadcrumb);
  }
  
  async scrollToElement(selector) {
    await PuppeteerUtils.scrollToElement(this.page, selector);
  }
  
  async takeProductScreenshot(filename) {
    await PuppeteerUtils.takeScreenshot(this.page, filename);
  }
}

module.exports = PuppeteerProductDetailPage;