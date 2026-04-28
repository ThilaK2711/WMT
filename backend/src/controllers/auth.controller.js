const authService = require('../services/auth.service');
const { successResponse } = require('../utils/response');

const normalizeAuthError = (error) => {
  const message = String(error.message || 'Request failed');
  const normalized = error;

  if (!normalized.statusCode) {
    if (message.toLowerCase().includes('already')) {
      normalized.statusCode = 409;
    } else if (message.toLowerCase().includes('invalid') || message.toLowerCase().includes('not found')) {
      normalized.statusCode = 401;
    } else if (message.toLowerCase().includes('required')) {
      normalized.statusCode = 400;
    } else {
      normalized.statusCode = 400;
    }
  }

  return normalized;
};

const register = async (req, res, next) => {
  try {
    const result = await authService.register(req.body);
    return successResponse(res, result, 'Registration successful', 201);
  } catch (error) {
    return next(normalizeAuthError(error));
  }
};

const login = async (req, res, next) => {
  try {
    const identifier = req.body.identifier || req.body.email || req.body.mobileNumber;
    const { password } = req.body;
    const result = await authService.login(identifier, password);
    return successResponse(res, result, 'Login successful');
  } catch (error) {
    return next(normalizeAuthError(error));
  }
};

const requestOtp = async (req, res, next) => {
  try {
    const result = await authService.requestOtp(req.body || {});
    return successResponse(res, result, 'OTP sent');
  } catch (error) {
    return next(normalizeAuthError(error));
  }
};

const verifyOtp = async (req, res, next) => {
  try {
    const { email, mobileNumber, code } = req.body || {};
    const result = await authService.verifyOtp({ email, mobileNumber, code, consume: true });
    return successResponse(res, result, 'OTP verified');
  } catch (error) {
    return next(normalizeAuthError(error));
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const result = await authService.resetPassword(req.body);
    return successResponse(res, result, 'Password reset successful');
  } catch (error) {
    return next(normalizeAuthError(error));
  }
};

const me = async (req, res, next) => {
  try {
    const profile = await authService.getMe(req.user._id);
    return successResponse(res, profile, 'Profile fetched');
  } catch (error) {
    return next(normalizeAuthError(error));
  }
};

const check = async (req, res, next) => {
  try {
    const { field, value } = req.query || {};
    const result = await authService.checkAvailability(field, value);
    return successResponse(res, result, 'Availability checked');
  } catch (error) {
    return next(normalizeAuthError(error));
  }
};

const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body || {};
    const result = await authService.refreshAccessToken(refreshToken);
    return successResponse(res, result, 'Token refreshed');
  } catch (error) {
    return next(normalizeAuthError(error));
  }
};

const logout = async (req, res, next) => {
  try {
    const result = await authService.logout();
    return successResponse(res, result, 'Logout successful');
  } catch (error) {
    return next(normalizeAuthError(error));
  }
};

module.exports = {
  register,
  login,
  requestOtp,
  verifyOtp,
  resetPassword,
  me,
  check,
  refresh,
  logout,
};
