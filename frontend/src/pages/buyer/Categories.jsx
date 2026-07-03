import React from 'react';
import { Smartphone, Sparkles, Apple, Dumbbell } from 'lucide-react';
import { motion } from 'framer-motion';

const Categories = ({ onCategorySelect }) => {
  const categoryHubs = [
    {
      id: 'Electronics',
      name: 'Electronics',
      description: 'Headphones, tablets, gadgets & more',
      icon: Smartphone,
      gradient: 'from-cyan-600/30 to-blue-600/30 border-blue-500/10',
      tagline: 'High Performance Tech',
      img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300'
    },
    {
      id: 'Fitness',
      name: 'Fitness & Sports',
      description: 'Fitness trackers, dumbbells & gear',
      icon: Dumbbell,
      gradient: 'from-emerald-600/30 to-teal-600/30 border-emerald-500/10',
      tagline: 'Stay Fit & Healthy',
      img: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=300'
    },
    {
      id: 'Fashion',
      name: 'Fashion & Apparel',
      description: 'Trending shoes, clothing & activewear',
      icon: Sparkles,
      gradient: 'from-purple-600/30 to-pink-600/30 border-purple-500/10',
      tagline: 'Step Up Your Style',
      img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300'
    },
    {
      id: 'Groceries',
      name: 'Daily Groceries',
      description: 'Fresh fruits, milk, coffee & pantry',
      icon: Apple,
      gradient: 'from-amber-600/30 to-orange-600/30 border-amber-500/10',
      tagline: 'Delivery in 10 Mins',
      img: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=300'
    }
  ];

  return (
    <div className="pb-32 p-4 page-transition space-y-6">
      <div>
        <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest">Browse</span>
        <h1 className="text-2xl font-black text-white tracking-tight">Category Hub</h1>
        <p className="text-xs text-slate-400">Explore curated collections across our catalogs.</p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {categoryHubs.map((hub) => {
          const Icon = hub.icon;
          return (
            <motion.div
              key={hub.id}
              whileTap={{ scale: 0.98 }}
              onClick={() => onCategorySelect(hub.id)}
              className={`bg-gradient-to-r ${hub.gradient} border rounded-[28px] p-5 relative overflow-hidden flex justify-between items-center cursor-pointer group`}
            >
              <div className="space-y-1.5 z-10 max-w-[65%]">
                <div className="w-9 h-9 bg-slate-950/40 rounded-xl flex items-center justify-center text-white mb-2">
                  <Icon size={18} />
                </div>
                <h3 className="text-lg font-extrabold text-white">{hub.name}</h3>
                <p className="text-xs text-slate-300 leading-snug">{hub.description}</p>
                <span className="inline-block text-[10px] text-white/50 font-bold uppercase tracking-wider">
                  {hub.tagline}
                </span>
              </div>

              {/* Faded Category Preview Image */}
              <div className="w-24 h-24 rounded-2xl overflow-hidden bg-slate-900 absolute right-4 top-1/2 -translate-y-1/2 rotate-6 opacity-85 group-hover:scale-105 group-hover:rotate-3 transition-all duration-300">
                <img 
                  src={hub.img} 
                  alt={hub.name}
                  className="w-full h-full object-cover"
                />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default Categories;
