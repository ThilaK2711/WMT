const express = require('express');
const userController = require('../controllers/user.controller');
const { protect } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { validateRegister } = require('../validators/auth.validator');
const { validateUserUpdate } = require('../validators/user.validator');

const router = express.Router();

router.route('/')
  .get(userController.getUsers)
  .post(validate(validateRegister), userController.registerUser);

router.get('/me', protect, userController.getMyProfile);
router.patch('/me', protect, validate(validateUserUpdate), userController.updateProfile);
router.get('/:id', protect, userController.getUserById);

module.exports = router;
