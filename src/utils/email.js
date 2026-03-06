const nodemailer = require('nodemailer');
const logger = require('./logger');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendVerifyEmail = async (email, token) => {
  const verifyUrl = `${process.env.BASE_URL || 'http://localhost:3000'}/api/auth/verify/${token}`;
  try {
    await transporter.sendMail({
      from: `"AutoBozor" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Email tasdiqlash',
      html: `
        <h2>Email tasdiqlash</h2>
        <p>Ro'yxatdan o'tganingiz uchun rahmat!</p>
        <a href="${verifyUrl}" style="background:#1a73e8;color:#fff;padding:12px 24px;text-decoration:none;border-radius:6px;">
          Emailni tasdiqlash
        </a>
        <p>Havola 24 soat davomida amal qiladi.</p>
      `
    });
    logger.info(`Verify email sent to ${email}`);
  } catch (error) {
    logger.error(`Email send error: ${error.message}`);
    throw new Error('Email yuborishda xatolik');
  }
};

const sendForgotPasswordEmail = async (email, token) => {
  const resetUrl = `${process.env.BASE_URL || 'http://localhost:3000'}/api/auth/reset-password/${token}`;
  try {
    await transporter.sendMail({
      from: `"AutoBozor" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Parolni tiklash',
      html: `
        <h2>Parolni tiklash</h2>
        <p>Parolni tiklash uchun quyidagi havolani bosing:</p>
        <a href="${resetUrl}" style="background:#e53935;color:#fff;padding:12px 24px;text-decoration:none;border-radius:6px;">
          Parolni tiklash
        </a>
        <p>Havola 1 soat davomida amal qiladi.</p>
      `
    });
    logger.info(`Forgot password email sent to ${email}`);
  } catch (error) {
    logger.error(`Email send error: ${error.message}`);
    throw new Error('Email yuborishda xatolik');
  }
};

module.exports = { sendVerifyEmail, sendForgotPasswordEmail };