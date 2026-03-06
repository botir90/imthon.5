const { verifyAccessToken } = require('../utils/token');
const User = require('../models/User');
const logger = require('../utils/logger');

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Token topilmadi, kirish taqiqlangan' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyAccessToken(token);

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Foydalanuvchi topilmadi' });
    }

    if (!user.isVerified) {
      return res.status(401).json({ success: false, message: 'Email tasdiqlanmagan' });
    }

    req.user = user;
    next();
  } catch (error) {
    logger.warn(`Unauthorized access attempt: ${error.message}`);
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token muddati tugagan' });
    }
    return res.status(401).json({ success: false, message: 'Token noto\'g\'ri' });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  logger.warn(`Non-admin access attempt by user: ${req.user?._id}`);
  return res.status(403).json({ success: false, message: 'Faqat admin uchun' });
};

module.exports = { protect, adminOnly };