const User = require('../models/User');
const Car = require('../models/Car');
const Category = require('../models/Category');
const logger = require('../utils/logger');

const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    let extra = {};

    if (user.role === 'admin') {
      const categories = await Category.find({ createdBy: user._id });
      const cars = await Car.find({ createdBy: user._id }).populate('category', 'name');
      extra = {
        addedCategories: categories,
        addedCars: cars,
        totalCategories: categories.length,
        totalCars: cars.length
      };
    } else {
      const savedCars = await Car.find({ _id: { $in: user.savedCars || [] } })
        .populate('category', 'name');
      extra = {
        savedCars,
        totalSaved: savedCars.length
      };
    }

    res.json({
      success: true,
      data: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        createdAt: user.createdAt,
        ...extra
      }
    });
  } catch (error) {
    next(error);
  }
};

const saveCar = async (req, res, next) => {
  try {
    const { carId } = req.params;

    const car = await Car.findById(carId);
    if (!car) {
      return res.status(404).json({ success: false, message: 'Mashina topilmadi' });
    }

    const user = await User.findById(req.user._id);
    const savedCars = user.savedCars || [];

    const alreadySaved = savedCars.some(id => id.toString() === carId);
    if (alreadySaved) {
      user.savedCars = savedCars.filter(id => id.toString() !== carId);
      await user.save();
      return res.json({ success: true, saved: false, message: 'Mashinalar ro\'yxatidan olib tashlandi' });
    } else {
      user.savedCars = [...savedCars, carId];
      await user.save();
      return res.json({ success: true, saved: true, message: 'Mashina saqlandi' });
    }
  } catch (error) {
    next(error);
  }
};

const getSavedCars = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const savedCars = await Car.find({ _id: { $in: user.savedCars || [] } })
      .populate('category', 'name image');

    res.json({ success: true, count: savedCars.length, data: savedCars });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, saveCar, getSavedCars };