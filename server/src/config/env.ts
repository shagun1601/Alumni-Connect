import dotenv from 'dotenv';
dotenv.config();

export const ENV = {
  PORT: parseInt(process.env.PORT || '5000', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:3000',
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/alumni_mentorship',
  JWT_SECRET: process.env.JWT_SECRET || 'super_secret_jwt_key_at_least_32_characters_long_for_security',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  COOKIE_SECRET: process.env.COOKIE_SECRET || 'super_secret_cookie_signing_key_secure_32_chars',
  DEFAULT_MAX_CONCURRENT_MENTEES: parseInt(process.env.DEFAULT_MAX_CONCURRENT_MENTEES || '3', 10),
  MAX_STUDENT_PENDING_REQUESTS: parseInt(process.env.MAX_STUDENT_PENDING_REQUESTS || '3', 10),
  REQUEST_EXPIRY_DAYS: parseInt(process.env.REQUEST_EXPIRY_DAYS || '7', 10),
  ENGAGEMENT_INACTIVITY_DAYS: parseInt(process.env.ENGAGEMENT_INACTIVITY_DAYS || '14', 10),
};
