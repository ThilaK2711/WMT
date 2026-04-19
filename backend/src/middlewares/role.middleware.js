const allowRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      const error = new Error('User context missing');
      error.statusCode = 401;
      return next(error);
    }

    if (!roles.includes(req.user.role)) {
      const error = new Error('Access denied for this role');
      error.statusCode = 403;
      return next(error);
    }

    return next();
  };
};

module.exports = {
  allowRoles,
};
