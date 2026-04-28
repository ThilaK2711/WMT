const express = require('express');
const authController = require('../controllers/auth.controller');
const { validate } = require('../middlewares/validate.middleware');
const { protect } = require('../middlewares/auth.middleware');
const { validateRegister, validateLogin, validateSendOtp, validateResetPassword } = require('../validators/auth.validator');

const router = express.Router();

router.post('/register', validate(validateRegister), authController.register);
router.post('/login', validate(validateLogin), authController.login);
router.post('/otp/send', validate(validateSendOtp), authController.requestOtp);
router.post('/otp/request', validate(validateSendOtp), authController.requestOtp);
router.post('/otp/verify', authController.verifyOtp);
router.post('/reset-password', validate(validateResetPassword), authController.resetPassword);
router.get('/me', protect, authController.me);
router.get('/check', authController.check);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);

module.exports = router;
