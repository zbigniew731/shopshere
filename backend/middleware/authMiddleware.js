import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];

      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'shopsphere_secret_jwt_token_987654321');

      if (global.isMockDB) {
        let user = global.mockUsers.find((u) => u._id === decoded.id);
        
        if (!user && decoded.id && typeof decoded.id === 'string' && decoded.id.startsWith('mock_user_')) {
          console.log(`[INFO] Mock user ${decoded.id} not found in-memory (reset on restart). Restoring session dynamically.`);
          user = {
            _id: decoded.id,
            name: decoded.id === 'mock_user_admin' ? 'Admin User' : 'Jane Doe',
            email: decoded.id === 'mock_user_admin' ? 'admin@shopsphere.com' : 'jane@shopsphere.com',
            role: decoded.id === 'mock_user_admin' ? 'admin' : 'user',
            wishlist: [],
            createdAt: new Date(),
          };
          global.mockUsers.push(user);
        }
        
        req.user = user;
      } else {
        req.user = await User.findById(decoded.id).select('-password');
      }

      if (!req.user) {
        res.status(401);
        return next(new Error('Not authorized, user not found'));
      }

      next();
    } catch (error) {
      console.error(error);
      res.status(401);
      next(new Error('Not authorized, token failed'));
    }
  }

  if (!token) {
    res.status(401);
    next(new Error('Not authorized, no token'));
  }
};

const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(401);
    next(new Error('Not authorized as an admin'));
  }
};

export { protect, admin };
