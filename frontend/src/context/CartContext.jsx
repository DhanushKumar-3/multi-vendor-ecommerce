import React, { createContext, useState, useEffect, useContext } from 'react';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [useCoins, setUseCoins] = useState(false);

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart));
      } catch (e) {
        console.error('Error loading cart', e);
      }
    }
  }, []);

  // Save cart to localStorage whenever it changes
  const saveCart = (items) => {
    setCartItems(items);
    localStorage.setItem('cart', JSON.stringify(items));
  };

  const addToCart = (product, quantity = 1) => {
    const existingIndex = cartItems.findIndex(item => item.productId === product._id);
    const newCart = [...cartItems];

    if (existingIndex > -1) {
      newCart[existingIndex].quantity += quantity;
    } else {
      newCart.push({
        productId: product._id,
        title: product.title,
        price: product.price,
        image: product.images?.[0] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
        sellerId: product.sellerId?._id || product.sellerId,
        stock: product.stock,
        quickCommerceEligible: product.quickCommerceEligible,
        quantity: quantity
      });
    }
    saveCart(newCart);
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    const newCart = cartItems.map(item => 
      item.productId === productId ? { ...item, quantity: Math.min(quantity, item.stock) } : item
    );
    saveCart(newCart);
  };

  const removeFromCart = (productId) => {
    const newCart = cartItems.filter(item => item.productId !== productId);
    saveCart(newCart);
  };

  const clearCart = () => {
    saveCart([]);
    setUseCoins(false);
  };

  // Calculations
  const getSubtotal = () => {
    return cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  const getCODFee = (paymentMethod) => {
    const subtotal = getSubtotal();
    return (paymentMethod === 'COD' && subtotal < 400) ? 50 : 0;
  };

  const getCoinsToUse = (userCoinBalance, paymentMethod) => {
    if (!useCoins) return 0;
    const subtotal = getSubtotal();
    const codFee = getCODFee(paymentMethod);
    const totalBeforeCoins = subtotal + codFee;
    return Math.min(userCoinBalance, totalBeforeCoins);
  };

  const getTotal = (userCoinBalance = 0, paymentMethod = 'CARD') => {
    const subtotal = getSubtotal();
    const codFee = getCODFee(paymentMethod);
    const coinsDeduction = getCoinsToUse(userCoinBalance, paymentMethod);
    return Math.max(0, subtotal + codFee - coinsDeduction);
  };

  return (
    <CartContext.Provider value={{
      cartItems,
      useCoins,
      setUseCoins,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      getSubtotal,
      getCODFee,
      getCoinsToUse,
      getTotal
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
