import Order from '../models/orderModel.js';
import Product from '../models/productModel.js';
import User from '../models/userModel.js';
import Stripe from 'stripe';
import dotenv from 'dotenv';

dotenv.config();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_51P1t234567890abcdefghijklmnopqrstuvwxyz');

// @desc    Create new order & generate Stripe clientSecret
// @route   POST /api/orders
// @access  Private
const addOrderItems = async (req, res, next) => {
  const {
    orderItems,
    shippingAddress,
    paymentMethod,
  } = req.body;

  if (global.isMockDB) {
    if (!orderItems || orderItems.length === 0) {
      res.status(400);
      return next(new Error('No order items'));
    }

    let dbOrderItems = [];
    let itemsPrice = 0;

    for (const item of orderItems) {
      const dbProduct = global.mockProducts.find((p) => p._id === item.product);
      if (!dbProduct) {
        res.status(404);
        return next(new Error(`Product not found: ${item.name}`));
      }
      if (dbProduct.countInStock < item.qty) {
        res.status(400);
        return next(new Error(`Insufficient stock for product: ${dbProduct.name}`));
      }

      const itemTotalPrice = dbProduct.price * item.qty;
      itemsPrice += itemTotalPrice;

      dbOrderItems.push({
        name: dbProduct.name,
        qty: item.qty,
        image: dbProduct.image,
        price: dbProduct.price,
        product: dbProduct._id,
      });
    }

    const shippingPrice = itemsPrice > 100 ? 0 : 10;
    const taxPrice = Number((0.0825 * itemsPrice).toFixed(2));
    const totalPrice = itemsPrice + shippingPrice + taxPrice;

    const clientSecret = 'dummy_client_secret_' + Math.random().toString(36).substring(2);
    const stripePaymentIntentId = 'dummy_pi_' + Math.random().toString(36).substring(2);

    const order = {
      _id: 'mock_order_' + Math.random().toString(36).substring(2),
      user: { _id: req.user._id, name: req.user.name, email: req.user.email },
      orderItems: dbOrderItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      taxPrice,
      shippingPrice,
      totalPrice,
      isPaid: false,
      isDelivered: false,
      paymentResult: {
        id: stripePaymentIntentId,
        status: 'pending',
      },
      createdAt: new Date(),
    };

    global.mockOrders.push(order);
    return res.status(201).json({
      order,
      clientSecret,
    });
  }

  try {
    if (!orderItems || orderItems.length === 0) {
      res.status(400);
      return next(new Error('No order items'));
    }

    // Verify prices on backend using database products
    let dbOrderItems = [];
    let itemsPrice = 0;

    for (const item of orderItems) {
      const dbProduct = await Product.findById(item.product);
      if (!dbProduct) {
        res.status(404);
        return next(new Error(`Product not found: ${item.name}`));
      }
      if (dbProduct.countInStock < item.qty) {
        res.status(400);
        return next(new Error(`Insufficient stock for product: ${dbProduct.name}`));
      }

      const itemTotalPrice = dbProduct.price * item.qty;
      itemsPrice += itemTotalPrice;

      dbOrderItems.push({
        name: dbProduct.name,
        qty: item.qty,
        image: dbProduct.image,
        price: dbProduct.price,
        product: dbProduct._id,
      });
    }

    const shippingPrice = itemsPrice > 100 ? 0 : 10;
    const taxPrice = Number((0.0825 * itemsPrice).toFixed(2));
    const totalPrice = itemsPrice + shippingPrice + taxPrice;

    // Create Stripe payment intent
    let clientSecret = '';
    let stripePaymentIntentId = '';

    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(totalPrice * 100), // cents
        currency: 'usd',
        metadata: {
          userId: req.user._id.toString(),
        },
      });
      clientSecret = paymentIntent.client_secret;
      stripePaymentIntentId = paymentIntent.id;
    } catch (stripeError) {
      console.warn('Stripe integration fallback: using dummy checkout. Reason:', stripeError.message);
      // In case of invalid key, we proceed with dummy token
      clientSecret = 'dummy_client_secret_' + Math.random().toString(36).substring(2);
      stripePaymentIntentId = 'dummy_pi_' + Math.random().toString(36).substring(2);
    }

    const order = new Order({
      user: req.user._id,
      orderItems: dbOrderItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      taxPrice,
      shippingPrice,
      totalPrice,
      paymentResult: {
        id: stripePaymentIntentId,
        status: 'pending',
      },
    });

    const createdOrder = await order.save();

    res.status(201).json({
      order: createdOrder,
      clientSecret,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res, next) => {
  if (global.isMockDB) {
    const order = global.mockOrders.find((o) => o._id === req.params.id);
    if (order) {
      if (
        order.user._id.toString() !== req.user._id.toString() &&
        req.user.role !== 'admin'
      ) {
        res.status(401);
        return next(new Error('Not authorized to view this order'));
      }
      return res.json(order);
    } else {
      res.status(404);
      return next(new Error('Order not found'));
    }
  }

  try {
    const order = await Order.findById(req.params.id).populate(
      'user',
      'name email'
    );

    if (order) {
      // Allow the owner of the order or an admin to access it
      if (
        order.user._id.toString() !== req.user._id.toString() &&
        req.user.role !== 'admin'
      ) {
        res.status(401);
        return next(new Error('Not authorized to view this order'));
      }
      res.json(order);
    } else {
      res.status(404);
      next(new Error('Order not found'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Update order to paid
// @route   PUT /api/orders/:id/pay
// @access  Private
const updateOrderToPaid = async (req, res, next) => {
  const { id, status, update_time, email_address } = req.body;

  if (global.isMockDB) {
    const order = global.mockOrders.find((o) => o._id === req.params.id);
    if (order) {
      order.isPaid = true;
      order.paidAt = new Date();
      order.paymentResult = {
        id: id || order.paymentResult.id,
        status: status || 'succeeded',
        update_time: update_time || new Date().toISOString(),
        email_address: email_address || req.user.email,
      };

      for (const item of order.orderItems) {
        const product = global.mockProducts.find((p) => p._id === item.product);
        if (product) {
          product.countInStock = Math.max(0, product.countInStock - item.qty);
        }
      }
      return res.json(order);
    } else {
      res.status(404);
      return next(new Error('Order not found'));
    }
  }

  try {
    const order = await Order.findById(req.params.id);

    if (order) {
      order.isPaid = true;
      order.paidAt = Date.now();
      order.paymentResult = {
        id: id || order.paymentResult.id,
        status: status || 'succeeded',
        update_time: update_time || new Date().toISOString(),
        email_address: email_address || req.user.email,
      };

      // Decrement product inventory stock
      for (const item of order.orderItems) {
        const product = await Product.findById(item.product);
        if (product) {
          product.countInStock = Math.max(0, product.countInStock - item.qty);
          await product.save();
        }
      }

      const updatedOrder = await order.save();
      res.json(updatedOrder);
    } else {
      res.status(404);
      next(new Error('Order not found'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Update order to delivered
// @route   PUT /api/orders/:id/deliver
// @access  Private/Admin
const updateOrderToDelivered = async (req, res, next) => {
  if (global.isMockDB) {
    const order = global.mockOrders.find((o) => o._id === req.params.id);
    if (order) {
      order.isDelivered = true;
      order.deliveredAt = new Date();
      return res.json(order);
    } else {
      res.status(404);
      return next(new Error('Order not found'));
    }
  }

  try {
    const order = await Order.findById(req.params.id);

    if (order) {
      order.isDelivered = true;
      order.deliveredAt = Date.now();

      const updatedOrder = await order.save();
      res.json(updatedOrder);
    } else {
      res.status(404);
      next(new Error('Order not found'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res, next) => {
  if (global.isMockDB) {
    const userOrders = global.mockOrders.filter(
      (o) => o.user._id.toString() === req.user._id.toString()
    );
    userOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return res.json(userOrders);
  }

  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin
const getOrders = async (req, res, next) => {
  if (global.isMockDB) {
    const sorted = [...global.mockOrders].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
    return res.json(sorted);
  }

  try {
    const orders = await Order.find({})
      .populate('user', 'id name')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard metrics & analytics
// @route   GET /api/orders/stats
// @access  Private/Admin
const getAdminStats = async (req, res, next) => {
  if (global.isMockDB) {
    const totalOrders = global.mockOrders.length;
    const paidOrders = global.mockOrders.filter((o) => o.isPaid);
    const totalSales = paidOrders.reduce((acc, o) => acc + o.totalPrice, 0);
    const totalProducts = global.mockProducts.length;
    const totalUsers = global.mockUsers.length;

    const currentYear = new Date().getFullYear();
    const monthNames = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ];
    const salesHistory = monthNames.map((month, idx) => {
      const monthOrders = paidOrders.filter((o) => {
        const d = new Date(o.createdAt);
        return d.getFullYear() === currentYear && d.getMonth() === idx;
      });
      const revenue = monthOrders.reduce((acc, o) => acc + o.totalPrice, 0);
      return {
        month,
        revenue: Number(revenue.toFixed(2)),
        orders: monthOrders.length,
      };
    });

    const categoryCounts = {};
    global.mockProducts.forEach((p) => {
      categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1;
    });
    const categoryStats = Object.keys(categoryCounts).map((cat) => ({
      category: cat,
      count: categoryCounts[cat],
    }));

    const latestOrders = [...global.mockOrders]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5)
      .map((o) => ({
        _id: o._id,
        createdAt: o.createdAt,
        totalPrice: o.totalPrice,
        isPaid: o.isPaid,
        isDelivered: o.isDelivered,
        user: { name: o.user.name },
      }));

    return res.json({
      summary: {
        totalOrders,
        totalSales: Number(totalSales.toFixed(2)),
        totalProducts,
        totalUsers,
      },
      salesHistory,
      categoryStats,
      latestOrders,
    });
  }

  try {
    // 1. Key Metrics
    const totalOrders = await Order.countDocuments();
    const paidOrders = await Order.find({ isPaid: true });
    const totalSales = paidOrders.reduce((acc, order) => acc + order.totalPrice, 0);

    const totalProducts = await Product.countDocuments();
    const totalUsers = await User.countDocuments();

    // 2. Monthly Revenue Data (Grouped by month of current year)
    const currentYear = new Date().getFullYear();
    const monthlyData = await Order.aggregate([
      {
        $match: {
          isPaid: true,
          createdAt: {
            $gte: new Date(`${currentYear}-01-01`),
            $lte: new Date(`${currentYear}-12-31`),
          },
        },
      },
      {
        $group: {
          _id: { $month: '$createdAt' },
          revenue: { $sum: '$totalPrice' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Fill in missing months with zero values
    const salesHistory = Array.from({ length: 12 }, (_, i) => {
      const monthNum = i + 1;
      const found = monthlyData.find((m) => m._id === monthNum);
      const monthNames = [
        'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
      ];
      return {
        month: monthNames[i],
        revenue: found ? Number(found.revenue.toFixed(2)) : 0,
        orders: found ? found.orders : 0,
      };
    });

    // 3. Category Distribution (Number of products per category)
    const categoryStats = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          category: '$_id',
          count: 1,
          _id: 0,
        },
      },
    ]);

    // 4. Latest Orders
    const latestOrders = await Order.find({})
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      summary: {
        totalOrders,
        totalSales: Number(totalSales.toFixed(2)),
        totalProducts,
        totalUsers,
      },
      salesHistory,
      categoryStats,
      latestOrders,
    });
  } catch (error) {
    next(error);
  }
};

export {
  addOrderItems,
  getOrderById,
  updateOrderToPaid,
  updateOrderToDelivered,
  getMyOrders,
  getOrders,
  getAdminStats,
};
