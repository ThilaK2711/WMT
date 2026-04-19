const express = require('express');
const morgan = require('morgan');
const helmet = require('helmet');
const cors = require('cors');
const env = require('./config/env');
const { notFound, errorHandler } = require('./middlewares/error.middleware');

const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const complaintRoutes = require('./routes/complaint.routes');
const geoRoutes = require('./routes/geo.routes');
const departmentRoutes = require('./routes/department.routes');
const attachmentRoutes = require('./routes/attachment.routes');
const aiRoutes = require('./routes/ai.routes');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

app.use(helmet());
app.use(cors());

app.get('/', (req, res) => {
  res.json({ message: 'Welcome to GovConnect API' });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/geo', geoRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/attachments', attachmentRoutes);
app.use('/api/ai', aiRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
