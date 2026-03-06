const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username majburiy'],
      unique: true,
      trim: true,
      minlength: [3, 'Username kamida 3 ta belgi bo\'lishi kerak']
    },
    email: {
      type: String,
      required: [true, 'Email majburiy'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Email noto\'g\'ri formatda']
    },
    password: {
      type: String,
      required: [true, 'Parol majburiy'],
      minlength: [6, 'Parol kamida 6 ta belgi bo\'lishi kerak'],
      select: false
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user'
    },
    isVerified: {
      type: Boolean,
      default: false
    },
    savedCars: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Car'
      }
    ],
    verifyToken: String,
    verifyTokenExpires: Date,
    forgotPasswordToken: String,
    forgotPasswordExpires: Date,
    refreshToken: {
      type: String,
      select: false
    }
  },
  { timestamps: true }
);

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return 
  this.password = await bcrypt.hash(this.password, 12);

});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);