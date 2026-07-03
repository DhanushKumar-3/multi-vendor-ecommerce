import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star } from 'lucide-react';
import api from '../../services/api';

const FilterDrawer = ({ isOpen, onClose, filters, setFilters, applyFilters }) => {
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [tempFilters, setTempFilters] = useState({ ...filters });

  // Fetch unique categories and brands on load
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [catRes, brandRes] = await Promise.all([
          api.get('/products/categories'),
          api.get('/products/brands')
        ]);
        if (catRes.data.success) setCategories(catRes.data.categories);
        if (brandRes.data.success) setBrands(brandRes.data.brands);
      } catch (err) {
        console.error('Failed to load filter metadata', err);
      }
    };
    if (isOpen) {
      fetchMetadata();
      setTempFilters({ ...filters });
    }
  }, [isOpen]);

  const handleChange = (key, value) => {
    setTempFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleClear = () => {
    const cleared = {
      category: '',
      brand: '',
      priceMin: '',
      priceMax: '',
      ratingMin: '',
      sort: ''
    };
    setTempFilters(cleared);
    setFilters(cleared);
    applyFilters(cleared);
    onClose();
  };

  const handleApply = () => {
    setFilters(tempFilters);
    applyFilters(tempFilters);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop Blur overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 z-50 backdrop-blur-xs"
          />

          {/* Bottom Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="fixed bottom-0 left-0 right-0 max-h-[85vh] bg-[#12131a] rounded-t-[32px] border-t border-white/10 z-50 flex flex-col overflow-hidden pb-10"
          >
            {/* Header Drag Bar */}
            <div className="w-12 h-1 bg-slate-700 rounded-full mx-auto my-3" />

            {/* Header Title */}
            <div className="flex items-center justify-between px-6 pb-4 border-b border-white/5">
              <h2 className="text-xl font-bold text-slate-100">Filters</h2>
              <button 
                onClick={onClose}
                className="p-1 bg-slate-800 rounded-full text-slate-400 hover:text-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            {/* Scrollable Filters Content */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
              
              {/* Category */}
              <div>
                <h3 className="text-sm font-semibold text-slate-400 mb-2 uppercase tracking-wider">Category</h3>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleChange('category', '')}
                    className={`px-4 py-2 rounded-2xl text-xs font-semibold border transition-all ${
                      tempFilters.category === ''
                        ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20'
                        : 'bg-slate-900 border-slate-800 text-slate-300'
                    }`}
                  >
                    All
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => handleChange('category', cat)}
                      className={`px-4 py-2 rounded-2xl text-xs font-semibold border transition-all ${
                        tempFilters.category === cat
                          ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20'
                          : 'bg-slate-900 border-slate-800 text-slate-300'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Brand */}
              <div>
                <h3 className="text-sm font-semibold text-slate-400 mb-2 uppercase tracking-wider">Brand</h3>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleChange('brand', '')}
                    className={`px-4 py-2 rounded-2xl text-xs font-semibold border transition-all ${
                      tempFilters.brand === ''
                        ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20'
                        : 'bg-slate-900 border-slate-800 text-slate-300'
                    }`}
                  >
                    All
                  </button>
                  {brands.map((br) => (
                    <button
                      key={br}
                      onClick={() => handleChange('brand', br)}
                      className={`px-4 py-2 rounded-2xl text-xs font-semibold border transition-all ${
                        tempFilters.brand === br
                          ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20'
                          : 'bg-slate-900 border-slate-800 text-slate-300'
                      }`}
                    >
                      {br}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price range */}
              <div>
                <h3 className="text-sm font-semibold text-slate-400 mb-2 uppercase tracking-wider">Price Range (Rs.)</h3>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    placeholder="Min"
                    value={tempFilters.priceMin}
                    onChange={(e) => handleChange('priceMin', e.target.value)}
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl px-4 py-2.5 text-slate-200 text-sm"
                  />
                  <span className="text-slate-500">to</span>
                  <input
                    type="number"
                    placeholder="Max"
                    value={tempFilters.priceMax}
                    onChange={(e) => handleChange('priceMax', e.target.value)}
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl px-4 py-2.5 text-slate-200 text-sm"
                  />
                </div>
              </div>

              {/* Ratings */}
              <div>
                <h3 className="text-sm font-semibold text-slate-400 mb-2 uppercase tracking-wider">Minimum Rating</h3>
                <div className="grid grid-cols-5 gap-2">
                  {[1, 2, 3, 4, 5].map((stars) => (
                    <button
                      key={stars}
                      onClick={() => handleChange('ratingMin', stars)}
                      className={`py-2 px-1 rounded-2xl text-xs font-bold border flex items-center justify-center gap-1 transition-all ${
                        Number(tempFilters.ratingMin) === stars
                          ? 'bg-blue-600 border-blue-500 text-white'
                          : 'bg-slate-900 border-slate-800 text-slate-300'
                      }`}
                    >
                      {stars} <Star size={12} fill="currentColor" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Sorting */}
              <div>
                <h3 className="text-sm font-semibold text-slate-400 mb-2 uppercase tracking-wider">Sort By</h3>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'price_asc', label: 'Price: Low to High' },
                    { id: 'price_desc', label: 'Price: High to Low' },
                    { id: 'ratings', label: 'Popularity' }
                  ].map((option) => (
                    <button
                      key={option.id}
                      onClick={() => handleChange('sort', option.id)}
                      className={`p-3 rounded-2xl text-xs font-semibold border text-center transition-all ${
                        tempFilters.sort === option.id
                          ? 'bg-blue-600 border-blue-500 text-white'
                          : 'bg-slate-900 border-slate-800 text-slate-300'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Bottom Actions Fixed Footer */}
            <div className="border-t border-white/5 p-6 flex gap-4">
              <button
                onClick={handleClear}
                className="flex-1 py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-2xl text-sm transition-all"
              >
                Reset All
              </button>
              <button
                onClick={handleApply}
                className="flex-1 py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-2xl text-sm transition-all shadow-lg shadow-blue-500/20"
              >
                Apply Filters
              </button>
            </div>

          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default FilterDrawer;
