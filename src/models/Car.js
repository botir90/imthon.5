const mongoose = require('mongoose');

const carSchema = new mongoose.Schema(
  {
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Kategoriya majburiy']
    },
    name: {
      type: String,
      required: [true, 'Mashina nomi majburiy'],
      trim: true
    },
    price: {
      type: Number,
      required: [true, 'Narx majburiy'],
      min: [0, 'Narx manfiy bo\'lishi mumkin emas']
    },
    tanirovkasi: {
      type: String,
      default: 'Yo\'q'
    },
    motor: {
      type: String,
      required: [true, 'Motor hajmi majburiy']
    },
    year: {
      type: Number,
      required: [true, 'Yil majburiy']
    },
    color: {
      type: String,
      required: [true, 'Rang majburiy']
    },
    distance: {
      type: String,
      required: [true, 'Masofa majburiy']
    },
    gearbox: {
      type: String,
      required: [true, 'Karobka turi majburiy']
    },
    description: {
      type: String,
      default: ''
    },
    imageExterior: {
      type: String,
      default: null
    },
    imageInterior: {
      type: String,
      default: null
    },
    image360Exterior: {
      type: String,
      default: null
    },
    image360Interior: {
      type: String,
      default: null
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Car', carSchema);