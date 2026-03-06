const Car = require('../models/Car');
const Category = require('../models/Category');
const logger = require('../utils/logger');

const getCars = async (req, res, next) => {
  try {
    const cars = await Car.find()
      .populate('category', 'name image')
      .populate('createdBy', 'username email');
    res.json({ success: true, count: cars.length, data: cars });
  } catch (error) {
    next(error);
  }
};

const getCarById = async (req, res, next) => {
  try {
    const car = await Car.findById(req.params.id)
      .populate('category', 'name image')
      .populate('createdBy', 'username email');
    if (!car) {
      return res.status(404).json({ success: false, message: 'Mashina topilmadi' });
    }
    res.json({ success: true, data: car });
  } catch (error) {
    next(error);
  }
};

const getCarsByCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.categoryId);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Kategoriya topilmadi' });
    }

    const cars = await Car.find({ category: req.params.categoryId })
      .populate('category', 'name image')
      .populate('createdBy', 'username email');

    res.json({ success: true, category: category.name, count: cars.length, data: cars });
  } catch (error) {
    next(error);
  }
};

const createCar = async (req, res, next) => {
  try {
    const {
      category, name, price, tanirovkasi,
      motor, year, color, distance, gearbox,
      description, imageExterior, imageInterior,
      image360Exterior, image360Interior
    } = req.body;

    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return res.status(404).json({ success: false, message: 'Kategoriya topilmadi' });
    }

    const car = await Car.create({
      category, name, price, tanirovkasi,
      motor, year, color, distance, gearbox,
      description, imageExterior, imageInterior,
      image360Exterior, image360Interior,
      createdBy: req.user._id
    });

    logger.info(`Car created: ${name} by admin ${req.user.email}`);
    res.status(201).json({ success: true, message: 'Mashina qo\'shildi', data: car });
  } catch (error) {
    next(error);
  }
};

const updateCar = async (req, res, next) => {
  try {
    const car = await Car.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('category', 'name');

    if (!car) {
      return res.status(404).json({ success: false, message: 'Mashina topilmadi' });
    }

    logger.info(`Car updated: ${req.params.id} by admin ${req.user.email}`);
    res.json({ success: true, message: 'Mashina yangilandi', data: car });
  } catch (error) {
    next(error);
  }
};

const deleteCar = async (req, res, next) => {
  try {
    const car = await Car.findByIdAndDelete(req.params.id);
    if (!car) {
      return res.status(404).json({ success: false, message: 'Mashina topilmadi' });
    }

    logger.info(`Car deleted: ${req.params.id} by admin ${req.user.email}`);
    res.json({ success: true, message: 'Mashina o\'chirildi' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCars, getCarById, getCarsByCategory, createCar, updateCar, deleteCar };