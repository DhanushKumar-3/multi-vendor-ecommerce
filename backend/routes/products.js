const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/v1/products
// @desc    Get all products with filtering & sorting
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { category, brand, priceMin, priceMax, ratingMin, sort, q } = req.query;
    
    // Construct query object
    let query = {};

    // Search query
    if (q) {
      query.$or = [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { category: { $regex: q, $options: 'i' } },
        { brand: { $regex: q, $options: 'i' } }
      ];
    }

    if (category) {
      query.category = { $regex: new RegExp('^' + category + '$', 'i') };
    }

    if (brand) {
      query.brand = { $regex: new RegExp('^' + brand + '$', 'i') };
    }

    if (priceMin || priceMax) {
      query.price = {};
      if (priceMin) query.price.$gte = Number(priceMin);
      if (priceMax) query.price.$lte = Number(priceMax);
    }

    // Fetch products
    let products = await Product.find(query).populate('sellerId', 'name email');

    // Filter by ratingMin (since averageRating is a virtual)
    if (ratingMin) {
      const minRate = Number(ratingMin);
      products = products.filter(p => p.averageRating >= minRate);
    }

    // Sort products
    if (sort) {
      if (sort === 'price_asc') {
        products.sort((a, b) => a.price - b.price);
      } else if (sort === 'price_desc') {
        products.sort((a, b) => b.price - a.price);
      } else if (sort === 'ratings') {
        products.sort((a, b) => b.averageRating - a.averageRating);
      }
    } else {
      // Default: newest first
      products.sort((a, b) => b.createdAt - a.createdAt);
    }

    res.json({ success: true, count: products.length, products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/v1/products/categories
// @desc    Get all unique categories
// @access  Public
router.get('/categories', async (req, res) => {
  try {
    const categories = await Product.distinct('category');
    res.json({ success: true, categories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/v1/products/brands
// @desc    Get all unique brands
// @access  Public
router.get('/brands', async (req, res) => {
  try {
    const brands = await Product.distinct('brand');
    res.json({ success: true, brands });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/v1/products/:id
// @desc    Get single product details
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('sellerId', 'name email');
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/v1/products
// @desc    Create a product (Seller/Admin only)
// @access  Private (Seller/Admin)
router.post('/', protect, authorize('seller', 'admin'), async (req, res) => {
  try {
    const { title, description, price, stock, category, brand, images, quickCommerceEligible } = req.body;

    const product = await Product.create({
      title,
      description,
      price,
      stock,
      category,
      brand,
      images: images || ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500'],
      sellerId: req.user._id,
      quickCommerceEligible: quickCommerceEligible || false
    });

    res.status(201).json({ success: true, product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/v1/products/:id
// @desc    Update a product (Owner Seller or Admin only)
// @access  Private (Seller/Admin)
router.put('/:id', protect, authorize('seller', 'admin'), async (req, res) => {
  try {
    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Check ownership (only if user is a seller; admin can update anything)
    if (req.user.role === 'seller' && product.sellerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this product' });
    }

    product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.json({ success: true, product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/v1/products/:id
// @desc    Delete a product (Owner Seller or Admin only)
// @access  Private (Seller/Admin)
router.delete('/:id', protect, authorize('seller', 'admin'), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Check ownership
    if (req.user.role === 'seller' && product.sellerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this product' });
    }

    await Product.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Product removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/v1/products/seller/me
// @desc    Get all products belonging to logged in seller
// @access  Private (Seller)
router.get('/seller/me', protect, authorize('seller'), async (req, res) => {
  try {
    const products = await Product.find({ sellerId: req.user._id });
    res.json({ success: true, count: products.length, products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
