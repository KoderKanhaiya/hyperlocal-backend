const mongoose = require('mongoose');

const shopSchema = new mongoose.Schema({
  name: { type: String, required: true },
  address: { type: String, required: true },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true }
  },
  isVerified: { type: Boolean, default: false }
}, { timestamps: true });

shopSchema.index({ location: '2dsphere' });

// Ensure this exact line is at the bottom of the file
module.exports = mongoose.model('Shop', shopSchema);