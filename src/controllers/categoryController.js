const Category = require('../models/Category');
const Car = require('../models/Car');
const logger = require('../utils/logger');

const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().populate('createdBy', 'username email');
    res.json({ success: true, count: categories.length, data: categories });
  } catch (error) {
    next(error);
  }
};

const getCategoryById = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id).populate('createdBy', 'username email');
    if (!category) {
      return res.status(404).json({ success: false, message: 'Kategoriya topilmadi' });
    }
    res.json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const { name, image } = req.body;

    const category = await Category.create({
      name: name.toUpperCase(),
      image: image || null,
      createdBy: req.user._id
    });

    logger.info(`Category created: ${name} by admin ${req.user.email}`);
    res.status(201).json({ success: true, message: 'Kategoriya qo\'shildi', data: category });
  } catch (error) {
    next(error);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const { name, image } = req.body;

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { name: name?.toUpperCase(), image },
      { new: true, runValidators: true }
    );

    if (!category) {
      return res.status(404).json({ success: false, message: 'Kategoriya topilmadi' });
    }

    logger.info(`Category updated: ${req.params.id} by admin ${req.user.email}`);
    res.json({ success: true, message: 'Kategoriya yangilandi', data: category });
  } catch (error) {
    next(error);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Kategoriya topilmadi' });
    }

    await Car.deleteMany({ category: req.params.id });
    await category.deleteOne();

    logger.info(`Category deleted: ${req.params.id} by admin ${req.user.email}`);
    res.json({ success: true, message: 'Kategoriya va unga tegishli mashinalar o\'chirildi' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCategories, getCategoryById, createCategory, updateCategory, deleteCategory };