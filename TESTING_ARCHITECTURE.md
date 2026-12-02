# ShopNest Testing Architecture Guide

## 📋 Table of Contents

1. [Overview](#overview)
2. [Testing Layers](#testing-layers)
3. [Commands Reference](#commands-reference)
4. [Architecture Diagrams](#architecture-diagrams)
5. [Testing Tools & Technologies](#testing-tools--technologies)
6. [Learning Path](#learning-path)
7. [Test Execution Flow](#test-execution-flow)
8. [Best Practices](#best-practices)

---

## 🎯 Overview

ShopNest implements a **comprehensive 3-layer testing strategy** covering:

- **Unit Tests** (Frontend - React components)
- **API/Integration Tests** (Backend - BDD with Cucumber)
- **End-to-End Tests** (Full application - Puppeteer/Selenium)

### Testing Philosophy

```
┌─────────────────────────────────────────────────────────┐
│                    Testing Pyramid                       │
├─────────────────────────────────────────────────────────┤
│                        /\                                │
│                       /  \    E2E Tests                  │
│                      /    \   (Puppeteer/Selenium)       │
│                     /──────\  Fewer, Slower              │
│                    /        \                            │
│                   /  API     \                           │
│                  / Integration\                          │
│                 /    Tests     \                         │
│                /   (Cucumber)   \                        │
│               /──────────────────\                       │
│              /                    \                      │
│             /      Unit Tests      \                     │
│            /   (Vitest + RTL)       \                    │
│           /──────────────────────────\                   │
│          /    More, Faster, Cheaper   \                  │
│         /                              \                 │
└─────────────────────────────────────────────────────────┘
```

---

## 🏗️ Testing Layers


### Layer 1: Unit Tests (Frontend)

**Location**: `client/src/**/*.test.js`

**Purpose**: Test individual React components in isolation

**Technology Stack**:
- **Vitest**: Fast unit test framework (Vite-native)
- **React Testing Library (RTL)**: Component testing utilities
- **@testing-library/jest-dom**: Custom DOM matchers

**Example Test**:
```javascript
import { render, screen } from '@testing-library/react';
import App from './App';

test('renders learn react link', () => {
  render(<App />);
  const linkElement = screen.getByText(/learn react/i);
  expect(linkElement).toBeInTheDocument();
});
```

**Configuration**: `client/vitest.config.js`

---

### Layer 2: API/Integration Tests (Backend)

**Location**: `server/features/**/*.feature`

**Purpose**: Test API endpoints and business logic using BDD

**Technology Stack**:
- **Cucumber**: BDD framework with Gherkin syntax
- **Supertest**: HTTP assertion library
- **Chai**: Assertion library
- **Mocha**: Test runner (used by Cucumber)

**Example Feature**:
```gherkin
Feature: Authentication APIs
  
  Scenario: User signup with valid credentials
    When user submits signup request with:
      | firstname | John            |
      | username  | johndoe         |
      | password  | password123     |
    Then response status code should be 200
    And response should contain user object
```

**Configuration**: `server/cucumber.js`

---

