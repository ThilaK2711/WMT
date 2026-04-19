const departmentService = require('../services/department.service');
const { successResponse } = require('../utils/response');

const getDepartments = async (req, res, next) => {
  try {
    const departments = await departmentService.getDepartments();
    return successResponse(res, { departments }, 'Departments fetched');
  } catch (error) {
    return next(error);
  }
};

const getStatutoryBoards = async (req, res, next) => {
  try {
    const boards = await departmentService.getStatutoryBoards(req.query.departmentId);
    return successResponse(res, { boards }, 'Statutory boards fetched');
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getDepartments,
  getStatutoryBoards,
};
