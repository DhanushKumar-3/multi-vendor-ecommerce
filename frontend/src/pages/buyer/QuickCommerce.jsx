import React, { useState, useEffect } from 'react';
import { ChevronLeft, ShoppingBag, Flame, Zap, ArrowLeft, Store, ShieldCheck } from 'lucide-react';
import ProductCard from '../../components/iOS/ProductCard';
import { SkeletonGrid } from '../../components/common/Skeleton';
import { useCart } from '../../context/CartContext';
import api from '../../services/api';

const QuickCommerce = ({ onBack, onProductClick, onCartClick }) => {
  const { cartItems } = useCart();
  const cartCount = cartItems.reduce((acc, curr) => acc + curr.quantity, 0);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [activeSubcat, setActiveSubcat] = useState('All');

  useEffect(() => {
    const fetchQCProducts = async () => {
      setLoading(true);
      try {
        const res = await api.get('/products', { params: { category: 'Groceries' } });
        if (res.data.success) {
          const qcItems = res.data.products.filter(p => p.quickCommerceEligible);
          setProducts(qcItems);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchQCProducts();
  }, []);

  const handleWishlistToggle = (productId) => {
    setWishlistIds(prev => 
      prev.includes(productId) 
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const getFilteredProducts = () => {
    if (activeSubcat === 'All') return products;
    return products.filter(p => p.title.toLowerCase().includes(activeSubcat.toLowerCase()));
  };

  return (
    <div className="space-y-6 page-transition pb-20">
      
      {/* Top Breadcrumb Navigation */}
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="flex items-center gap-1.5 py-2 px-4 bg-[#12131a] hover:bg-[#1c1d26] border border-white/5 rounded-xl text-xs font-bold text-slate-300 transition-colors"
          >
            <ArrowLeft size={14} />
            Back to Store
          </button>
          <span className="text-slate-600 text-xs">/</span>
          <div className="flex items-center gap-1 text-amber-400">
            <Zap size={14} fill="currentColor" className="animate-bounce" />
            <span className="text-xs font-black uppercase tracking-wider">AuraMinutes 10-Min Delivery</span>
          </div>
        </div>

        <button 
          onClick={onCartClick}
          className="flex items-center gap-2 py-2 px-4 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 rounded-xl text-xs font-bold text-amber-300 transition-colors"
        >
          <ShoppingBag size={14} />
          View Bag ({cartCount})
        </button>
      </div>

      {/* Hero promo banner */}
      <div className="bg-gradient-to-r from-amber-600/30 via-red-600/20 to-purple-900/10 border border-amber-500/20 rounded-[32px] p-8 flex items-center gap-6">
        <div className="w-14 h-14 bg-amber-500 rounded-2xl flex items-center justify-center text-slate-950 flex-shrink-0 shadow-lg shadow-amber-500/25">
          <Zap size={28} fill="currentColor" />
        </div>
        <div className="space-y-1">
          <h3 className="text-lg font-black text-white uppercase tracking-wider">Super Express Grocery Hub</h3>
          <p className="text-xs text-slate-300 leading-normal max-w-2xl">
            Selected fresh staples, snacks, pantry items, and beverages eligible for instant dispatch. Packed in custom insulation boxes and delivered in under 10 minutes from your local dark store hub.
          </p>
        </div>
      </div>

      {/* Main split sections */}
      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Left pantry shortcuts */}
        <aside className="w-full lg:w-1/5 bg-[#12131a] border border-white/5 p-5 rounded-3xl h-fit space-y-4">
          <h4 className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider pl-1">Pantry Shelves</h4>
          <div className="flex flex-col gap-1">
            {[
              { id: 'All', label: 'All Groceries' },
              { id: 'Coffee', label: 'Coffee & Drinks' },
              { id: 'Staple', label: 'Staples & Spices' },
              { id: 'Snack', label: 'Snacks & Bites' }
            ].map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveSubcat(cat.id)}
                className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold text-left transition-all ${
                  activeSubcat === cat.id 
                    ? 'bg-amber-500/10 text-amber-400 font-black border border-amber-500/20' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </aside>

        {/* Right product listings grid */}
        <section className="flex-1 space-y-4">
          <div className="flex justify-between items-center border-b border-white/5 pb-2">
            <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider">Fresh Stocks ({getFilteredProducts().length})</h4>
            <span className="text-[9px] bg-emerald-950/20 text-emerald-400 border border-emerald-900/30 px-2.5 py-0.5 rounded-full font-bold">
              Dispatching Now
            </span>
          </div>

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
            <div className="bg-[#12131a] border border-white/5 p-12 text-center rounded-3xl text-xs text-slate-500">
              No express groceries found matching "{activeSubcat}".
            </div>
          )}
        </section>

      </div>

    </div>
  );
};

export default QuickCommerce;
