const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const Shop = require('./models/Shop');

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

// Connect to MongoDB Atlas
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected successfully!'))
  .catch((err) => console.error('MongoDB Connection Error:', err.message));

// Root Health Check Endpoint (Prevents 'Cannot GET /' on cloud deploy)
app.get('/', (req, res) => {
  res.status(200).json({ success: true, message: 'Hyperlocal API is live and operational!' });
});

// 1. Basic Nearby Shops Endpoint
app.get('/api/shops/nearby', async (req, res) => {
  try {
    const { lng, lat, radius = 10 } = req.query;
    if (!lng || !lat) {
      return res.status(400).json({ success: false, message: 'Missing lng or lat query parameters' });
    }

    const shops = await Shop.aggregate([
      {
        $geoNear: {
          near: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
          distanceField: 'distanceMeters',
          maxDistance: parseFloat(radius) * 1000,
          spherical: true
        }
      }
    ]);

    res.status(200).json({ success: true, count: shops.length, data: shops });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 2. Hyperlocal Product Search Endpoint (Joins Shop + Inventory + GlobalProduct)
app.get('/api/products/search-nearby', async (req, res) => {
  try {
    const { name, lng, lat, radius = 10 } = req.query;

    if (!name || !lng || !lat) {
      return res.status(400).json({ success: false, message: 'Missing required parameters: name, lng, lat' });
    }

    const results = await Shop.aggregate([
      {
        $geoNear: {
          near: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
          distanceField: 'distanceMeters',
          maxDistance: parseFloat(radius) * 1000,
          spherical: true
        }
      },
      {
        $lookup: {
          from: 'shopinventories',
          localField: '_id',
          foreignField: 'shop',
          as: 'inventory'
        }
      },
      { $unwind: '$inventory' },
      {
        $lookup: {
          from: 'globalproducts',
          localField: 'inventory.product',
          foreignField: '_id',
          as: 'productDetails'
        }
      },
      { $unwind: '$productDetails' },
      {
        $match: {
          'productDetails.name': { $regex: name, $options: 'i' },
          'inventory.status': 'IN_STOCK'
        }
      },
      {
        $project: {
          shopName: '$name',
          shopAddress: '$address',
          distanceMeters: 1,
          productName: '$productDetails.name',
          price: '$inventory.price',
          stockQuantity: '$inventory.stockQuantity',
          status: '$inventory.status'
        }
      }
    ]);

    res.status(200).json({ success: true, count: results.length, data: results });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Database Service active on port ${PORT}`));