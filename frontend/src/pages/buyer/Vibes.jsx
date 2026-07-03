import React, { useState, useEffect } from 'react';
import { ShoppingBag, Star, Volume2, VolumeX, Flame } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import api from '../../services/api';

const Vibes = ({ onProductClick }) => {
  const { addToCart } = useCart();
  const [videoProducts, setVideoProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isMuted, setIsMuted] = useState(true);

  const vibesVideos = [
    {
      url: 'https://assets.mixkit.co/videos/preview/mixkit-girl-holding-shopping-bags-in-the-street-40242-large.mp4',
      productQuery: 'Nike Air Max Running Shoes'
    },
    {
      url: 'https://assets.mixkit.co/videos/preview/mixkit-woman-running-on-treadmill-in-a-gym-42171-large.mp4',
      productQuery: 'Fitbit Charge 6 Fitness Tracker'
    },
    {
      url: 'https://assets.mixkit.co/videos/preview/mixkit-coffee-pouring-into-a-white-cup-4770-large.mp4',
      productQuery: 'Classic Nescafe Instant Coffee (100g Jar)'
    }
  ];

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const res = await api.get('/products');
        if (res.data.success) {
          const allProducts = res.data.products;
          
          const mapped = vibesVideos.map((video, idx) => {
            const matchedProd = allProducts.find(p => p.title.toLowerCase().includes(video.productQuery.toLowerCase().substring(0, 10)));
            return {
              ...video,
              id: idx,
              product: matchedProd || allProducts[0]
            };
          });
          setVideoProducts(mapped);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadProducts();
  }, []);

  const handleAdd = (e, product) => {
    e.stopPropagation();
    if (!product) return;
    addToCart(product);
    alert(`Added ${product.title} to bag!`);
  };

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-slate-400 mt-4">Loading Shoppable Vibes...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 page-transition pb-20">
      
      {/* Title */}
      <div className="flex justify-between items-center border-b border-white/5 pb-4">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tight uppercase">Vibes Feed</h2>
          <p className="text-xs text-slate-500 font-medium">Watch preview streams and purchase catalog items instantly.</p>
        </div>

        <button
          onClick={() => setIsMuted(!isMuted)}
          className="flex items-center gap-1.5 py-2 px-4 bg-[#12131a] hover:bg-[#1c1d26] border border-white/5 rounded-xl text-xs font-bold text-slate-300 transition-colors"
        >
          {isMuted ? (
            <>
              <VolumeX size={14} className="text-rose-400" />
              Unmute All
            </>
          ) : (
            <>
              <Volume2 size={14} className="text-emerald-400" />
              Mute All
            </>
          )}
        </button>
      </div>

      {/* Video Reels Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {videoProducts.map((vp) => (
          <div
            key={vp.id}
            onClick={() => onProductClick && vp.product && onProductClick(vp.product._id)}
            className="group relative h-[520px] rounded-[32px] overflow-hidden border border-white/5 bg-slate-950 shadow-xl cursor-pointer hover:border-indigo-500/40 transition-all duration-300"
          >
            
            {/* HTML5 Loopable video player */}
            <video
              src={vp.url}
              loop
              autoPlay
              muted={isMuted}
              playsInline
              className="absolute inset-0 w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
            />

            {/* Dark contrast gradient shadow */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/20" />

            {/* Floating indicator */}
            <div className="absolute top-4 left-4 z-10 bg-rose-600/90 text-white text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-lg">
              <Flame size={10} fill="currentColor" className="animate-pulse" />
              Trending Vibe
            </div>

            {/* Bottom Shoppable Card */}
            {vp.product && (
              <div className="absolute bottom-4 left-4 right-4 z-20 bg-slate-950/80 backdrop-blur-md border border-white/5 rounded-2xl p-4 flex items-center gap-3 group-hover:bg-slate-950 transition-colors">
                <img
                  src={vp.product.images?.[0]}
                  alt={vp.product.title}
                  className="w-12 h-12 rounded-xl object-cover bg-slate-900 flex-shrink-0"
                />
                
                <div className="flex-1 min-w-0">
                  <h3 className="text-xs font-bold text-white truncate">{vp.product.title}</h3>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs font-black text-slate-200">Rs. {vp.product.price}</span>
                    <div className="flex items-center gap-0.5 text-amber-400 text-[10px] font-bold">
                      <Star size={9} fill="currentColor" />
                      {vp.product.averageRating || '0.0'}
                    </div>
                  </div>
                </div>

                {/* Direct Cart add */}
                <button
                  onClick={(e) => handleAdd(e, vp.product)}
                  className="p-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl flex items-center justify-center transition-all shadow-md active:scale-90"
                >
                  <ShoppingBag size={14} />
                </button>
              </div>
            )}

          </div>
        ))}
      </div>

    </div>
  );
};

export default Vibes;
