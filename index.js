require('dotenv').config();
const express = require('express');
const connectDB = require('./src/config/db');
const logger = require('./src/utils/logger');
const { errorHandler, notFound } = require('./src/middleware/errorHandler');

const authRoutes = require('./src/routes/authRoutes');
const categoryRoutes = require('./src/routes/categoryRoutes');
const carRoutes = require('./src/routes/carRoutes');
const profileRoutes = require('./src/routes/profileRoutes');

const app = express();

connectDB();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  logger.info(`${req.method} ${req.originalUrl} - IP: ${req.ip}`);
  next();
});

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/cars', carRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/categories/:categoryId/cars', carRoutes);

app.get('/', (req, res) => {
  res.json({ success: true, message: 'AutoBozor API ishlayapti 🚗' });
});

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  logger.info(`Server ${PORT}-portda ishga tushdi`);
});