const validateRegister = (req) => {
  const errors = [];
  const { name, fullName, email, password, mobileNumber, phone, otp } = req.body;

  const resolvedName = String(name || fullName || '').trim();
  if (!resolvedName || resolvedName.length < 2) {
    errors.push('Name is required');
  }

  if (!email || !/^\S+@\S+\.\S+$/.test(String(email))) {
    errors.push('Valid email is required');
  }

  if (!password || String(password).length < 6) {
    errors.push('Password must be at least 6 characters');
  }

  const resolvedMobile = String(mobileNumber || phone || '').replace(/\D/g, '');
  if (!resolvedMobile) {
    errors.push('mobileNumber is required');
  }

  if (!otp || String(otp).trim().length !== 6) {
    errors.push('Valid 6-digit OTP is required');
  }

  return errors;
};

const validateLogin = (req) => {
  const errors = [];
  const identifier = req.body.identifier || req.body.email || req.body.mobileNumber;
  const { password } = req.body;

  if (!identifier) {
    errors.push('identifier is required');
  }

  if (!password) {
    errors.push('Password is required');
  }

  return errors;
};

const validateSendOtp = (req) => {
  const errors = [];
  const { email, mobileNumber } = req.body;

  const hasEmail = email && /^\S+@\S+\.\S+$/.test(String(email).trim());
  const hasMobile = mobileNumber && String(mobileNumber).replace(/\D/g, '').length >= 10;

  if (!hasEmail && !hasMobile) {
    errors.push('Valid email or mobileNumber is required');
  }

  return errors;
};

const validateResetPassword = (req) => {
  const errors = [];
  const { email, mobileNumber, otp, newPassword } = req.body;

  const hasEmail = email && /^\S+@\S+\.\S+$/.test(String(email).trim());
  const hasMobile = mobileNumber && String(mobileNumber).replace(/\D/g, '').length >= 10;

  if (!hasEmail && !hasMobile) {
    errors.push('Valid email or mobileNumber is required');
  }

  if (!otp || String(otp).trim().length !== 6) {
    errors.push('Valid 6-digit OTP is required');
  }

  if (!newPassword || String(newPassword).length < 6) {
    errors.push('Password must be at least 6 characters');
  }

  return errors;
};

module.exports = {
  validateRegister,
  validateLogin,
  validateSendOtp,
  validateResetPassword,
};
