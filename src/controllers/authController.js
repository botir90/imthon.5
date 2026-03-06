const crypto = require('crypto');
const User = require('../models/User');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/token');
const { sendVerifyEmail, sendForgotPasswordEmail } = require('../utils/email');
const logger = require('../utils/logger');

const register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email yoki username band' });
    }

    const verifyToken = crypto.randomBytes(32).toString('hex');
    const verifyTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const user = await User.create({
      username, email, password,
      verifyToken, verifyTokenExpires
    });

    await sendVerifyEmail(email, verifyToken);

    logger.info(`New user registered: ${email}`);
    res.status(201).json({
      success: true,
      message: 'Ro\'yxatdan o\'tdingiz! Email tasdiqlash xabari yuborildi.'
    });
  } catch (error) {
    next(error);
  }
};

const verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.params;

    const user = await User.findOne({
      verifyToken: token,
      verifyTokenExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Token noto\'g\'ri yoki muddati tugagan' });
    }

    user.isVerified = true;
    user.verifyToken = undefined;
    user.verifyTokenExpires = undefined;
    await user.save();

    logger.info(`Email verified: ${user.email}`);
    res.json({ success: true, message: 'Email tasdiqlandi!' });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password +refreshToken');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Email yoki parol noto\'g\'ri' });
    }

    if (!user.isVerified) {
      return res.status(401).json({ success: false, message: 'Avval emailingizni tasdiqlang' });
    }

    const accessToken = generateAccessToken({ id: user._id, role: user.role });
    const refreshToken = generateRefreshToken({ id: user._id });

    user.refreshToken = refreshToken;
    await user.save();

    logger.info(`User logged in: ${user.email}`);
    res.json({
      success: true,
      message: 'Tizimga kirdingiz',
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    next(error);
  }
};

const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken: token } = req.body;
    if (!token) {
      return res.status(401).json({ success: false, message: 'Refresh token topilmadi' });
    }

    const decoded = verifyRefreshToken(token);
    const user = await User.findById(decoded.id).select('+refreshToken');

    if (!user || user.refreshToken !== token) {
      return res.status(401).json({ success: false, message: 'Refresh token noto\'g\'ri' });
    }

    const accessToken = generateAccessToken({ id: user._id, role: user.role });
    const newRefreshToken = generateRefreshToken({ id: user._id });

    user.refreshToken = newRefreshToken;
    await user.save();

    res.json({ success: true, accessToken, refreshToken: newRefreshToken });
  } catch (error) {
    next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('+refreshToken');
    user.refreshToken = undefined;
    await user.save();

    logger.info(`User logged out: ${user.email}`);
    res.json({ success: true, message: 'Tizimdan chiqdingiz' });
  } catch (error) {
    next(error);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'Bu email bilan foydalanuvchi topilmadi' });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.forgotPasswordToken = resetToken;
    user.forgotPasswordExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    await sendForgotPasswordEmail(email, resetToken);

    logger.info(`Forgot password request: ${email}`);
    res.json({ success: true, message: 'Parol tiklash havolasi emailga yuborildi' });
  } catch (error) {
    next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    const user = await User.findOne({
      forgotPasswordToken: token,
      forgotPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Token noto\'g\'ri yoki muddati tugagan' });
    }

    user.password = password;
    user.forgotPasswordToken = undefined;
    user.forgotPasswordExpires = undefined;
    await user.save();

    logger.info(`Password reset: ${user.email}`);
    res.json({ success: true, message: 'Parol muvaffaqiyatli yangilandi' });
  } catch (error) {
    next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.comparePassword(oldPassword))) {
      return res.status(400).json({ success: false, message: 'Eski parol noto\'g\'ri' });
    }

    user.password = newPassword;
    await user.save();

    logger.info(`Password changed: ${user.email}`);
    res.json({ success: true, message: 'Parol muvaffaqiyatli o\'zgartirildi' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register, verifyEmail, login, refreshToken,
  logout, forgotPassword, resetPassword, changePassword
};