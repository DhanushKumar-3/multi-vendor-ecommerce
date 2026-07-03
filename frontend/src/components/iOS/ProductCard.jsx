import React from 'react';
import { Heart, Star, ShoppingBag, Flame } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const ProductCard = ({ product, isWishlisted, onWishlistToggle, onProductClick }) => {
  const { addToCart } = useCart();
  const { user } = useAuth();

  const handleAdd = (e) => {
    e.stopPropagation();
    addToCart(product);
  };

  const handleHeartClick = async (e) => {
    e.stopPropagation();
    if (!user) {
      alert('Please log in to manage your wishlist');
      return;
    }
    try {
      const res = await api.post(`/wishlist/toggle/${product._id}`);
      if (res.data.success) {
        onWishlistToggle(product._id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      onClick={() => onProductClick(product._id)}
      className="bg-[#1c1d26] border border-white/5 rounded-[28px] overflow-hidden p-3 relative flex flex-col justify-between cursor-pointer group"
    >
      {/* Floating Wishlist Heart */}
      <button
        onClick={handleHeartClick}
        className="absolute top-5 right-5 z-10 w-9 h-9 rounded-full bg-slate-900/60 backdrop-blur-md border border-white/5 flex items-center justify-center text-slate-300 hover:text-red-500 transition-colors"
      >
        <Heart 
          size={16} 
          fill={isWishlisted ? '#f43f5e' : 'none'} 
          className={isWishlisted ? 'text-rose-500' : 'text-slate-300'}
        />
      </button>

      {/* Product Image */}
      <div className="w-full aspect-square rounded-2xl overflow-hidden bg-slate-900 relative">
        <img 
          src={product.images?.[0] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500'} 
          alt={product.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />

        {/* Quick Commerce Badge */}
        {product.quickCommerceEligible && (
          <div className="absolute bottom-3 left-3 bg-amber-500/90 text-slate-950 text-[10px] font-extrabold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-lg backdrop-blur-xs">
            <Flame size={10} fill="currentColor" />
            10 MINS
          </div>
        )}
      </div>

      {/* Product Details */}
      <div className="pt-3 px-1 flex-1 flex flex-col justify-between">
        <div>
          {/* Brand & Stars */}
          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
            <span className="font-semibold text-blue-400/90">{product.brand}</span>
            <div className="flex items-center gap-0.5 text-amber-400">
              <Star size={11} fill="currentColor" />
              <span className="font-bold text-slate-200">{product.averageRating || '0.0'}</span>
              <span className="text-slate-500">({product.reviews?.length || 0})</span>
            </div>
          </div>

          {/* Title */}
          <h3 className="text-sm font-semibold text-slate-200 line-clamp-2 leading-snug group-hover:text-white mb-2">
            {product.title}
          </h3>
        </div>

        {/* Price & Add Button */}
        <div className="flex items-center justify-between mt-1 pt-1.5 border-t border-white/5">
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Price</span>
            <span className="text-base font-extrabold text-white">Rs. {product.price}</span>
          </div>

          {product.stock > 0 ? (
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={handleAdd}
              className="p-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl flex items-center justify-center shadow-md shadow-blue-600/10 hover:shadow-blue-500/20 transition-all"
            >
              <ShoppingBag size={15} />
            </motion.button>
          ) : (
            <span className="text-[10px] font-extrabold text-rose-500 bg-rose-950/40 border border-rose-900/30 px-2.5 py-1 rounded-xl">
              OUT
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
