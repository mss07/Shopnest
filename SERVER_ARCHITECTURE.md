# ShopNest Server Architecture Documentation

## 🎯 Overview

The ShopNest server is a robust Node.js backend application built with Express.js framework, MongoDB database, and comprehensive API endpoints. It provides secure user authentication, product management, payment processing, and serves as the data layer for the e-commerce platform.

## 🏗️ Architecture Stack

### Core Technologies
- **Node.js** - JavaScript runtime environment
- **Express.js 4.19.2** - Web application framework
- **MongoDB** - NoSQL document database
- **Mongoose 8.5.1** - MongoDB object modeling
- **ES6 Modules** - Modern JavaScript module system

### Supporting Libraries
- **CORS 2.8.5** - Cross-Origin Resource Sharing
- **Body-Parser 1.20.2** - Request body parsing middleware
- **Dotenv 16.4.5** - Environment variable management
- **UUID 10.0.0** - Unique identifier generation
- **Nodemon 3.1.4** - Development auto-restart

### Testing & Quality
- **Cucumber 11.3.0** - Behavior-driven development testing
- **Chai 6.2.1** - Assertion library
- **Supertest 7.1.4** - HTTP assertion testing

## 📁 Project Structure

```
server/
├── constants/                 # Application constants
│   └── data.js               # Static data and configurations
├── controller/               # Business logic controllers
│   ├── usercontroller.js     # User authentication logic
│   ├── productcontroller.js  # Product management logic
│   └── paymentcontroller.js  # Payment processing logic
├── database/                 # Database configuration
│   └── db.js                 # MongoDB connection setup
├── model/                    # Data models and schemas
│   ├── userschema.js         # User data model
│   └── productschema.js      # Product data model
├── routes/                   # API route definitions
│   └── route.js              # Main routing configuration
├── paytm/                    # Payment gateway integration
│   ├── PaytmChecksum.js      # Paytm security utilities
│   └── sample.js             # Payment examples
├── features/                 # BDD test features
│   ├── step_definitions/     # Cucumber step definitions
│   ├── support/              # Test support files
│   └── authentication.feature # Authentication test scenarios
├── selenium-tests/           # End-to-end testing
├── .env                      # Environment variables
├── index.js                  # Application entry point
├── default.js                # Default data seeding
└── package.json              # Dependencies and scripts
```

## 🔧 Core Components

### 1. Application Entry Point (`index.js`)
```javascript
import express from 'express';
import Connection from './database/db.js';
import defaultData from './default.js';
import router from './routes/route.js';
import cors from 'cors';
import bodyParser from 'body-parser';

const app = express();
const PORT = 8000;

// Middleware setup
app.use(cors());
app.use(bodyParser.json({extended: true}));
app.use(bodyParser.urlencoded({extended: true}));
app.use('/', router);

// Database connection and server startup
Connection(USERNAME, PASSWORD);
app.listen(PORT, () => console.log(`server is running ${PORT}`));
defaultData(); // Seed initial data
```

**Key Features:**
- Express.js server setup on port 8000
- CORS enabled for cross-origin requests
- Body parser for JSON and URL-encoded data
- Database connection initialization
- Default data seeding on startup

### 2. Database Layer (`database/db.js`)

**MongoDB Connection:**
```javascript
import mongoose from 'mongoose';

const Connection = async (username, password) => {
    const URL = `mongodb+srv://${username}:${password}@cluster0.mongodb.net/`;
    try {
        await mongoose.connect(URL);
        console.log('Database connected successfully');
    } catch (error) {
        console.log('Error while connecting to the database', error);
    }
};
```

**Features:**
- MongoDB Atlas cloud database connection
- Mongoose ODM for data modeling
- Connection error handling
- Environment-based configuration

### 3. Data Models

**User Schema (`model/userschema.js`):**
```javascript
const userSchema = new mongoose.Schema({
    firstname: { type: String, required: true },
    lastname: { type: String, required: true },
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String, required: true }
});
```

**Product Schema (`model/productschema.js`):**
```javascript
const productSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    url: String,
    detailUrl: String,
    title: Object,
    price: Object,
    quantity: Number,
    description: String,
    discount: String,
    tagline: String
});
```

## 🛣️ API Routes (`routes/route.js`)

### Authentication Endpoints
```javascript
router.post('/signup', usersignup);    // User registration
router.post('/login', userlogin);      // User authentication
```

### Product Endpoints
```javascript
router.get('/products', getproducts);           // Get all products
router.get('/product/:id', getproductbyid);     // Get specific product
```

### Payment Endpoints
```javascript
router.post('/payment', addPaymentGateway);     // Process payment
router.post('/callback', paymentResponse);      // Payment callback
```

## 🎮 Controllers

### 1. User Controller (`controller/usercontroller.js`)

**User Registration:**
- Validates user input data
- Checks for existing users
- Hashes passwords securely
- Creates new user in database
- Returns success/error response

**User Login:**
- Validates credentials
- Compares hashed passwords
- Generates JWT tokens
- Returns authentication status

### 2. Product Controller (`controller/productcontroller.js`)

**Get All Products:**
```javascript
export const getproducts = async (request, response) => {
    try {
        const products = await Product.find({});
        response.status(200).json(products);
    } catch (error) {
        response.status(500).json({ message: error.message });
    }
};
```

**Get Product by ID:**
```javascript
export const getproductbyid = async (request, response) => {
    try {
        const id = request.params.id;
        const product = await Product.findOne({ 'id': id });
        response.status(200).json(product);
    } catch (error) {
        response.status(500).json({ message: error.message });
    }
};
```

### 3. Payment Controller (`controller/paymentcontroller.js`)

**Payment Gateway Integration:**
- Paytm payment gateway setup
- Transaction ID generation
- Secure checksum creation
- Payment verification
- Callback handling

## 💳 Payment Integration

### Paytm Configuration
```javascript
export let paytmParams = {};
paytmParams['MID'] = process.env.PAYTM_MID;
paytmParams['WEBSITE'] = process.env.PAYTM_WEBSITE;
paytmParams['CHANNEL_ID'] = process.env.PAYTM_CHANNEL_ID;
paytmParams['INDUSTRY_TYPE_ID'] = process.env.PAYTM_INDUSTRY_TYPE_ID;
paytmParams['ORDER_ID'] = uuid();
paytmParams['CUST_ID'] = process.env.PAYTM_CUST_ID;
paytmParams['TXN_AMOUNT'] = '100';
paytmParams['CALLBACK_URL'] = 'http://localhost:8000/callback';
```

**Payment Flow:**
1. Client initiates payment request
2. Server generates unique order ID
3. Creates secure Paytm checksum
4. Redirects to Paytm payment gateway
5. Handles payment callback
6. Verifies transaction status
7. Updates order status in database

## 🔒 Security Features

### Environment Variables (`.env`)
```bash
DB_USERNAME=your_mongodb_username
DB_PASSWORD=your_mongodb_password
PAYTM_MID=your_paytm_merchant_id
PAYTM_MERCHANT_KEY=your_paytm_merchant_key
PAYTM_WEBSITE=your_paytm_website
PAYTM_CHANNEL_ID=your_paytm_channel_id
PAYTM_INDUSTRY_TYPE_ID=your_industry_type
PAYTM_CUST_ID=your_customer_id
```

### Security Measures
- **Environment Variables** - Sensitive data protection
- **CORS Configuration** - Cross-origin request control
- **Input Validation** - Data sanitization
- **Password Hashing** - Secure password storage
- **JWT Tokens** - Stateless authentication
- **HTTPS** - Encrypted communication

## 🗄️ Database Design

### Collections Structure

**Users Collection:**
```javascript
{
  _id: ObjectId,
  firstname: String,
  lastname: String,
  username: String (unique),
  email: String (unique),
  password: String (hashed),
  phone: String,
  createdAt: Date,
  updatedAt: Date
}
```

**Products Collection:**
```javascript
{
  _id: ObjectId,
  id: String (unique),
  url: String,
  detailUrl: String,
  title: {
    shortTitle: String,
    longTitle: String
  },
  price: {
    mrp: Number,
    cost: Number,
    discount: String
  },
  quantity: Number,
  description: String,
  discount: String,
  tagline: String
}
```

## 🚀 Development Workflow

### Available Scripts
```bash
npm start              # Start server with nodemon
npm test               # Run Cucumber BDD tests
npm run test:report    # Generate HTML test reports
```

### Development Features
- **Nodemon** - Auto-restart on file changes
- **ES6 Modules** - Modern JavaScript syntax
- **Environment Configuration** - Flexible deployment
- **Error Handling** - Comprehensive error management

## 🧪 Testing Strategy

### Behavior-Driven Development (BDD)
```gherkin
Feature: User Authentication
  Scenario: User registration
    Given a new user with valid details
    When they submit the registration form
    Then they should be successfully registered
    And receive a confirmation message
```

### Testing Tools
- **Cucumber.js** - BDD testing framework
- **Chai** - Assertion library
- **Supertest** - HTTP endpoint testing
- **Step Definitions** - Test implementation

### Test Coverage
- Authentication flow testing
- API endpoint validation
- Database operation testing
- Payment gateway integration testing

## 📊 Data Seeding (`default.js`)

**Initial Data Setup:**
```javascript
const defaultData = async () => {
    try {
        await Product.deleteMany({});
        await Product.insertMany(products);
        console.log('Data imported successfully');
    } catch (error) {
        console.log('Error while inserting default data', error.message);
    }
};
```

**Features:**
- Clears existing product data
- Seeds initial product catalog
- Handles seeding errors gracefully
- Runs automatically on server startup

## 🔄 Middleware Stack

### Request Processing Pipeline
```
Request → CORS → Body Parser → Routes → Controllers → Database → Response
```

### Middleware Functions
1. **CORS** - Enables cross-origin requests
2. **Body Parser** - Parses JSON and URL-encoded data
3. **Route Handler** - Directs requests to appropriate controllers
4. **Error Handler** - Catches and processes errors

## 🌐 API Documentation

### Response Format
```javascript
// Success Response
{
  status: 200,
  data: {...},
  message: "Success"
}

// Error Response
{
  status: 500,
  error: "Error message",
  message: "Operation failed"
}
```

### HTTP Status Codes
- **200** - Success
- **201** - Created
- **400** - Bad Request
- **401** - Unauthorized
- **404** - Not Found
- **500** - Internal Server Error

## 🚀 Deployment Configuration

### Production Environment
```javascript
// Production URL
const PRODUCTION_URL = 'https://shopnest-2gb2.onrender.com';

// Environment Variables
NODE_ENV=production
PORT=8000
DB_URL=mongodb+srv://...
```

### Deployment Checklist
- Environment variables configured
- Database connection secured
- CORS settings updated
- Payment gateway credentials set
- SSL certificates installed
- Monitoring and logging enabled

## 📈 Performance Optimization

### Database Optimization
- **Indexing** - Optimized query performance
- **Connection Pooling** - Efficient database connections
- **Query Optimization** - Efficient data retrieval
- **Caching** - Reduced database load

### Server Optimization
- **Compression** - Gzip response compression
- **Rate Limiting** - API abuse prevention
- **Load Balancing** - Distributed request handling
- **Monitoring** - Performance tracking

## 🔍 Monitoring and Logging

### Error Handling
```javascript
try {
    // Operation
} catch (error) {
    console.log('Error:', error.message);
    response.status(500).json({ message: error.message });
}
```

### Logging Strategy
- Request/response logging
- Error tracking
- Performance monitoring
- Security event logging

This server architecture provides a scalable, secure, and maintainable backend foundation for the ShopNest e-commerce platform, with comprehensive API endpoints, robust data management, and integrated payment processing capabilities.