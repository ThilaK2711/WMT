const User = require('../models/User');
const { verifyToken } = require('../utils/generateToken');

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      const error = new Error('Not authorized, token missing');
      error.statusCode = 401;
      throw error;
    }

    const decoded = verifyToken(token);
    const user = await User.findById(decoded.userId).select('-password');

    if (!user) {
      const error = new Error('Not authorized, user not found');
      error.statusCode = 401;
      throw error;
    }

    req.user = user;
    return next();
  } catch (error) {
    if (!error.statusCode) {
      error.statusCode = 401;
    }
    return next(error);
  }
};

module.exports = {
  protect,
};
