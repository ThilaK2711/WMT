const userService = require('../services/user.service');
const authService = require('../services/auth.service');
const { successResponse } = require('../utils/response');

const getUsers = async (req, res, next) => {
  try {
    const users = await userService.getUsers();
    return successResponse(res, { count: users.length, users }, 'Users fetched');
  } catch (error) {
    return next(error);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.params.id);
    return successResponse(res, { user }, 'User fetched');
  } catch (error) {
    return next(error);
  }
};

const registerUser = async (req, res, next) => {
  try {
    const result = await authService.register(req.body);
    return successResponse(res, result, 'User registered', 201);
  } catch (error) {
    return next(error);
  }
};

const getMyProfile = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.user._id);
    return successResponse(res, { user }, 'Profile fetched');
  } catch (error) {
    return next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const user = await userService.updateUserById(req.user._id, req.body);
    return successResponse(res, { user }, 'Profile updated');
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getUsers,
  getUserById,
  registerUser,
  getMyProfile,
  updateProfile,
};
