import React, { useState, useEffect } from 'react';
import { SlidersHorizontal, Coins, Zap, Star, Search, RotateCcw, Filter } from 'lucide-react';
import ProductCard from '../../components/iOS/ProductCard';
import { SkeletonGrid } from '../../components/common/Skeleton';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const Home = ({ searchQuery, setSearchVal, onProductClick, onCartClick, onQCClick }) => {
  const { user } = useAuth();
  
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [activeTab, setActiveTab] = useState('All');

  // Desktop inline filter states
  const [filters, setFilters] = useState({
    category: '',
    brand: '',
    priceMin: '',
    priceMax: '',
    ratingMin: '',
    sort: ''
  });

  const fetchProducts = async (currentFilters = filters, query = searchQuery) => {
    setLoading(true);
    try {
      const params = {};
      if (query) params.q = query;
      if (currentFilters.category) params.category = currentFilters.category;
      if (currentFilters.brand) params.brand = currentFilters.brand;
      if (currentFilters.priceMin) params.priceMin = currentFilters.priceMin;
      if (currentFilters.priceMax) params.priceMax = currentFilters.priceMax;
      if (currentFilters.ratingMin) params.ratingMin = currentFilters.ratingMin;
      if (currentFilters.sort) params.sort = currentFilters.sort;

      const res = await api.get('/products', { params });
      if (res.data.success) {
        setProducts(res.data.products);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchWishlist = async () => {
    if (!user) return;
    try {
      const res = await api.get('/wishlist');
      if (res.data.success) {
        setWishlistIds(res.data.wishlist.map(p => p._id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Re-run queries whenever filters or search query parameters update
  useEffect(() => {
    fetchProducts(filters, searchQuery);
  }, [filters, searchQuery]);

  useEffect(() => {
    fetchWishlist();
  }, [user]);

  const handleWishlistToggle = (productId) => {
    setWishlistIds(prev => 
      prev.includes(productId) 
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleResetFilters = () => {
    setFilters({
      category: '',
      brand: '',
      priceMin: '',
      priceMax: '',
      ratingMin: '',
      sort: ''
    });
    if (setSearchVal) setSearchVal('');
  };

  // Local filter views (Trending / Budget / All)
  const getFilteredProducts = () => {
    if (activeTab === 'All') return products;
    if (activeTab === 'Trending') return [...products].sort((a, b) => b.reviews.length - a.reviews.length);
    if (activeTab === 'Budget') return products.filter(p => p.price < 500); // Desktop budget threshold
    return products;
  };

  return (
    <div className="space-y-6 page-transition">
      
      {/* Top Billboard Promo Banner */}
      <div 
        onClick={onQCClick}
        className="bg-gradient-to-r from-indigo-700 via-purple-700 to-pink-600 rounded-[32px] p-8 text-white relative overflow-hidden shadow-xl cursor-pointer flex justify-between items-center group transition-all duration-300 hover:scale-[1.005]"
      >
        <div className="space-y-2 z-10 max-w-xl">
          <span className="bg-slate-950 text-indigo-400 text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-wider">
            Super Express Mode
          </span>
          <h2 className="text-3xl font-black leading-tight tracking-tight">Grocery Delivered in 10 AuraMinutes!</h2>
          <p className="text-xs text-white/80 font-medium">
            Browse our catalog for select groceries, staples, and fresh items packed and delivered directly from localized hubs in under 10 minutes.
          </p>
        </div>
        <Zap size={120} className="text-white opacity-10 absolute -right-4 top-1/2 -translate-y-1/2 scale-125 rotate-12 group-hover:rotate-6 transition-transform duration-500" />
        <div className="z-10 bg-white text-indigo-950 font-black px-6 py-3 rounded-full text-xs shadow-lg hover:bg-slate-100 transition-all">
          ⚡ Browse express items
        </div>
      </div>

      {/* Split Columns: Filter sidebar on left, catalog content on right */}
      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* LEFT COLUMN: Static Filter Sidebar (25% width) */}
        <aside className="w-full lg:w-1/4 bg-[#12131a] border border-white/5 p-6 rounded-3xl h-fit space-y-6 sticky top-24">
          <div className="flex justify-between items-center border-b border-white/5 pb-3">
            <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
              <Filter size={13} className="text-indigo-500" />
              Store Filters
            </h3>
            <button 
              onClick={handleResetFilters} 
              className="text-[10px] font-extrabold text-slate-500 hover:text-indigo-400 flex items-center gap-1 transition-colors"
            >
              <RotateCcw size={10} />
              Reset All
            </button>
          </div>

          {/* Category selection */}
          <div className="space-y-2">
            <label className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">Category</label>
            <select
              id="filter-category"
              value={filters.category}
              onChange={(e) => handleFilterChange('category', e.target.value)}
              className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:border-indigo-500/50"
            >
              <option value="">All Categories</option>
              <option value="Electronics">Electronics</option>
              <option value="Fitness">Fitness</option>
              <option value="Fashion">Fashion</option>
              <option value="Groceries">Groceries</option>
            </select>
          </div>

          {/* Brand select filter */}
          <div className="space-y-2">
            <label className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">Brand</label>
            <input
              type="text"
              placeholder="e.g. Nike, Apple..."
              value={filters.brand}
              onChange={(e) => handleFilterChange('brand', e.target.value)}
              className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:border-indigo-500/50"
            />
          </div>

          {/* Price Range inputs */}
          <div className="space-y-2">
            <label className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">Price Range (Rs.)</label>
            <div className="flex gap-2.5">
              <input
                type="number"
                placeholder="Min"
                value={filters.priceMin}
                onChange={(e) => handleFilterChange('priceMin', e.target.value)}
                className="w-1/2 bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200 text-center"
              />
              <input
                type="number"
                placeholder="Max"
                value={filters.priceMax}
                onChange={(e) => handleFilterChange('priceMax', e.target.value)}
                className="w-1/2 bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200 text-center"
              />
            </div>
          </div>

          {/* Minimum Rating */}
          <div className="space-y-2">
            <label className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">Minimum Rating</label>
            <select
              value={filters.ratingMin}
              onChange={(e) => handleFilterChange('ratingMin', e.target.value)}
              className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2.5 text-xs text-slate-200"
            >
              <option value="">Any Rating</option>
              <option value="4">4 ★ & Above</option>
              <option value="3">3 ★ & Above</option>
              <option value="2">2 ★ & Above</option>
            </select>
          </div>

          {/* Sort selection */}
          <div className="space-y-2">
            <label className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">Sort Products By</label>
            <select
              value={filters.sort}
              onChange={(e) => handleFilterChange('sort', e.target.value)}
              className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2.5 text-xs text-slate-200"
            >
              <option value="">Default (Latest)</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Average Rating</option>
            </select>
          </div>
        </aside>

        {/* RIGHT COLUMN: Catalog Display (75% width) */}
        <section className="flex-1 space-y-6">
          
          {/* Header Row: tab selectors and query state */}
          <div className="flex justify-between items-center border-b border-white/5 pb-3">
            <div className="flex gap-6">
              {['All', 'Trending', 'Budget'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`text-xs font-black relative pb-3 transition-colors ${
                    activeTab === tab ? 'text-white font-black' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {tab}
                  {activeTab === tab && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500 rounded-full" />
                  )}
                </button>
              ))}
            </div>

            {searchQuery && (
              <span className="text-[10px] text-slate-400 font-bold bg-slate-900 border border-white/5 py-1 px-3 rounded-full">
                Results for "{searchQuery}"
              </span>
            )}
          </div>

          {/* Product Cards Display */}
          {loading ? (
            <SkeletonGrid count={8} />
          ) : getFilteredProducts().length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
              {getFilteredProducts().map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  isWishlisted={wishlistIds.includes(product._id)}
                  onWishlistToggle={handleWishlistToggle}
                  onProductClick={onProductClick}
                />
              ))}
            </div>
          ) : (
            <div className="bg-[#12131a] border border-white/5 rounded-3xl p-12 text-center space-y-3">
              <span className="text-3xl">🔍</span>
              <h4 className="text-sm font-bold text-slate-300">No matching products found</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                No items match your selected filters. Try lowering the minimum rating or clearing search keys.
              </p>
              <button 
                onClick={handleResetFilters}
                className="py-2.5 px-6 bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600/30 text-xs font-bold rounded-xl transition-all"
              >
                Clear All Filters
              </button>
            </div>
          )}

        </section>

      </div>

    </div>
  );
};

export default Home;
