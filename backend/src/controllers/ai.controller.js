const aiService = require('../services/ai.service');
const { successResponse } = require('../utils/response');

const categorizeComplaint = async (req, res, next) => {
  try {
    const { description } = req.body;
    const result = await aiService.categorizeComplaint(description);
    return successResponse(res, result, 'AI category generated');
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  categorizeComplaint,
};
