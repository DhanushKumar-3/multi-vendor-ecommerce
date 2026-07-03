const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');

// Load env
dotenv.config();

const seedData = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/multivendor');
    console.log('Connected to MongoDB for seeding...');

    // Clear existing collections
    await User.deleteMany();
    await Product.deleteMany();
    await Order.deleteMany();
    console.log('Cleared existing database data.');

    // 1. Seed Users
    // Pre-save hook hashes password, so we can use User.create
    const admin = await User.create({
      name: 'System Admin',
      email: 'admin@example.com',
      password: 'password123',
      role: 'admin',
      phone: '9876543210',
      addresses: [
        {
          street: 'Admin Block, Tech Park',
          city: 'Bangalore',
          state: 'Karnataka',
          zipCode: '560001',
          country: 'India',
          isDefault: true
        }
      ]
    });

    const seller1 = await User.create({
      name: 'ElectroWorld Store',
      email: 'seller1@example.com',
      password: 'password123',
      role: 'seller',
      phone: '8765432109',
      addresses: [
        {
          street: '12, Electronic City Phase 1',
          city: 'Bangalore',
          state: 'Karnataka',
          zipCode: '560100',
          country: 'India',
          isDefault: true
        }
      ]
    });

    const seller2 = await User.create({
      name: 'Fit & Fresh Boutique',
      email: 'seller2@example.com',
      password: 'password123',
      role: 'seller',
      phone: '7654321098',
      addresses: [
        {
          street: '45, Fashion Avenue',
          city: 'Mumbai',
          state: 'Maharashtra',
          zipCode: '400001',
          country: 'India',
          isDefault: true
        }
      ]
    });

    const buyer = await User.create({
      name: 'Rahul Kumar',
      email: 'buyer@example.com',
      password: 'password123',
      role: 'user',
      phone: '9988776655',
      coinBalance: 150, // Starts with some coins
      addresses: [
        {
          street: 'Apt 402, Sunshine Heights',
          city: 'Delhi',
          state: 'Delhi',
          zipCode: '110001',
          country: 'India',
          isDefault: true
        },
        {
          street: 'Flat 5B, Green Valley Apartments',
          city: 'Bangalore',
          state: 'Karnataka',
          zipCode: '560037',
          country: 'India',
          isDefault: false
        }
      ]
    });

    console.log('Seeded Users successfully.');

    // 2. Seed Products
    const productsToSeed = [
      // electronics
      {
        title: 'Sony WH-1000XM4 Noise Canceling Headphones',
        description: 'Industry-leading noise canceling wireless over-ear headphones with Alexa voice control and microphone for phone calls.',
        price: 249,
        stock: 15,
        category: 'Electronics',
        brand: 'Sony',
        images: [
          'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800',
          'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800'
        ],
        sellerId: seller1._id,
        quickCommerceEligible: false,
        reviews: []
      },
      {
        title: 'Apple iPad Air (5th Gen)',
        description: '10.9-inch iPad Air, Liquid Retina Display, 64GB, Wi-Fi 6, 12MP Front/Back Camera, Touch ID, Apple M1 Chip.',
        price: 599,
        stock: 8,
        category: 'Electronics',
        brand: 'Apple',
        images: [
          'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800',
          'https://images.unsplash.com/photo-1589739900243-4b52cd9b104e?w=800'
        ],
        sellerId: seller1._id,
        quickCommerceEligible: false,
        reviews: []
      },
      // Fitness
      {
        title: 'Fitbit Charge 6 Fitness Tracker',
        description: 'Fitness tracker with built-in GPS, 24/7 heart rate monitor, sleep tracking, and stress management tools.',
        price: 139,
        stock: 25,
        category: 'Fitness',
        brand: 'Fitbit',
        images: [
          'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=800'
        ],
        sellerId: seller2._id,
        quickCommerceEligible: false,
        reviews: []
      },
      {
        title: 'Decathlon Dumbbell Set (10kg)',
        description: 'Adjustable rubber dumbbell set for strength training and muscle toning. Set includes 2 bars and weight plates.',
        price: 45,
        stock: 30,
        category: 'Fitness',
        brand: 'Decathlon',
        images: [
          'https://images.unsplash.com/photo-1638536532686-d610adfc8e5c?w=800'
        ],
        sellerId: seller2._id,
        quickCommerceEligible: false,
        reviews: []
      },
      // Fashion
      {
        title: 'Nike Air Max Running Shoes',
        description: 'Breathable road running shoes with maximum cushioning and durable rubber outsole for high performance.',
        price: 120,
        stock: 20,
        category: 'Fashion',
        brand: 'Nike',
        images: [
          'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800',
          'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800'
        ],
        sellerId: seller2._id,
        quickCommerceEligible: false,
        reviews: []
      },
      {
        title: 'Adidas Premium Cotton Hoodie',
        description: 'Super soft, fleece-lined hooded sweatshirt with drawstring adjustments and kangaroo pocket.',
        price: 65,
        stock: 12,
        category: 'Fashion',
        brand: 'Adidas',
        images: [
          'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800'
        ],
        sellerId: seller2._id,
        quickCommerceEligible: false,
        reviews: []
      },
      // Groceries (Quick Commerce)
      {
        title: 'Fresh Organic Avocados (Pack of 3)',
        description: 'Directly sourced fresh organic Hass avocados. Ready to eat, high in healthy fats.',
        price: 6,
        stock: 100,
        category: 'Groceries',
        brand: 'Organic Farms',
        images: [
          'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=800'
        ],
        sellerId: seller2._id,
        quickCommerceEligible: true,
        reviews: []
      },
      {
        title: 'Nestle Whole Milk (1L)',
        description: 'Pasteurized whole milk enriched with Vitamin A and D. Freshly packed and chilled.',
        price: 3,
        stock: 150,
        category: 'Groceries',
        brand: 'Nestle',
        images: [
          'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=800'
        ],
        sellerId: seller1._id,
        quickCommerceEligible: true,
        reviews: []
      },
      {
        title: 'Organic Banana Bunch (500g)',
        description: 'Fresh yellow bananas grown organically. Sweet and rich in potassium.',
        price: 2,
        stock: 120,
        category: 'Groceries',
        brand: 'Organic Farms',
        images: [
          'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=800'
        ],
        sellerId: seller2._id,
        quickCommerceEligible: true,
        reviews: []
      },
      {
        title: 'Classic Nescafe Instant Coffee (100g Jar)',
        description: '100% pure instant coffee. Rich and bold flavor to kickstart your day.',
        price: 8,
        stock: 80,
        category: 'Groceries',
        brand: 'Nestle',
        images: [
          'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800'
        ],
        sellerId: seller1._id,
        quickCommerceEligible: true,
        reviews: []
      }
    ];

    const seededProducts = await Product.create(productsToSeed);
    console.log('Seeded Products successfully.');

    // 3. Add reviews and match them with simulated orders to satisfy the validation rule
    const headphones = seededProducts[0];
    const shoes = seededProducts[4];
    const milk = seededProducts[7];

    // Seed an order for rahul (buyer) so that his reviews are validated
    const order1 = await Order.create({
      buyerId: buyer._id,
      items: [
        {
          productId: headphones._id,
          title: headphones.title,
          quantity: 1,
          price: headphones.price,
          sellerId: seller1._id,
          itemStatus: 'Delivered'
        },
        {
          productId: shoes._id,
          title: shoes.title,
          quantity: 1,
          price: shoes.price,
          sellerId: seller2._id,
          itemStatus: 'Delivered'
        },
        {
          productId: milk._id,
          title: milk.title,
          quantity: 2,
          price: milk.price,
          sellerId: seller1._id,
          itemStatus: 'Delivered'
        }
      ],
      totalAmount: headphones.price + shoes.price + (milk.price * 2),
      shippingAddress: buyer.addresses[0],
      paymentMethod: 'CARD',
      paymentStatus: 'Paid',
      orderStatus: 'Delivered',
      transactionId: 'TXN-SEEDORDER123',
      coinsUsed: 0,
      coinsEarned: 37,
      quickCommerce: {
        isQuickCommerce: false
      }
    });

    // Seed reviews
    headphones.reviews.push({
      userId: buyer._id,
      userName: buyer.name,
      rating: 5,
      comment: 'Absolutely love the noise cancellation. Sound is pure bliss!'
    });
    // Add review from a mock user (we will create one user on the fly or just use buyer)
    headphones.reviews.push({
      userId: admin._id, // admin can review for seed realism
      userName: 'Admin Reviewer',
      rating: 4,
      comment: 'Great build quality, though a bit warm for summer days.'
    });

    shoes.reviews.push({
      userId: buyer._id,
      userName: buyer.name,
      rating: 4,
      comment: 'Very comfortable running shoes, styling is excellent!'
    });

    await headphones.save();
    await shoes.save();

    console.log('Seeded Orders and Reviews successfully.');
    mongoose.connection.close();
    console.log('Database seeding process completed successfully!');
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
