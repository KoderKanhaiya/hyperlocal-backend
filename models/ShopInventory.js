const mongoose = require('mongoose');

const shopInventorySchema = new mongoose.Schema({
  shop: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Shop', 
    required: true 
  },
  product: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'GlobalProduct', 
    required: true 
  },
  price: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['IN_STOCK', 'OUT_OF_STOCK'], 
    default: 'IN_STOCK' 
  },
  stockQuantity: { type: Number, default: 0 }
}, { timestamps: true });

// Ensure this exact export line is at the bottom
module.exports = mongoose.model('ShopInventory', shopInventorySchema);