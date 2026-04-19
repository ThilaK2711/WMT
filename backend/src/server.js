const env = require('./config/env');
const connectDB = require('./config/db');
const app = require('./app');
const { testEmailConfig } = require('./services/email.service');

connectDB();

// Test email configuration on startup
testEmailConfig();

const server = app.listen(env.PORT, () => {
  console.log(`Server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
});

process.on('unhandledRejection', (err) => {
  console.log(`Error: ${err.message}`);
  server.close(() => process.exit(1));
});
