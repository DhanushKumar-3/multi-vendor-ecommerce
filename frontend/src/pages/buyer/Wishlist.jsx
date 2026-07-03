import React, { useState, useEffect } from 'react';
import { Trash2, ShoppingBag, HeartCrack } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const Wishlist = ({ onProductClick }) => {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWishlist = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await api.get('/wishlist');
      if (res.data.success) {
        setWishlist(res.data.wishlist);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, [user]);

  const handleRemove = async (productId, e) => {
    e.stopPropagation();
    try {
      const res = await api.post(`/wishlist/toggle/${productId}`);
      if (res.data.success) {
        setWishlist(prev => prev.filter(item => item._id !== productId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleMoveToBag = (product, e) => {
    e.stopPropagation();
    addToCart(product);
    handleRemove(product._id, e);
  };

  if (!user) {
    return (
      <div className="pb-32 p-4 text-center py-20 space-y-4">
        <HeartCrack size={48} className="text-slate-600 mx-auto" />
        <h2 className="text-lg font-bold text-slate-300">Your Wishlist is locked</h2>
        <p className="text-xs text-slate-500 max-w-[240px] mx-auto">Please register or log in to save your favorite products.</p>
      </div>
    );
  }

  return (
    <div className="pb-32 p-4 page-transition space-y-6">
      <div>
        <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest">Saved</span>
        <h1 className="text-2xl font-black text-white tracking-tight">My Wishlist</h1>
        <p className="text-xs text-slate-400">Keep track of your favorite collections here.</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : wishlist.length > 0 ? (
        <div className="grid grid-cols-1 gap-3">
          <AnimatePresence>
            {wishlist.map((product) => (
              <motion.div
                key={product._id}
                initial={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, x: -100 }}
                transition={{ type: 'spring', damping: 25 }}
                onClick={() => onProductClick(product._id)}
                className="bg-[#1c1d26] border border-white/5 p-3 rounded-3xl flex gap-3.5 cursor-pointer relative group"
              >
                {/* Image */}
                <div className="w-20 h-20 rounded-2xl overflow-hidden bg-slate-900 flex-shrink-0">
                  <img 
                    src={product.images?.[0]} 
                    alt={product.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                  <div>
                    <span className="text-[10px] text-blue-400 font-bold">{product.brand}</span>
                    <h3 className="text-xs font-bold text-slate-200 truncate pr-8">{product.title}</h3>
                    <p className="text-xs font-black text-slate-100 mt-1">Rs. {product.price}</p>
                  </div>

                  <div className="flex gap-2 mt-1">
                    {product.stock > 0 ? (
                      <button
                        onClick={(e) => handleMoveToBag(product, e)}
                        className="py-1.5 px-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-[10px] flex items-center gap-1 transition-all"
                      >
                        <ShoppingBag size={10} />
                        Move to Bag
                      </button>
                    ) : (
                      <span className="text-[9px] font-bold text-rose-500 bg-rose-950/40 border border-rose-900/30 py-1.5 px-2 rounded-xl">
                        Out of Stock
                      </span>
                    )}

                    <button
                      onClick={(e) => handleRemove(product._id, e)}
                      className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-rose-400 rounded-xl transition-all"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>

              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="text-center py-20 space-y-3">
          <div className="w-14 h-14 bg-slate-900 rounded-full flex items-center justify-center text-slate-600 mx-auto">
            💔
          </div>
          <h2 className="text-sm font-bold text-slate-400">Wishlist is empty</h2>
          <p className="text-xs text-slate-500">Add products to your wishlist by clicking the heart button.</p>
        </div>
      )}
    </div>
  );
};

export default Wishlist;
