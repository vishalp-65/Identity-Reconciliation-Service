import { Contact as PrismaContact } from '@prisma/client';

// Re-export Prisma types with our naming convention
export type Contact = PrismaContact;

// Database operation result types
export interface DatabaseResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// Contact creation data type
export interface CreateContactData {
  phoneNumber?: string;
  email?: string;
  linkedId?: number;
  linkPrecedence: 'primary' | 'secondary';
}

// Contact update data type
export interface UpdateContactData {
  phoneNumber?: string;
  email?: string;
  linkedId?: number;
  linkPrecedence?: 'primary' | 'secondary';
  updatedAt?: Date;
}

// Database connection configuration
export interface DatabaseConfig {
  url: string;
  connectionTimeout?: number;
  poolSize?: number;
}

// Database health status
export interface DatabaseHealth {
  status: 'healthy' | 'unhealthy';
  message: string;
  timestamp: Date;
}

// Query filter types for contact searches
export interface ContactFilters {
  email?: string;
  phoneNumber?: string;
  linkedId?: number;
  linkPrecedence?: 'primary' | 'secondary';
  excludeDeleted?: boolean;
}

// Pagination options
export interface PaginationOptions {
  skip?: number;
  take?: number;
}

// Contact search options
export interface ContactSearchOptions extends PaginationOptions {
  filters?: ContactFilters;
  orderBy?: {
    field: keyof Contact;
    direction: 'asc' | 'desc';
  };
}
