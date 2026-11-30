const crypto = require('crypto');

// This repo is public, so the value that used to sit in .env.example is known to everyone.
const PUBLISHED_EXAMPLE_SECRETS = new Set([
  'corollary_super_secret_jwt_key_math_intuition_2026',
  'corollary_super_secret_jwt_key_change_in_production',
]);

const isProd = process.env.NODE_ENV === 'production';
let secret = process.env.JWT_SECRET;

if (!secret || PUBLISHED_EXAMPLE_SECRETS.has(secret) || secret.length < 32) {
  if (isProd) {
    console.error('FATAL: set JWT_SECRET to a random string of 32+ characters in production.');
    console.error('Generate one: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"');
    process.exit(1);
  }
  // Dev only: a random per-boot secret. Tokens stop working after a restart, which is fine locally.
  secret = crypto.randomBytes(32).toString('hex');
  console.warn('WARN: JWT_SECRET missing or weak, using a random one for this run (logins reset on restart).');
}

module.exports = {
  JWT_SECRET: secret,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
};
