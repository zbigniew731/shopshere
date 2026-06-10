import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import User from '../models/userModel.js';
import Product from '../models/productModel.js';
import Order from '../models/orderModel.js';
import products from './products.js';

dotenv.config();

await connectDB();

const importData = async () => {
  try {
    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();

    // 1. Create users
    const sampleUsers = [
      {
        name: 'Admin User',
        email: 'admin@shopsphere.com',
        password: 'password123',
        role: 'admin',
      },
      {
        name: 'Jane Doe',
        email: 'jane@shopsphere.com',
        password: 'password123',
        role: 'user',
      },
    ];

    const createdUsers = await User.insertMany(sampleUsers);
    console.log('Users Seeded!');

    // 2. Insert products (we don't strictly need to assign user to product, but we can store products directly)
    await Product.insertMany(products);
    console.log('Products Seeded!');

    console.log('Data Imported Successfully!');
    process.exit();
  } catch (error) {
    console.error(`Error with data import: ${error.message}`);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();

    console.log('Data Destroyed Successfully!');
    process.exit();
  } catch (error) {
    console.error(`Error with data destruction: ${error.message}`);
    process.exit(1);
  }
};

if (process.argv[2] === '-destroy') {
  destroyData();
} else {
  importData();
}
