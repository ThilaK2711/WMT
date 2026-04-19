const Department = require('../models/Department');
const StatutoryBoard = require('../models/StatutoryBoard');

const getDepartments = async () => Department.find({ isActive: true }).sort({ name: 1 });

const getStatutoryBoards = async (departmentId) => {
  const filters = { isActive: true };
  if (departmentId) {
    filters.departmentId = departmentId;
  }

  return StatutoryBoard.find(filters).sort({ name: 1 });
};

module.exports = {
  getDepartments,
  getStatutoryBoards,
};
