import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/shopsphere', {
      serverSelectionTimeoutMS: 2000,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    global.isMockDB = false;
  } catch (error) {
    console.warn(`[WARNING] MongoDB connection failed: ${error.message}`);
    console.log(`🚀 Starting ShopSphere Backend in In-Memory Demo Mode (No MongoDB required)`);
    global.isMockDB = true;

    // Load bcrypt dynamically for password hashing verification
    const { default: bcrypt } = await import('bcryptjs');

    // Initialize mock database tables
    global.mockUsers = [
      {
        _id: 'mock_user_admin',
        name: 'Admin User',
        email: 'admin@shopsphere.com',
        password: await bcrypt.hash('password123', 10),
        role: 'admin',
        wishlist: [],
        createdAt: new Date(),
      },
      {
        _id: 'mock_user_regular',
        name: 'Jane Doe',
        email: 'jane@shopsphere.com',
        password: await bcrypt.hash('password123', 10),
        role: 'user',
        wishlist: [],
        createdAt: new Date(),
      },
    ];

    // Seed mock products from our data file
    const { default: sampleProducts } = await import('../data/products.js');
    global.mockProducts = sampleProducts.map((p, index) => ({
      ...p,
      _id: `mock_prod_${index + 1}`,
      reviews: [],
      createdAt: new Date(),
    }));

    global.mockOrders = [];
  }
};

export default connectDB;
