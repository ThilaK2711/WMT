const User = require('../models/User');

const getUsers = async () => {
  return User.find().select('-password');
};

const getUserById = async (id) => {
  return User.findById(id).select('-password');
};

const updateUserById = async (id, payload) => {
  const allowed = ['name', 'phone', 'nic'];
  const updatePayload = {};

  allowed.forEach((key) => {
    if (payload[key] !== undefined) {
      updatePayload[key] = payload[key];
    }
  });

  return User.findByIdAndUpdate(id, updatePayload, {
    new: true,
    runValidators: true,
  }).select('-password');
};

module.exports = {
  getUsers,
  getUserById,
  updateUserById,
};
