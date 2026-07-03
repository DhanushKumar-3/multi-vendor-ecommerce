import React from 'react';
import { Home, Grid, Radio, Heart, User, ShoppingBag } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCart } from '../../context/CartContext';

const BottomTabBar = ({ activeTab, setActiveTab }) => {
  const { cartItems } = useCart();
  const cartCount = cartItems.reduce((acc, curr) => acc + curr.quantity, 0);

  const tabs = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'categories', label: 'Browse', icon: Grid },
    { id: 'vibes', label: 'Vibes', icon: Radio },
    { id: 'wishlist', label: 'Wishlist', icon: Heart },
    { id: 'profile', label: 'Profile', icon: User }
  ];

  return (
    <div className="fixed bottom-6 left-4 right-4 z-40">
      <div className="ios-blur border border-white/5 rounded-[32px] p-2 shadow-2xl flex items-center justify-around relative">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex flex-col items-center justify-center py-2 px-3 relative z-10 transition-colors duration-200"
              style={{ WebkitTapHighlightColor: 'transparent' }}
            >
              {/* Active Slide Background */}
              {isActive && (
                <motion.div
                  layoutId="activeTabGlow"
                  className="absolute inset-0 bg-blue-500/15 rounded-2xl -z-10"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}

              <div className="relative">
                <Icon
                  size={22}
                  className={`transition-all duration-200 ${
                    isActive 
                      ? 'text-blue-400 scale-110 drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]' 
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                />

                {/* Wishlist badge if items exist (optional) or Cart count. But let's show Cart button separately or integrate it. We'll show a small red dot if Cart is populated, or show the Cart icon on Profile/Home. Wait, cart is a page, which is navigated to by clicking the Bag on top. Let's make sure that's clear. */}
              </div>

              <span className={`text-[10px] mt-1 font-medium transition-all ${
                isActive ? 'text-blue-400 font-semibold' : 'text-slate-500'
              }`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default BottomTabBar;
