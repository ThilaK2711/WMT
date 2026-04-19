const validateUserUpdate = (req) => {
  const errors = [];

  if (req.body.name !== undefined && String(req.body.name).trim().length < 2) {
    errors.push('Name must be at least 2 characters');
  }

  if (req.body.phone !== undefined && String(req.body.phone).trim().length < 7) {
    errors.push('Phone number is too short');
  }

  return errors;
};

module.exports = {
  validateUserUpdate,
};
