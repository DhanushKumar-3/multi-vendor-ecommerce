const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');

// @route   POST /api/v1/wishlist/toggle/:productId
// @desc    Add or remove product from wishlist
// @access  Private
router.post('/toggle/:productId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const productId = req.params.productId;

    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const index = user.wishlist.indexOf(productId);
    let message = '';
    
    if (index === -1) {
      user.wishlist.push(productId);
      message = 'Product added to wishlist';
    } else {
      user.wishlist.splice(index, 1);
      message = 'Product removed from wishlist';
    }

    await user.save();
    res.json({ success: true, message, wishlist: user.wishlist });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/v1/wishlist
// @desc    Get current user's wishlist
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'wishlist',
      populate: { path: 'sellerId', select: 'name' }
    });
    
    res.json({ success: true, wishlist: user.wishlist });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
