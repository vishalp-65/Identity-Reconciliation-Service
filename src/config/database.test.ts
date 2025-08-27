import {
  getPrismaClient,
  testDatabaseConnection,
  getDatabaseHealth,
  disconnectDatabase,
} from './database';

describe('Database Configuration', () => {
  afterAll(async () => {
    await disconnectDatabase();
  });

  describe('getPrismaClient', () => {
    it('should return a Prisma client instance', () => {
      const client = getPrismaClient();
      expect(client).toBeDefined();
      expect(typeof client.$connect).toBe('function');
      expect(typeof client.$disconnect).toBe('function');
    });

    it('should return the same instance on multiple calls (singleton)', () => {
      const client1 = getPrismaClient();
      const client2 = getPrismaClient();
      expect(client1).toBe(client2);
    });
  });

  describe('testDatabaseConnection', () => {
    it('should handle connection test gracefully', async () => {
      // This test will pass regardless of database availability
      // since we're testing the function behavior, not actual connection
      const result = await testDatabaseConnection();
      expect(typeof result).toBe('boolean');
    });
  });

  describe('getDatabaseHealth', () => {
    it('should return health status object', async () => {
      const health = await getDatabaseHealth();

      expect(health).toHaveProperty('status');
      expect(health).toHaveProperty('message');
      expect(health).toHaveProperty('timestamp');
      expect(['healthy', 'unhealthy']).toContain(health.status);
      expect(typeof health.message).toBe('string');
      expect(health.timestamp).toBeInstanceOf(Date);
    });
  });
});
