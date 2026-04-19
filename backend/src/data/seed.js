const connectDB = require('../config/db');
const Department = require('../models/Department');
const Province = require('../models/Province');

const seed = async () => {
  await connectDB();

  await Department.deleteMany({});
  await Province.deleteMany({});

  await Department.insertMany([
    { name: 'Road Development Authority', code: 'RDA' },
    { name: 'Water Supply and Drainage Board', code: 'NWSDB' },
    { name: 'Ceylon Electricity Board', code: 'CEB' },
  ]);

  await Province.insertMany([
    { name: 'Western', code: 'WP' },
    { name: 'Central', code: 'CP' },
    { name: 'Southern', code: 'SP' },
  ]);

  console.log('Seed data inserted successfully');
  process.exit(0);
};

seed().catch((error) => {
  console.error('Seed failed:', error.message);
  process.exit(1);
});
