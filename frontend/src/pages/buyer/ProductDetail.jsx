import React, { useState, useEffect } from 'react';
import { ChevronLeft, Star, ShoppingBag, Send, AlertCircle, X, Award, Flame, CheckCircle, ShieldCheck } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { SkeletonDetail } from '../../components/common/Skeleton';
import api from '../../services/api';

const ProductDetail = ({ productId, onBack, onCartClick }) => {
  const { user } = useAuth();
  const { addToCart } = useCart();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  // Review states (rendered inline now)
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/products/${productId}`);
      if (res.data.success) {
        setProduct(res.data.product);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (productId) {
      fetchProduct();
    }
  }, [productId]);

  const handleAdd = () => {
    if (product) {
      addToCart(product);
      alert(`Added ${product.title} to bag!`);
    }
  };

  const getRatingBreakdown = () => {
    if (!product || !product.reviews || product.reviews.length === 0) return { percentages: [0,0,0,0,0], total: 0 };
    const counts = [0, 0, 0, 0, 0];
    product.reviews.forEach(r => {
      const starIdx = Math.floor(r.rating) - 1;
      if (starIdx >= 0 && starIdx < 5) counts[starIdx]++;
    });
    const total = product.reviews.length;
    const percentages = counts.map(cnt => Math.round((cnt / total) * 100)).reverse();
    return { percentages, total };
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess('');
    setIsSubmittingReview(true);

    try {
      const res = await api.post(`/reviews/${product._id}`, {
        rating: Number(ratingInput),
        comment: commentInput
      });

      if (res.data.success) {
        setReviewSuccess('Review posted successfully!');
        setCommentInput('');
        await fetchProduct();
      }
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to submit review. Make sure you bought and paid for this product first.');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (loading) return <SkeletonDetail />;
  if (!product) return <div className="p-12 text-center text-xs text-slate-500">Product not found.</div>;

  const { percentages, total } = getRatingBreakdown();

  return (
    <div className="space-y-8 page-transition pb-20">
      
      {/* Top Breadcrumb Navigation bar */}
      <div className="flex items-center gap-4 py-2 border-b border-white/5">
        <button 
          onClick={onBack}
          className="flex items-center gap-1.5 py-2 px-4 bg-[#12131a] hover:bg-[#1c1d26] border border-white/5 rounded-xl text-xs font-bold text-slate-300 transition-colors"
        >
          <ChevronLeft size={14} />
          Back to Store
        </button>
        <span className="text-slate-600 text-xs">/</span>
        <span className="text-slate-500 text-xs">{product.category}</span>
        <span className="text-slate-600 text-xs">/</span>
        <span className="text-slate-300 text-xs font-bold">{product.title}</span>
      </div>

      {/* 2-Column Details Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        
        {/* Left Column: Media Gallery */}
        <div className="space-y-4">
          <div className="w-full aspect-[4/3] rounded-[32px] overflow-hidden bg-[#12131a] border border-white/5 relative">
            <img 
              src={product.images?.[activeImageIdx] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800'} 
              alt={product.title} 
              className="w-full h-full object-cover"
            />
            {product.quickCommerceEligible && (
              <div className="absolute top-4 left-4 bg-amber-500 text-slate-950 text-[10px] font-black px-3 py-1 rounded-full flex items-center gap-1 shadow-lg">
                <Flame size={11} fill="currentColor" />
                EXPRESS DISPATCH: 10 MINS
              </div>
            )}
          </div>

          {/* Gallery Thumbnails */}
          {product.images?.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIdx(idx)}
                  className={`w-20 h-16 rounded-xl overflow-hidden border bg-[#12131a] ${
                    activeImageIdx === idx ? 'border-indigo-500 scale-102 shadow-md shadow-indigo-600/10' : 'border-white/5'
                  } transition-all`}
                >
                  <img src={img} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Buying Specifications */}
        <div className="space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-black text-indigo-400 uppercase tracking-widest">{product.brand}</span>
            <h1 className="text-3xl font-black text-white leading-tight tracking-tight">{product.title}</h1>
            
            {/* Rating Stars Overview */}
            <div className="flex items-center gap-2 text-xs">
              <div className="flex text-amber-400 gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star 
                    key={i} 
                    size={12} 
                    fill={i < Math.round(product.averageRating) ? 'currentColor' : 'none'} 
                    className="text-amber-400"
                  />
                ))}
              </div>
              <span className="text-slate-300 font-bold">{product.averageRating || '0.0'}</span>
              <span className="text-slate-500">({total} reviews)</span>
            </div>
          </div>

          {/* Pricing card */}
          <div className="bg-[#12131a] border border-white/5 p-6 rounded-3xl flex justify-between items-center shadow-lg">
            <div className="space-y-1">
              <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">Total Value</span>
              <p className="text-3xl font-black text-white">Rs. {product.price}</p>
              {user && (
                <p className="text-[10px] text-amber-400 font-bold">
                  🎁 Buy this and earn {Math.floor(product.price / 10)} SuperCoins!
                </p>
              )}
            </div>

            {product.stock > 0 ? (
              <button
                onClick={handleAdd}
                className="py-3.5 px-8 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black text-xs flex items-center gap-2 shadow-lg shadow-indigo-600/20 active:scale-[0.98] transition-all"
              >
                <ShoppingBag size={14} />
                Add to Bag
              </button>
            ) : (
              <span className="py-3 px-6 bg-rose-950/40 border border-rose-900/30 text-rose-400 font-bold rounded-2xl text-xs">
                Out of Stock
              </span>
            )}
          </div>

          {/* Stock Meters and merchant info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#1c1d26]/40 border border-white/5 p-4 rounded-2xl flex items-center gap-3">
              <CheckCircle size={18} className="text-indigo-400" />
              <div>
                <p className="text-[10px] text-slate-500 font-bold uppercase">Availability</p>
                <p className="text-xs font-bold text-slate-200">
                  {product.stock > 0 ? `${product.stock} units remaining` : 'Sold out'}
                </p>
              </div>
            </div>

            <div className="bg-[#1c1d26]/40 border border-white/5 p-4 rounded-2xl flex items-center gap-3">
              <ShieldCheck size={18} className="text-indigo-400" />
              <div>
                <p className="text-[10px] text-slate-500 font-bold uppercase">Seller Info</p>
                <p className="text-xs font-bold text-slate-200 truncate max-w-[120px]">
                  {product.sellerId?.name || 'Authorized Seller'}
                </p>
              </div>
            </div>
          </div>

          {/* Specs description */}
          <div className="space-y-2">
            <h3 className="text-xs text-slate-500 uppercase font-extrabold tracking-wider pl-1">Description</h3>
            <p className="bg-[#12131a] border border-white/5 p-5 rounded-3xl text-slate-300 text-xs leading-relaxed">
              {product.description}
            </p>
          </div>

        </div>

      </div>

      {/* Ratings Breakdown and Customer Feedback Lists */}
      <div className="border-t border-white/5 pt-8 space-y-6">
        <h3 className="text-lg font-black text-white tracking-tight uppercase">Ratings & Customer Reviews</h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Rating Breakdown grid */}
          <div className="bg-[#12131a] border border-white/5 p-6 rounded-3xl h-fit space-y-4">
            <div className="text-center space-y-1">
              <h2 className="text-5xl font-black text-white">{product.averageRating || '0.0'}</h2>
              <div className="flex justify-center text-amber-400 gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star 
                    key={i} 
                    size={14} 
                    fill={i < Math.round(product.averageRating) ? 'currentColor' : 'none'} 
                    className="text-amber-400"
                  />
                ))}
              </div>
              <p className="text-[10px] text-slate-500 font-extrabold uppercase">{total} Total Ratings</p>
            </div>

            <div className="space-y-2 pt-2">
              {percentages.map((percentage, index) => (
                <div key={index} className="flex items-center gap-3 text-[10px]">
                  <span className="text-slate-400 font-bold w-4">{5 - index}★</span>
                  <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-amber-500 rounded-full" 
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="text-slate-500 font-bold w-8 text-right">{percentage}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Feedback listing */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex justify-between items-center">
              <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider">User Reviews</h4>
            </div>

            <div className="space-y-3">
              {product.reviews && product.reviews.length > 0 ? (
                product.reviews.map((rev) => (
                  <div key={rev._id} className="bg-[#12131a] border border-white/5 p-5 rounded-3xl space-y-2">
                    <div className="flex justify-between items-center">
                      <div>
                        <span className="text-xs font-extrabold text-slate-200">{rev.userName}</span>
                        <span className="text-[9px] text-slate-500 block">{new Date(rev.createdAt).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center text-amber-400 text-xs font-bold gap-0.5">
                        <Star size={11} fill="currentColor" />
                        {rev.rating} ★
                      </div>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">{rev.comment}</p>
                  </div>
                ))
              ) : (
                <div className="bg-[#12131a]/40 border border-white/5 p-8 rounded-3xl text-center text-xs text-slate-500">
                  No customer reviews have been posted for this product yet.
                </div>
              )}
            </div>

            {/* Inline Review Writing form (Unlocked for verified purchases) */}
            {user && user.role === 'user' && (
              <div className="bg-[#12131a] border border-white/5 p-6 rounded-3xl space-y-4">
                <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5 border-b border-white/5 pb-2">
                  <Award size={14} className="text-indigo-400" />
                  Leave a Verified Review
                </h4>

                {reviewSuccess && (
                  <div className="bg-emerald-950/40 border border-emerald-900/30 text-emerald-400 text-xs p-3 rounded-2xl text-center font-bold">
                    {reviewSuccess}
                  </div>
                )}

                {reviewError && (
                  <div className="bg-rose-950/40 border border-rose-900/30 text-rose-400 text-xs p-3 rounded-2xl flex items-center gap-2">
                    <AlertCircle size={15} className="flex-shrink-0" />
                    <span>{reviewError}</span>
                  </div>
                )}

                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 uppercase font-extrabold">Rating</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((stars) => (
                        <button
                          key={stars}
                          type="button"
                          onClick={() => setRatingInput(stars)}
                          className={`w-9 h-9 rounded-xl border flex items-center justify-center text-xs font-bold transition-all ${
                            ratingInput >= stars
                              ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                              : 'bg-[#1c1d26] border-white/5 text-slate-500'
                          }`}
                        >
                          <Star size={13} fill={ratingInput >= stars ? 'currentColor' : 'none'} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 uppercase font-extrabold">Comment Description</label>
                    <textarea
                      required
                      rows="3"
                      placeholder="Write your product experience details..."
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value)}
                      className="w-full bg-[#1c1d26] border border-white/5 rounded-2xl px-4 py-2.5 text-xs text-slate-200 focus:border-indigo-500/40"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingReview}
                    className="py-2.5 px-6 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/10"
                  >
                    <Send size={11} />
                    {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
};

export default ProductDetail;
