import { PrismaClient } from '@prisma/client';
import winston from 'winston';

// Configure logger for database operations
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    }),
  ],
});

// Singleton Prisma client instance
let prisma: PrismaClient | null = null;

/**
 * Get or create Prisma client instance with proper error handling
 * @returns PrismaClient instance
 */
export function getPrismaClient(): PrismaClient {
  if (!prisma) {
    try {
      prisma = new PrismaClient({
        log: [
          { emit: 'stdout', level: 'query' },
          { emit: 'stdout', level: 'error' },
          { emit: 'stdout', level: 'info' },
          { emit: 'stdout', level: 'warn' },
        ],
        errorFormat: 'pretty',
      });

      logger.info('Prisma client initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize Prisma client', { error });
      throw new Error('Database connection initialization failed');
    }
  }

  return prisma;
}

/**
 * Test database connection
 * @returns Promise<boolean> - true if connection successful
 */
export async function testDatabaseConnection(): Promise<boolean> {
  try {
    const client = getPrismaClient();
    await client.$queryRaw`SELECT 1`;
    logger.info('Database connection test successful');
    return true;
  } catch (error) {
    logger.error('Database connection test failed', { error });
    return false;
  }
}

/**
 * Gracefully disconnect from database
 */
export async function disconnectDatabase(): Promise<void> {
  if (prisma) {
    try {
      await prisma.$disconnect();
      logger.info('Database disconnected successfully');
    } catch (error) {
      logger.error('Error disconnecting from database', { error });
    } finally {
      prisma = null;
    }
  }
}

/**
 * Handle database connection errors with retry logic
 * @param operation - Database operation to retry
 * @param maxRetries - Maximum number of retry attempts
 * @param retryDelay - Delay between retries in milliseconds
 */
export async function withRetry<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  retryDelay: number = 1000
): Promise<T> {
  let lastError: Error;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error as Error;

      logger.warn(
        `Database operation failed (attempt ${attempt}/${maxRetries})`,
        {
          error: lastError.message,
          attempt,
        }
      );

      if (attempt === maxRetries) {
        break;
      }

      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, retryDelay));
    }
  }

  logger.error('Database operation failed after all retry attempts', {
    error: lastError!.message,
    maxRetries,
  });

  throw lastError!;
}

/**
 * Database health check utility
 */
export async function getDatabaseHealth(): Promise<{
  status: 'healthy' | 'unhealthy';
  message: string;
  timestamp: Date;
}> {
  try {
    const isConnected = await testDatabaseConnection();

    if (isConnected) {
      return {
        status: 'healthy',
        message: 'Database connection is working properly',
        timestamp: new Date(),
      };
    } else {
      return {
        status: 'unhealthy',
        message: 'Database connection failed',
        timestamp: new Date(),
      };
    }
  } catch (error) {
    return {
      status: 'unhealthy',
      message: `Database health check failed: ${(error as Error).message}`,
      timestamp: new Date(),
    };
  }
}

// Export the Prisma client instance for direct use
export { prisma };
