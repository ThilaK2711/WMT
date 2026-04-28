const User = require('../models/User');
const Otp = require('../models/Otp');
const { hashPassword, comparePassword } = require('../utils/hashPassword');
const { generateToken, verifyToken } = require('../utils/generateToken');
const { sendOtpEmail } = require('./email.service');

const normalizeMobile = (value = '') => String(value).replace(/\D/g, '');

const createAuthResponse = ({ userId, role }) => {
  const accessToken = generateToken({ userId, role });
  const refreshToken = generateToken({ type: 'refresh', userId, role });

  return {
    accessToken,
    expiresInSeconds: 24 * 60 * 60,
    refreshToken,
    refreshExpiresInSeconds: 7 * 24 * 60 * 60,
  };
};

const register = async (payload) => {
  const {
    name,
    fullName,
    username,
    email,
    password,
    phone,
    mobileNumber,
    nic = '',
    otp,
  } = payload;

  const resolvedName = String(name || fullName || '').trim();
  const resolvedMobile = normalizeMobile(mobileNumber || phone || '');

  if (!resolvedName) {
    throw new Error('Name is required');
  }

  if (!email) {
    throw new Error('Email is required');
  }

  if (!password || String(password).length < 6) {
    throw new Error('Password must be at least 6 characters');
  }

  if (!resolvedMobile) {
    throw new Error('mobileNumber is required');
  }

  if (!otp) {
    throw new Error('OTP is required');
  }

  await verifyOtp({ mobileNumber: resolvedMobile, code: otp, consume: true });

  const normalizedEmail = String(email).toLowerCase();
  const normalizedUsername = username ? String(username).toLowerCase().trim() : '';

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new Error('Email already registered');
  }

  if (normalizedUsername) {
    const existingUsername = await User.findOne({ username: normalizedUsername });
    if (existingUsername) {
      throw new Error('Username already registered');
    }
  }

  const existingPhone = await User.findOne({ phone: resolvedMobile });
  if (existingPhone) {
    throw new Error('Mobile number already registered');
  }

  const user = await User.create({
    name: resolvedName,
    email: normalizedEmail,
    username: normalizedUsername || undefined,
    phone: resolvedMobile,
    nic,
    password: hashPassword(password),
  });

  return {
    ...createAuthResponse({ userId: user._id.toString(), role: user.role }),
    user,
  };
};

const login = async (identifier, password) => {
  const normalizedIdentifier = String(identifier || '').trim().toLowerCase();
  const user = await User.findOne({
    $or: [{ email: normalizedIdentifier }, { phone: normalizeMobile(identifier) }],
  }).select('+password');

  if (!user) {
    throw new Error('Invalid email or password');
  }

  const isValid = comparePassword(password, user.password);
  if (!isValid) {
    throw new Error('Invalid email or password');
  }

  const userData = user.toObject();
  delete userData.password;

  return {
    ...createAuthResponse({ userId: user._id.toString(), role: user.role }),
    user: userData,
  };
};

const requestOtp = async (payload) => {
  const email = payload && payload.email ? String(payload.email).toLowerCase().trim() : '';
  const mobileNumber = payload && payload.mobileNumber ? normalizeMobile(payload.mobileNumber) : '';

  if (!email && !mobileNumber) {
    throw new Error('email or mobileNumber is required');
  }

  // Check if email is valid format
  if (email && !/^\S+@\S+\.\S+$/.test(email)) {
    const error = new Error('Valid email is required');
    error.statusCode = 400;
    throw error;
  }

  // Check if mobile is valid format
  if (mobileNumber && mobileNumber.length < 10) {
    const error = new Error('Valid mobileNumber is required');
    error.statusCode = 400;
    throw error;
  }

  const code = String(Math.floor(100000 + Math.random() * 900000));
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  if (mobileNumber) {
    await Otp.updateMany({ mobileNumber, isUsed: false }, { $set: { isUsed: true } });
  }
  if (email) {
    await Otp.updateMany({ email, isUsed: false }, { $set: { isUsed: true } });
  }

  const otpRecord = await Otp.create({
    email: email || undefined,
    mobileNumber: mobileNumber || undefined,
    code,
    expiresAt,
  });

  // Send OTP via email if email is provided
  if (email) {
    try {
      // Get user name if available
      const user = await User.findOne({ email }).select('name fullName');
      const userName = user?.name || user?.fullName || 'User';
      
      await sendOtpEmail(email, userName, code);
    } catch (emailError) {
      console.warn(`Warning: Failed to send OTP email to ${email}:`, emailError.message);
      // Don't throw error - OTP was created successfully, just email failed
      // User can still use the app but won't receive email
    }
  }

  return {
    email: email || undefined,
    mobileNumber: mobileNumber || undefined,
    message: email 
      ? `OTP sent successfully to ${email}. Check your email for the verification code.`
      : `OTP created successfully. (${code})`,
  };
};

const verifyOtp = async ({ email, mobileNumber, code, consume = true }) => {
  const normalizedEmail = email ? String(email).toLowerCase().trim() : '';
  const normalizedMobile = mobileNumber ? normalizeMobile(mobileNumber) : '';
  const normalizedCode = String(code || '').trim();

  if (!normalizedCode) {
    const error = new Error('OTP is required');
    error.statusCode = 400;
    throw error;
  }
  if (!normalizedEmail && !normalizedMobile) {
    const error = new Error('email or mobileNumber is required');
    error.statusCode = 400;
    throw error;
  }

  const query = { code: normalizedCode, isUsed: false };
  if (normalizedMobile) {
    query.mobileNumber = normalizedMobile;
  } else {
    query.email = normalizedEmail;
  }

  const otp = await Otp.findOne(query).sort({ createdAt: -1 });

  if (!otp) {
    const error = new Error('Invalid OTP');
    error.statusCode = 401;
    throw error;
  }

  if (otp.expiresAt.getTime() < Date.now()) {
    const error = new Error('OTP expired');
    error.statusCode = 401;
    throw error;
  }

  if (consume) {
    otp.isUsed = true;
    await otp.save();
  }

  return {
    verified: true,
  };
};

const resetPassword = async (payload) => {
  const { email, mobileNumber, otp, newPassword } = payload;
  
  const normalizedEmail = email ? String(email).toLowerCase().trim() : '';
  const normalizedMobile = mobileNumber ? normalizeMobile(mobileNumber) : '';

  if (!normalizedEmail && !normalizedMobile) {
    throw new Error('email or mobileNumber is required');
  }

  // Validate email format
  if (normalizedEmail && !/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
    const error = new Error('Valid email is required');
    error.statusCode = 400;
    throw error;
  }

  // Validate mobile format
  if (normalizedMobile && normalizedMobile.length < 10) {
    const error = new Error('Valid mobileNumber is required');
    error.statusCode = 400;
    throw error;
  }

  if (!otp) {
    throw new Error('OTP is required');
  }

  if (!newPassword || String(newPassword).length < 6) {
    throw new Error('Password must be at least 6 characters');
  }

  // Verify OTP first
  await verifyOtp({ email: normalizedEmail, mobileNumber: normalizedMobile, code: otp, consume: true });

  // Find user by email or phone
  const user = await User.findOne({
    $or: [
      normalizedEmail ? { email: normalizedEmail } : null,
      normalizedMobile ? { phone: normalizedMobile } : null,
    ].filter(Boolean),
  });

  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  // Update password
  user.password = hashPassword(newPassword);
  await user.save();

  return {
    success: true,
    message: 'Password reset successful',
  };
};

const getMe = async (userId) => {
  const user = await User.findById(userId).select('-password');
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  return {
    sub: user._id.toString(),
    username: user.username || user.email,
    email: user.email,
    userType: user.role || 'citizen',
    fullName: user.name || '',
    residenceDistrictName: '',
  };
};

const checkAvailability = async (field, value) => {
  const rawValue = String(value || '').trim();
  if (!rawValue) {
    throw new Error('value is required');
  }

  let exists = false;
  if (field === 'email') {
    exists = Boolean(await User.exists({ email: rawValue.toLowerCase() }));
  } else if (field === 'mobile') {
    exists = Boolean(await User.exists({ phone: normalizeMobile(rawValue) }));
  } else if (field === 'username') {
    exists = Boolean(await User.exists({ username: rawValue.toLowerCase() }));
  } else {
    throw new Error('Unsupported field');
  }

  return { available: !exists };
};

const refreshAccessToken = async (refreshToken) => {
  if (!refreshToken) {
    const error = new Error('refreshToken is required');
    error.statusCode = 400;
    throw error;
  }

  const decoded = verifyToken(refreshToken);
  if (decoded.type !== 'refresh' || !decoded.userId) {
    const error = new Error('Invalid refresh token');
    error.statusCode = 401;
    throw error;
  }

  const user = await User.findById(decoded.userId).select('role');
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  return createAuthResponse({ userId: user._id.toString(), role: user.role });
};

const logout = async () => ({ success: true });

module.exports = {
  register,
  login,
  requestOtp,
  verifyOtp,
  resetPassword,
  getMe,
  checkAvailability,
  refreshAccessToken,
  logout,
};
