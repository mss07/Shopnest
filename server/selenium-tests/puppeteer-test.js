const { expect } = require('chai');
const puppeteer = require('puppeteer');
const config = require('./config/testConfig');

describe('Puppeteer Connection Test', function() {
  let browser;
  let page;
  
  this.timeout(60000);
  
  beforeEach(async function() {
    console.log('Launching browser...');
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    page = await browser.newPage();
    console.log('Browser launched successfully');
  });
  
  afterEach(async function() {
    if (browser) {
      await browser.close();
    }
  });
  
  it('should connect to the application with Puppeteer', async function() {
    console.log('Navigating to:', config.baseUrl);
    await page.goto(config.baseUrl, { waitUntil: 'networkidle2' });
    
    const title = await page.title();
    console.log('Page title:', title);
    
    const url = page.url();
    console.log('Current URL:', url);
    
    expect(title).to.not.be.empty;
    expect(url).to.include('localhost:3000');
    
    // Try to find some basic elements
    const logo = await page.$('img[alt*="logo"]');
    console.log('Logo found:', !!logo);
    
    const searchInput = await page.$('input[placeholder*="Search"]');
    console.log('Search input found:', !!searchInput);
  });
});