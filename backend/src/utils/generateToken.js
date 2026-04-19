const crypto = require('crypto');
const env = require('../config/env');

const getExpiryMs = () => {
  const raw = String(env.JWT_EXPIRES_IN || '1d').trim();
  const match = raw.match(/^(\d+)([smhd])$/i);

  if (!match) {
    return 24 * 60 * 60 * 1000;
  }

  const value = Number(match[1]);
  const unit = match[2].toLowerCase();

  if (unit === 's') return value * 1000;
  if (unit === 'm') return value * 60 * 1000;
  if (unit === 'h') return value * 60 * 60 * 1000;
  return value * 24 * 60 * 60 * 1000;
};

const generateToken = (payload) => {
  const tokenPayload = {
    ...payload,
    exp: Date.now() + getExpiryMs(),
  };

  const encoded = Buffer.from(JSON.stringify(tokenPayload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', env.JWT_SECRET)
    .update(encoded)
    .digest('base64url');

  return `${encoded}.${signature}`;
};

const verifyToken = (token) => {
  if (!token || !token.includes('.')) {
    throw new Error('Invalid token format');
  }

  const [encoded, signature] = token.split('.');
  const expectedSignature = crypto
    .createHmac('sha256', env.JWT_SECRET)
    .update(encoded)
    .digest('base64url');

  if (signature !== expectedSignature) {
    throw new Error('Invalid token signature');
  }

  const decoded = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));

  if (!decoded.exp || Date.now() > decoded.exp) {
    throw new Error('Token expired');
  }

  return decoded;
};

module.exports = {
  generateToken,
  verifyToken,
};
