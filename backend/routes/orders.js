const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// @route   POST /api/v1/orders/checkout
// @desc    Process cart checkout
// @access  Private (Buyer)
router.post('/checkout', protect, authorize('user'), async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod, coinsUsed, quickCommerce } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart items are required' });
    }

    if (!shippingAddress) {
      return res.status(400).json({ success: false, message: 'Shipping address is required' });
    }

    if (!paymentMethod || !['COD', 'UPI', 'CARD'].includes(paymentMethod)) {
      return res.status(400).json({ success: false, message: 'Invalid payment method' });
    }

    // 1. Verify stock and calculate product subtotal
    let subtotal = 0;
    let orderItems = [];
    let isQcEligible = true;

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ success: false, message: `Product not found: ${item.productId}` });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for product: ${product.title}. Available: ${product.stock}, Requested: ${item.quantity}`
        });
      }

      // Track if all items in order are quick commerce eligible
      if (!product.quickCommerceEligible) {
        isQcEligible = false;
      }

      subtotal += product.price * item.quantity;

      orderItems.push({
        productId: product._id,
        title: product.title,
        quantity: item.quantity,
        price: product.price,
        sellerId: product.sellerId,
        itemStatus: 'Processing'
      });
    }

    // 2. COD fee computation (charge extra 50 Rs for products less than 400 Rs total)
    let extraCharge = 0;
    if (paymentMethod === 'COD' && subtotal < 400) {
      extraCharge = 50;
    }

    let totalAmount = subtotal + extraCharge;

    // 3. Loyalty system (SuperCoins redemption)
    let verifiedCoinsUsed = 0;
    const user = await User.findById(req.user._id);

    if (coinsUsed && coinsUsed > 0) {
      // User cannot spend more than their balance
      const coinsToApply = Math.min(coinsUsed, user.coinBalance);
      // Coins applied cannot exceed the total amount
      verifiedCoinsUsed = Math.min(coinsToApply, totalAmount);
      totalAmount -= verifiedCoinsUsed;
      user.coinBalance -= verifiedCoinsUsed;
    }

    // 4. Calculate earned coins (1 coin per $10 / Rs 10 spent on the actual paid amount)
    const coinsEarned = Math.floor(totalAmount / 10);
    user.coinBalance += coinsEarned;
    await user.save();

    // 5. Decrement product stock
    for (const item of items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: -item.quantity }
      });
    }

    // 6. Quick commerce delivery configuration
    const isQuickCommerceOrder = quickCommerce === true && isQcEligible;
    const estDelivery = isQuickCommerceOrder 
      ? new Date(Date.now() + 10 * 60 * 1000) // 10 minutes from now
      : new Date(Date.now() + 3 * 24 * 60 * 60 * 1000); // 3 days from now

    // 7. Generate transaction ID and payment status
    const transactionId = 'TXN-' + Math.random().toString(36).substring(2, 11).toUpperCase();
    const paymentStatus = paymentMethod === 'COD' ? 'Pending' : 'Paid';

    const order = await Order.create({
      buyerId: req.user._id,
      items: orderItems,
      totalAmount,
      shippingAddress,
      paymentMethod,
      paymentStatus,
      orderStatus: 'Processing',
      transactionId,
      coinsUsed: verifiedCoinsUsed,
      coinsEarned,
      quickCommerce: {
        isQuickCommerce: isQuickCommerceOrder,
        estimatedDeliveryTime: estDelivery
      }
    });

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      order
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/v1/orders/buyer/me
// @desc    Get logged in buyer orders
// @access  Private (Buyer)
router.get('/buyer/me', protect, authorize('user'), async (req, res) => {
  try {
    const orders = await Order.find({ buyerId: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/v1/orders/seller/me
// @desc    Get orders containing logged in seller items, filtering items to only show seller's own products
// @access  Private (Seller)
router.get('/seller/me', protect, authorize('seller'), async (req, res) => {
  try {
    // Find orders containing items sold by this seller
    const rawOrders = await Order.find({ 'items.sellerId': req.user._id }).sort({ createdAt: -1 });

    // Filter items array inside each order to only contain items belonging to this seller
    const orders = rawOrders.map(order => {
      const orderObj = order.toObject();
      orderObj.items = orderObj.items.filter(item => item.sellerId.toString() === req.user._id.toString());
      // Re-calculate seller subtotal
      orderObj.sellerSubtotal = orderObj.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      return orderObj;
    });

    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/v1/orders/item/:orderId/:itemId/status
// @desc    Update single item delivery status (Seller / Admin)
// @access  Private (Seller/Admin)
router.put('/item/:orderId/:itemId/status', protect, authorize('seller', 'admin'), async (req, res) => {
  try {
    const { status } = req.body;
    if (!['Processing', 'Shipped', 'Delivered'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const order = await Order.findById(req.params.orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const item = order.items.id(req.params.itemId);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Order item not found' });
    }

    // Verify ownership if user is seller
    if (req.user.role === 'seller' && item.sellerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to update status of this item' });
    }

    item.itemStatus = status;

    // Check if overall order status needs an update
    // If all items are delivered, set orderStatus to Delivered.
    // If some items are shipped, set orderStatus to Shipped.
    const allStatuses = order.items.map(i => i.itemStatus);
    if (allStatuses.every(s => s === 'Delivered')) {
      order.orderStatus = 'Delivered';
      order.paymentStatus = 'Paid'; // In case it was COD, it is paid on delivery
    } else if (allStatuses.some(s => s === 'Shipped' || s === 'Delivered')) {
      order.orderStatus = 'Shipped';
    }

    await order.save();
    res.json({ success: true, message: 'Item status updated', order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
