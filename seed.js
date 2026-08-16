const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Shop = require('./models/Shop');
const GlobalProduct = require('./models/GlobalProduct');
const ShopInventory = require('./models/ShopInventory');

dotenv.config();

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    // Clear existing collections
    await Shop.deleteMany({});
    await GlobalProduct.deleteMany({});
    await ShopInventory.deleteMany({});

    // 1. Create Shops
    const shops = await Shop.insertMany([
      {
        name: "Central Electronics Store",
        address: "Connaught Place, New Delhi",
        location: { type: "Point", coordinates: [77.2197, 28.6328] },
        isVerified: true
      },
      {
        name: "Metro Supermarket",
        address: "Karol Bagh, New Delhi",
        location: { type: "Point", coordinates: [77.1906, 28.6514] },
        isVerified: true
      }
    ]);

    // 2. Create Global Products
    const products = await GlobalProduct.insertMany([
      { name: "Wireless Headphones", category: "Electronics", brand: "AudioTech" },
      { name: "Organic Whole Milk 1L", category: "Groceries", brand: "FarmFresh" }
    ]);

    // 3. Link Products to Shop Inventories
    await ShopInventory.insertMany([
      {
        shop: shops[0]._id, // Central Electronics
        product: products[0]._id, // Headphones
        price: 2999,
        status: "IN_STOCK",
        stockQuantity: 15
      },
      {
        shop: shops[1]._id, // Metro Supermarket
        product: products[1]._id, // Milk
        price: 65,
        status: "IN_STOCK",
        stockQuantity: 50
      }
    ]);

    console.log("Database successfully seeded with Shops, Products, and Inventory!");
    process.exit();
  } catch (error) {
    console.error("Seeding error:", error.message);
    process.exit(1);
  }
};

seedDB();