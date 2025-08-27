#!/usr/bin/env ts-node

/**
 * Database initialization script
 * This script sets up the database connection and runs initial checks
 */

import {
  getPrismaClient,
  testDatabaseConnection,
  getDatabaseHealth,
} from '../config/database';
import winston from 'winston';

// Configure logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.colorize(),
    winston.format.simple()
  ),
  transports: [new winston.transports.Console()],
});

async function initializeDatabase(): Promise<void> {
  try {
    logger.info('Starting database initialization...');

    // Test database connection
    logger.info('Testing database connection...');
    const isConnected = await testDatabaseConnection();

    if (!isConnected) {
      throw new Error('Failed to connect to database');
    }

    // Get database health status
    const health = await getDatabaseHealth();
    logger.info('Database health check:', health);

    // Initialize Prisma client
    const prisma = getPrismaClient();

    // Run a simple query to verify schema
    try {
      const contactCount = await prisma.contact.count();
      logger.info(
        `Database initialized successfully. Current contact count: ${contactCount}`
      );
    } catch (error) {
      logger.warn(
        'Schema verification failed - database may need migration:',
        (error as Error).message
      );
    }

    logger.info('Database initialization completed successfully');
  } catch (error) {
    logger.error('Database initialization failed:', (error as Error).message);
    process.exit(1);
  }
}

// Run initialization if this script is executed directly
if (require.main === module) {
  initializeDatabase()
    .then(() => {
      logger.info('Database initialization script completed');
      process.exit(0);
    })
    .catch(error => {
      logger.error('Database initialization script failed:', error);
      process.exit(1);
    });
}

export { initializeDatabase };
