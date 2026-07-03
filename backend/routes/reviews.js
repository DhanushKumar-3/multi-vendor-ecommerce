const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Order = require('../models/Order');
const { protect, authorize } = require('../middleware/auth');

// @route   POST /api/v1/reviews/:productId
// @desc    Add a product review
// @access  Private (Buyer/User only)
router.post('/:productId', protect, authorize('user'), async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const productId = req.params.productId;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be an integer between 1 and 5' });
    }

    if (!comment) {
      return res.status(400).json({ success: false, message: 'Comment is required' });
    }

    // Check if the product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Verify buyer has actually ordered this product
    const order = await Order.findOne({
      buyerId: req.user._id,
      'items.productId': productId,
      paymentStatus: 'Paid'
    });

    if (!order) {
      return res.status(403).json({
        success: false,
        message: 'You can only review products you have purchased and paid for.'
      });
    }

    // Check if user has already reviewed the product
    const alreadyReviewed = product.reviews.find(
      r => r.userId.toString() === req.user._id.toString()
    );

    if (alreadyReviewed) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this product' });
    }

    // Create review object
    const review = {
      userId: req.user._id,
      userName: req.user.name,
      rating: Number(rating),
      comment
    };

    product.reviews.push(review);
    await product.save();

    res.status(201).json({ success: true, message: 'Review added successfully', product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
