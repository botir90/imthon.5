const express = require('express');
const router = express.Router({ mergeParams: true });
const {
  getCars, getCarById, getCarsByCategory, createCar, updateCar, deleteCar
} = require('../controllers/carController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', getCars);
router.get('/:id', getCarById);
router.post('/', protect, adminOnly, createCar);
router.put('/:id', protect, adminOnly, updateCar);
router.delete('/:id', protect, adminOnly, deleteCar);

module.exports = router;