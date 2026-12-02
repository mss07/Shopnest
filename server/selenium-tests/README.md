# ShopNest Selenium Test Suite (JavaScript)

This directory contains comprehensive Selenium WebDriver tests for the ShopNest e-commerce application, focusing on **Product Browsing & Search** functionality using JavaScript/Node.js.

**Note:** Due to WebDriver compatibility issues on Windows, we've also included **Puppeteer-based tests** which provide the same functionality with better Windows compatibility.

## 🚀 Test Coverage

### Product Browsing Tests
- ✅ Homepage loading verification
- ✅ Product slide sections display
- ✅ Navigation bar categories
- ✅ Product detail page elements
- ✅ UI component responsiveness
- ✅ Error handling and edge cases

### Product Search Tests
- ✅ Valid product search functionality
- ✅ Partial search term matching
- ✅ Case-insensitive search
- ✅ Special character handling
- ✅ Search dropdown behavior
- ✅ Search result navigation
- ✅ Performance testing
- ✅ Edge cases (long input, rapid searches)

## 📁 Project Structure

```
selenium-tests/
├── config/
│   └── testConfig.js                # Test configuration settings
├── utils/
│   ├── driverFactory.js             # WebDriver factory and setup
│   ├── testUtils.js                 # Common test utilities
│   ├── puppeteerFactory.js          # Puppeteer browser factory
│   └── puppeteerUtils.js            # Puppeteer test utilities
├── pageObjects/
│   ├── HomePage.js                  # Home page object model (Selenium)
│   ├── ProductDetailPage.js         # Product detail page object (Selenium)
│   ├── PuppeteerHomePage.js         # Home page object model (Puppeteer)
│   └── PuppeteerProductDetailPage.js # Product detail page object (Puppeteer)
├── tests/
│   ├── productBrowsing.test.js      # Product browsing test cases (Selenium)
│   ├── productSearch.test.js        # Search functionality tests (Selenium)
│   ├── puppeteerProductBrowsing.test.js # Product browsing tests (Puppeteer)
│   └── puppeteerProductSearch.test.js   # Search functionality tests (Puppeteer)
├── package.json                     # Node.js dependencies
├── config.properties                # Environment configuration
└── README.md                        # This file
```

## 🛠️ Setup & Installation

### Prerequisites
- Node.js 16+ and npm
- Chrome/Firefox/Edge browser
- ShopNest application running

### Installation Steps

1. **Install Dependencies**
   ```bash
   cd server/selenium-tests
   npm install
   ```

2. **Start ShopNest Application**
   ```bash
   # Terminal 1 - Start backend server
   cd server
   npm start

   # Terminal 2 - Start frontend client
   cd client
   npm start
   ```

3. **Configure Test Settings**
   Environment variables or edit `config/testConfig.js`:
   ```javascript
   browser: 'chrome',        // chrome, firefox, edge
   baseUrl: 'http://localhost:3000',
   headless: false
   ```

## 🏃‍♂️ Running Tests

### Puppeteer Tests (Recommended for Windows)
```bash
# Run all Puppeteer tests
npm run test:puppeteer-all

# Run specific Puppeteer test suites
npm run test:puppeteer-browsing
npm run test:puppeteer-search

# Run simple connection test
npm run test:puppeteer
```

### Selenium WebDriver Tests
```bash
# Run all tests
npm test

# Run specific test suite
npm run test:browsing
npm run test:search
```

### Run with Different Browser (Selenium only)
```bash
npm run test:firefox
npm run test:edge
```

### Run in Headless Mode (Selenium only)
```bash
npm run test:headless
```

## 📊 Test Reports

After running tests, reports are generated in:
- `target/surefire-reports/` - TestNG HTML reports
- `test-output/` - Detailed test results
- `test-output/screenshots/` - Screenshots of failed tests

## 🧪 Test Scenarios

### Search Functionality Tests

| Test Case | Description | Expected Result |
|-----------|-------------|-----------------|
| Valid Search | Search for "phone", "laptop", etc. | Results displayed |
| Partial Search | Search for "mob" (mobile) | Matching results shown |
| Case Insensitive | "PHONE", "Phone", "phone" | Same results for all |
| Special Characters | "@#$%", "123" | Graceful handling |
| Empty Search | Clear search input | No dropdown shown |
| Long Input | Very long search string | Input accepted |
| Rapid Searches | Multiple quick searches | Final results shown |

### Browsing Tests

| Test Case | Description | Expected Result |
|-----------|-------------|-----------------|
| Homepage Load | Navigate to homepage | All elements visible |
| Product Sections | Check slide sections | All 4 sections displayed |
| Category Navigation | Click category items | Navigation works |
| Product Detail | Click product link | Detail page loads |
| Search Navigation | Click search result | Product page opens |

## 🔧 Configuration Options

### Browser Configuration
```properties
# Supported browsers: chrome, firefox, edge
browser=chrome
headless=false
```

### Timeout Settings
```properties
implicit.wait=10
explicit.wait=15
page.load.timeout=30
```

### Test Data
```properties
search.valid.queries=phone,laptop,mobile,tablet,headphones
search.invalid.queries=@#$%,xyz123,nonexistentproduct
```

## 🐛 Troubleshooting

### Common Issues

1. **WebDriver Not Found**
   - Solution: WebDriverManager automatically downloads drivers
   - Ensure internet connection for first run

2. **Application Not Running**
   - Ensure both frontend (port 3000) and backend (port 8000) are running
   - Check `base.url` in config.properties

3. **Element Not Found**
   - Increase wait times in config.properties
   - Check if application UI has changed

4. **Tests Failing Intermittently**
   - Add explicit waits for dynamic content
   - Check network stability

### Debug Mode
Run tests with debug logging:
```bash
mvn test -Dlog4j.configuration=debug
```

## 📈 Extending Tests

### Adding New Test Cases
1. Create new test method in appropriate test class
2. Use Page Object Model for element interactions
3. Follow naming convention: `testFeatureName()`
4. Add proper assertions and error messages

### Adding New Page Objects
1. Create new class in `PageObjects/` package
2. Use `@FindBy` annotations for elements
3. Implement page-specific actions
4. Add wait conditions for dynamic elements

## 🤝 Best Practices

- ✅ Use Page Object Model pattern
- ✅ Implement explicit waits
- ✅ Add meaningful assertions
- ✅ Use data-driven testing
- ✅ Take screenshots on failures
- ✅ Clean up resources in @AfterMethod
- ✅ Use descriptive test names
- ✅ Group related tests with priorities

## 📝 Notes

- Tests are designed to run against the React frontend on port 3000
- Backend API should be running on port 8000
- Tests use Material-UI component selectors
- Search functionality tests the real-time dropdown feature
- All tests include proper wait conditions for dynamic content

## 🔄 Continuous Integration

For CI/CD integration, use:
```bash
mvn clean test -Dheadless=true -Dbrowser=chrome
```

This runs tests in headless mode suitable for automated pipelines.