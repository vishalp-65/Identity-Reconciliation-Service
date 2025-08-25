// Global test setup
// This file runs before each test file

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL =
  'postgresql://test:test@localhost:5432/identity_test';

// Increase timeout for database operations in tests
jest.setTimeout(10000);
