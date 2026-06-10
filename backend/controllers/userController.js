import User from '../models/userModel.js';
import generateToken from '../utils/generateToken.js';

// @desc    Auth user & get token
// @route   POST /api/users/login
// @access  Public
const authUser = async (req, res, next) => {
  const { email, password } = req.body;

  if (global.isMockDB) {
    const user = global.mockUsers.find((u) => u.email === email);
    const bcrypt = await import('bcryptjs');
    if (user && (await bcrypt.default.compare(password, user.password))) {
      return res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(401);
      return next(new Error('Invalid email or password'));
    }
  }

  try {
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(401);
      next(new Error('Invalid email or password'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Register a new user
// @route   POST /api/users
// @access  Public
const registerUser = async (req, res, next) => {
  const { name, email, password } = req.body;

  if (global.isMockDB) {
    const userExists = global.mockUsers.find((u) => u.email === email);
    if (userExists) {
      res.status(400);
      return next(new Error('User already exists'));
    }
    const bcrypt = await import('bcryptjs');
    const hashedPassword = await bcrypt.default.hash(password, 10);
    const user = {
      _id: 'mock_user_' + Math.random().toString(36).substring(2),
      name,
      email,
      password: hashedPassword,
      role: 'user',
      wishlist: [],
      createdAt: new Date(),
    };
    global.mockUsers.push(user);
    return res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  }

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      res.status(400);
      return next(new Error('User already exists'));
    }

    const user = await User.create({
      name,
      email,
      password,
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(400);
      next(new Error('Invalid user data'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = async (req, res, next) => {
  if (global.isMockDB) {
    const user = global.mockUsers.find((u) => u._id === req.user._id);
    if (user) {
      return res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      });
    } else {
      res.status(404);
      return next(new Error('User not found'));
    }
  }

  try {
    const user = await User.findById(req.user._id);

    if (user) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      });
    } else {
      res.status(404);
      next(new Error('User not found'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res, next) => {
  if (global.isMockDB) {
    const user = global.mockUsers.find((u) => u._id === req.user._id);
    if (user) {
      user.name = req.body.name || user.name;
      user.email = req.body.email || user.email;
      if (req.body.password) {
        const bcrypt = await import('bcryptjs');
        user.password = await bcrypt.default.hash(req.body.password, 10);
      }
      return res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(404);
      return next(new Error('User not found'));
    }
  }

  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.email = req.body.email || user.email;
      if (req.body.password) {
        user.password = req.body.password;
      }

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        token: generateToken(updatedUser._id),
      });
    } else {
      res.status(404);
      next(new Error('User not found'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
const getUsers = async (req, res, next) => {
  if (global.isMockDB) {
    return res.json(global.mockUsers);
  }

  try {
    const users = await User.find({});
    res.json(users);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = async (req, res, next) => {
  if (global.isMockDB) {
    const userIndex = global.mockUsers.findIndex((u) => u._id === req.params.id);
    if (userIndex !== -1) {
      if (global.mockUsers[userIndex].role === 'admin') {
        res.status(400);
        return next(new Error('Cannot delete admin user'));
      }
      global.mockUsers.splice(userIndex, 1);
      return res.json({ message: 'User removed' });
    } else {
      res.status(404);
      return next(new Error('User not found'));
    }
  }

  try {
    const user = await User.findById(req.params.id);

    if (user) {
      if (user.role === 'admin') {
        res.status(400);
        return next(new Error('Cannot delete admin user'));
      }
      await User.deleteOne({ _id: user._id });
      res.json({ message: 'User removed' });
    } else {
      res.status(404);
      next(new Error('User not found'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private/Admin
const getUserById = async (req, res, next) => {
  if (global.isMockDB) {
    const user = global.mockUsers.find((u) => u._id === req.params.id);
    if (user) {
      return res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      });
    } else {
      res.status(404);
      return next(new Error('User not found'));
    }
  }

  try {
    const user = await User.findById(req.params.id).select('-password');

    if (user) {
      res.json(user);
    } else {
      res.status(404);
      next(new Error('User not found'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private/Admin
const updateUser = async (req, res, next) => {
  if (global.isMockDB) {
    const user = global.mockUsers.find((u) => u._id === req.params.id);
    if (user) {
      user.name = req.body.name || user.name;
      user.email = req.body.email || user.email;
      user.role = req.body.role || user.role;
      return res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      });
    } else {
      res.status(404);
      return next(new Error('User not found'));
    }
  }

  try {
    const user = await User.findById(req.params.id);

    if (user) {
      user.name = req.body.name || user.name;
      user.email = req.body.email || user.email;
      user.role = req.body.role || user.role;

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
      });
    } else {
      res.status(404);
      next(new Error('User not found'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get user wishlist
// @route   GET /api/users/wishlist
// @access  Private
const getWishlist = async (req, res, next) => {
  if (global.isMockDB) {
    const user = global.mockUsers.find((u) => u._id === req.user._id);
    if (user) {
      const wishlistProducts = global.mockProducts.filter((p) =>
        user.wishlist.includes(p._id)
      );
      return res.json(wishlistProducts);
    } else {
      res.status(404);
      return next(new Error('User not found'));
    }
  }

  try {
    const user = await User.findById(req.user._id).populate('wishlist');
    if (user) {
      res.json(user.wishlist);
    } else {
      res.status(404);
      next(new Error('User not found'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Add product to wishlist
// @route   POST /api/users/wishlist
// @access  Private
const addToWishlist = async (req, res, next) => {
  const { productId } = req.body;

  if (global.isMockDB) {
    const user = global.mockUsers.find((u) => u._id === req.user._id);
    if (user) {
      if (user.wishlist.includes(productId)) {
        res.status(400);
        return next(new Error('Product already in wishlist'));
      }
      user.wishlist.push(productId);
      const wishlistProducts = global.mockProducts.filter((p) =>
        user.wishlist.includes(p._id)
      );
      return res.json(wishlistProducts);
    } else {
      res.status(404);
      return next(new Error('User not found'));
    }
  }

  try {
    const user = await User.findById(req.user._id);

    if (user) {
      if (user.wishlist.includes(productId)) {
        res.status(400);
        return next(new Error('Product already in wishlist'));
      }
      user.wishlist.push(productId);
      await user.save();
      const updatedUser = await User.findById(req.user._id).populate('wishlist');
      res.json(updatedUser.wishlist);
    } else {
      res.status(404);
      next(new Error('User not found'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Remove product from wishlist
// @route   DELETE /api/users/wishlist/:id
// @access  Private
const removeFromWishlist = async (req, res, next) => {
  if (global.isMockDB) {
    const user = global.mockUsers.find((u) => u._id === req.user._id);
    if (user) {
      user.wishlist = user.wishlist.filter((id) => id.toString() !== req.params.id);
      const wishlistProducts = global.mockProducts.filter((p) =>
        user.wishlist.includes(p._id)
      );
      return res.json(wishlistProducts);
    } else {
      res.status(404);
      return next(new Error('User not found'));
    }
  }

  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.wishlist = user.wishlist.filter(
        (id) => id.toString() !== req.params.id
      );
      await user.save();
      const updatedUser = await User.findById(req.user._id).populate('wishlist');
      res.json(updatedUser.wishlist);
    } else {
      res.status(404);
      next(new Error('User not found'));
    }
  } catch (error) {
    next(error);
  }
};

export {
  authUser,
  registerUser,
  getUserProfile,
  updateUserProfile,
  getUsers,
  deleteUser,
  getUserById,
  updateUser,
  getWishlist,
  addToWishlist,
  removeFromWishlist,
};
