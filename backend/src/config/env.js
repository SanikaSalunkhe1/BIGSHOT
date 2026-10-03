import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4000),
  MONGODB_URI: z.string().default('mongodb://127.0.0.1:27017/bigshot?replicaSet=rs0'),
  APP_ORIGIN: z.string().default('http://localhost:5173'),
  SESSION_SECRET: z.string().default('development-insecure-secret-key-replace-in-production-min-32-chars-long!'),
  ADMIN_KEY: z.string().min(8, 'Admin key must be at least 8 characters').default('technitude-bigshot-super-admin-secret-key-2026'),
  EVENT_SLUG: z.string().default('technitude-2026'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  TRUST_PROXY_HOPS: z.coerce.number().default(1),
  ANSWER_DURATION_MS: z.coerce.number().default(30000),
  GUESS_DURATION_MS: z.coerce.number().default(20000)
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Environment validation failed:', parsed.error.format());
  if (process.env.NODE_ENV === 'production') {
    process.exit(1);
  }
}

export const config = parsed.success ? parsed.data : envSchema.parse({});
