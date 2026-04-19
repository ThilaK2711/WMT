const validateComplaintCreate = (req) => {
  const errors = [];
  const { title, description } = req.body;

  if (!title || String(title).trim().length < 3) {
    errors.push('Title must be at least 3 characters');
  }

  if (!description || String(description).trim().length < 10) {
    errors.push('Description must be at least 10 characters');
  }

  return errors;
};

module.exports = {
  validateComplaintCreate,
};
