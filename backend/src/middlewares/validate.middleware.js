const { errorResponse } = require('../utils/response');

const validate = (validator) => {
  return (req, res, next) => {
    const errors = validator(req);
    if (errors.length > 0) {
      return errorResponse(res, 'Validation failed', 422, errors);
    }

    return next();
  };
};

module.exports = {
  validate,
};
