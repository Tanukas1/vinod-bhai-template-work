import { PrismaClient } from '@prisma/client';

declare global {
  var __aurelPrisma: PrismaClient | undefined;
}

export const prisma =
  global.__aurelPrisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  global.__aurelPrisma = prisma;
}
