const config = {
  // Browser Configuration
  browser: process.env.BROWSER || 'chrome',
  headless: process.env.HEADLESS === 'false' ? false : true, // Default to headless on Windows
  
  // Application URLs
  baseUrl: process.env.BASE_URL || 'http://localhost:3000',
  apiUrl: process.env.API_URL || 'http://localhost:8000',
  
  // Timeouts (in milliseconds)
  implicitWait: 10000,
  explicitWait: 15000,
  pageLoadTimeout: 30000,
  
  // Test Data
  testData: {
    username: 'testuser',
    password: 'testpass123',
    email: 'test@example.com',
    
    // Search Test Data
    validSearchQueries: ['phone', 'laptop', 'mobile', 'tablet', 'headphones'],
    invalidSearchQueries: ['@#$%', 'xyz123', 'nonexistentproduct'],
    partialSearchQueries: ['mob', 'lap', 'tab'],
    caseVariations: ['PHONE', 'Phone', 'phone', 'pHoNe']
  },
  
  // Screenshot Configuration
  screenshots: {
    onFailure: true,
    path: 'test-output/screenshots/'
  },
  
  // Reporting
  reports: {
    path: 'test-output/reports/',
    title: 'ShopNest Selenium Test Report'
  }
};

module.exports = config;