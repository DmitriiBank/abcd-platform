import * as Joi from 'joi';

export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  PORT: Joi.number().default(3000),

  DATABASE_URL: Joi.string().uri().required(),

  JWT_ACCESS_SECRET: Joi.string().min(16).required(),
  JWT_ACCESS_TOKEN_TTL: Joi.string().required(),
  JWT_REFRESH_SECRET: Joi.string().min(16).required(),
  JWT_REFRESH_TOKEN_TTL: Joi.number().required(),
  JWT_REFRESH_EXPIRES_IN: Joi.string().required(),

  COOKIE_DOMAIN: Joi.string().required(),
  CORS_ORIGIN: Joi.string().required(),

  STRIPE_SECRET_KEY: Joi.string().required(),
  STRIPE_WEBHOOK_SECRET: Joi.string().required(),

  VIDEO_PROVIDER: Joi.string().default('mock'),
  APP_PUBLIC_URL: Joi.string().uri().optional(),

  // --- Integrations (optional; services degrade to logging when absent) ---
  RESEND_API_KEY: Joi.string().optional(),
  EMAIL_FROM: Joi.string().optional(),
  ADMIN_EMAIL: Joi.string().email().optional(),

  TELEGRAM_BOT_TOKEN: Joi.string().optional(),
  TELEGRAM_WEBHOOK_SECRET: Joi.string().optional(),
  TELEGRAM_ADMIN_CHAT_ID: Joi.string().optional(),

  REDIS_HOST: Joi.string().optional(),
  REDIS_PORT: Joi.number().optional(),
  STORAGE_BUCKET: Joi.string().optional(),
}).unknown(true);
