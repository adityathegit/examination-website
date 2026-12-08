import 'dotenv/config';
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from './schema.d.js';
import contractJson from './schema.json' with { type: 'json' };

export const contract = contractFromJson<Contract>(contractJson);

export const db = () => postgres({
  contract,
  url: process.env['DATABASE_URL']!,
});

const globalForDB = globalThis as unknown as {
  prisma: ReturnType<typeof db> | undefined; 
};

const prisma = globalForDB.prisma ?? db();

if(process.env.NODE_ENV !== 'production') {
  globalForDB.prisma = prisma;
}

export default prisma;
