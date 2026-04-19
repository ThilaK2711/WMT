const crypto = require('crypto');

const hashPassword = (plainText) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(plainText, salt, 10000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
};

const comparePassword = (plainText, storedHash) => {
  if (!storedHash || !storedHash.includes(':')) {
    return plainText === storedHash;
  }

  const [salt, originalHash] = storedHash.split(':');
  const hash = crypto.pbkdf2Sync(plainText, salt, 10000, 64, 'sha512').toString('hex');
  return hash === originalHash;
};

module.exports = {
  hashPassword,
  comparePassword,
};
