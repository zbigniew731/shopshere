import Product from '../models/productModel.js';

// @desc    Fetch all products with search, pagination, filtering
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res, next) => {
  if (global.isMockDB) {
    let filtered = [...global.mockProducts];

    // Keyword search
    if (req.query.keyword) {
      const kw = req.query.keyword.toLowerCase();
      filtered = filtered.filter((p) => p.name.toLowerCase().includes(kw));
    }

    // Category filter
    if (req.query.category && req.query.category !== 'All') {
      filtered = filtered.filter((p) => p.category === req.query.category);
    }

    // Price range filter
    if (req.query.minPrice) {
      filtered = filtered.filter((p) => p.price >= Number(req.query.minPrice));
    }
    if (req.query.maxPrice) {
      filtered = filtered.filter((p) => p.price <= Number(req.query.maxPrice));
    }

    // Sorting
    if (req.query.sortBy === 'priceAsc') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (req.query.sortBy === 'priceDesc') {
      filtered.sort((a, b) => b.price - a.price);
    } else if (req.query.sortBy === 'ratingDesc') {
      filtered.sort((a, b) => b.rating - a.rating);
    } else {
      filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    // Distinct categories list
    const categories = [...new Set(global.mockProducts.map((p) => p.category))];

    // Pagination
    const pageSize = 8;
    const page = Number(req.query.pageNumber) || 1;
    const count = filtered.length;
    const paginatedProducts = filtered.slice(pageSize * (page - 1), pageSize * page);

    return res.json({
      products: paginatedProducts,
      page,
      pages: Math.ceil(count / pageSize),
      categories,
    });
  }

  try {
    const pageSize = 8;
    const page = Number(req.query.pageNumber) || 1;

    // Search query
    const keyword = req.query.keyword
      ? {
          name: {
            $regex: req.query.keyword,
            $options: 'i',
          },
        }
      : {};

    // Category filter
    const category = req.query.category && req.query.category !== 'All'
      ? { category: req.query.category }
      : {};

    // Price range filter
    let priceFilter = {};
    if (req.query.minPrice || req.query.maxPrice) {
      priceFilter.price = {};
      if (req.query.minPrice) priceFilter.price.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) priceFilter.price.$lte = Number(req.query.maxPrice);
    }

    // Combine filters
    const filter = { ...keyword, ...category, ...priceFilter };

    // Sorting
    let sort = {};
    if (req.query.sortBy === 'priceAsc') {
      sort = { price: 1 };
    } else if (req.query.sortBy === 'priceDesc') {
      sort = { price: -1 };
    } else if (req.query.sortBy === 'ratingDesc') {
      sort = { rating: -1 };
    } else {
      sort = { createdAt: -1 }; // default: newest
    }

    const count = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .sort(sort)
      .limit(pageSize)
      .skip(pageSize * (page - 1));

    // Get all categories for filter dropdown
    const categories = await Product.distinct('category');

    res.json({ products, page, pages: Math.ceil(count / pageSize), categories });
  } catch (error) {
    next(error);
  }
};

// @desc    Fetch single product
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res, next) => {
  if (global.isMockDB) {
    const product = global.mockProducts.find((p) => p._id === req.params.id);
    if (product) {
      return res.json(product);
    } else {
      res.status(404);
      return next(new Error('Product not found'));
    }
  }

  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      res.json(product);
    } else {
      res.status(404);
      next(new Error('Product not found'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res, next) => {
  if (global.isMockDB) {
    const index = global.mockProducts.findIndex((p) => p._id === req.params.id);
    if (index !== -1) {
      global.mockProducts.splice(index, 1);
      return res.json({ message: 'Product removed' });
    } else {
      res.status(404);
      return next(new Error('Product not found'));
    }
  }

  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      await Product.deleteOne({ _id: product._id });
      res.json({ message: 'Product removed' });
    } else {
      res.status(404);
      next(new Error('Product not found'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
const createProduct = async (req, res, next) => {
  if (global.isMockDB) {
    const product = {
      _id: 'mock_prod_' + Math.random().toString(36).substring(2),
      name: 'Sample Name',
      price: 0,
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
      category: 'Sample Category',
      countInStock: 0,
      numReviews: 0,
      rating: 0,
      reviews: [],
      description: 'Sample Description',
      createdAt: new Date(),
    };
    global.mockProducts.unshift(product);
    return res.status(201).json(product);
  }

  try {
    const product = new Product({
      name: 'Sample Name',
      price: 0,
      user: req.user._id,
      image: '/images/sample.jpg',
      category: 'Sample Category',
      countInStock: 0,
      numReviews: 0,
      description: 'Sample Description',
    });

    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = async (req, res, next) => {
  const { name, price, description, image, category, countInStock } = req.body;

  if (global.isMockDB) {
    const product = global.mockProducts.find((p) => p._id === req.params.id);
    if (product) {
      product.name = name || product.name;
      product.price = price === undefined ? product.price : Number(price);
      product.description = description || product.description;
      product.image = image || product.image;
      product.category = category || product.category;
      product.countInStock = countInStock === undefined ? product.countInStock : Number(countInStock);
      return res.json(product);
    } else {
      res.status(404);
      return next(new Error('Product not found'));
    }
  }

  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      product.name = name || product.name;
      product.price = price === undefined ? product.price : price;
      product.description = description || product.description;
      product.image = image || product.image;
      product.category = category || product.category;
      product.countInStock = countInStock === undefined ? product.countInStock : countInStock;

      const updatedProduct = await product.save();
      res.json(updatedProduct);
    } else {
      res.status(404);
      next(new Error('Product not found'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Create new review
// @route   POST /api/products/:id/reviews
// @access  Private
const createProductReview = async (req, res, next) => {
  const { rating, comment } = req.body;

  if (global.isMockDB) {
    const product = global.mockProducts.find((p) => p._id === req.params.id);
    if (product) {
      const alreadyReviewed = product.reviews.find(
        (r) => r.user.toString() === req.user._id.toString()
      );

      if (alreadyReviewed) {
        res.status(400);
        return next(new Error('Product already reviewed'));
      }

      const review = {
        _id: 'mock_rev_' + Math.random().toString(36).substring(2),
        name: req.user.name,
        rating: Number(rating),
        comment,
        user: req.user._id,
        createdAt: new Date(),
      };

      product.reviews.push(review);
      product.numReviews = product.reviews.length;
      product.rating =
        product.reviews.reduce((acc, item) => item.rating + acc, 0) /
        product.reviews.length;

      return res.status(201).json({ message: 'Review added' });
    } else {
      res.status(404);
      return next(new Error('Product not found'));
    }
  }

  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      const alreadyReviewed = product.reviews.find(
        (r) => r.user.toString() === req.user._id.toString()
      );

      if (alreadyReviewed) {
        res.status(400);
        return next(new Error('Product already reviewed'));
      }

      const review = {
        name: req.user.name,
        rating: Number(rating),
        comment,
        user: req.user._id,
      };

      product.reviews.push(review);
      product.numReviews = product.reviews.length;
      product.rating =
        product.reviews.reduce((acc, item) => item.rating + acc, 0) /
        product.reviews.length;

      await product.save();
      res.status(201).json({ message: 'Review added' });
    } else {
      res.status(404);
      next(new Error('Product not found'));
    }
  } catch (error) {
    next(error);
  }
};

export {
  getProducts,
  getProductById,
  deleteProduct,
  createProduct,
  updateProduct,
  createProductReview,
};
