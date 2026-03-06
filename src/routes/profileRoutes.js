const express = require('express');
const router = express.Router();
const { getProfile, saveCar, getSavedCars } = require('../controllers/profileController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getProfile);
router.get('/saved-cars', protect, getSavedCars);
router.post('/save-car/:carId', protect, saveCar);

module.exports = router;