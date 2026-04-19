const now = () => new Date().toISOString();

const info = (message, data = null) => {
  console.log(`[INFO] ${now()} - ${message}`, data || '');
};

const warn = (message, data = null) => {
  console.warn(`[WARN] ${now()} - ${message}`, data || '');
};

const error = (message, data = null) => {
  console.error(`[ERROR] ${now()} - ${message}`, data || '');
};

module.exports = {
  info,
  warn,
  error,
};
