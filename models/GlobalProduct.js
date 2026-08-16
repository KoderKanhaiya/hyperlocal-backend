const mongoose = require('mongoose');

const globalProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  brand: { type: String }
}, { timestamps: true });

// Ensure this exact export line is at the bottom
module.exports = mongoose.model('GlobalProduct', globalProductSchema);