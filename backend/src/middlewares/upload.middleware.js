const uploadSingle = (fieldName) => {
  return (req, res, next) => {
    req.uploadFieldName = fieldName;
    next();
  };
};

module.exports = {
  uploadSingle,
};
