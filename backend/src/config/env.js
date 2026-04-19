const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT || 5000),
  MONGO_URI: process.env.MONGO_URI || '',
  JWT_SECRET: process.env.JWT_SECRET || 'govconnect-dev-secret',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '1d',
  
  // Email configuration
  EMAIL_SERVICE: process.env.EMAIL_SERVICE || 'gmail', // 'gmail' or 'smtp'
  EMAIL_HOST: process.env.EMAIL_HOST || '', // For SMTP
  EMAIL_PORT: Number(process.env.EMAIL_PORT || 587),
  EMAIL_SECURE: process.env.EMAIL_SECURE || 'false', // 'true' for 465, 'false' for other ports
  EMAIL_USER: process.env.EMAIL_USER || '', // Gmail or SMTP username
  EMAIL_PASSWORD: process.env.EMAIL_PASSWORD || '', // Gmail app password or SMTP password
  EMAIL_FROM: process.env.EMAIL_FROM || '', // Display name or email
};

module.exports = env;
