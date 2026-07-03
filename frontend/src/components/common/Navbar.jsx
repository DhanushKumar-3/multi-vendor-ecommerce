import React from 'react';
import { ShoppingBag, Coins, Heart, User, LogOut, Search, Flame, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useNavigate } from 'react-router-dom';

const Navbar = ({ activeTab, setActiveTab, onCartClick, onSearch, searchVal, setSearchVal }) => {
  const { user, logout } = useAuth();
  const { cartItems } = useCart();
  const navigate = useNavigate();

  const cartCount = cartItems.reduce((acc, curr) => acc + curr.quantity, 0);

  const handleNavClick = (tabId) => {
    setActiveTab(tabId);
    navigate('/');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (onSearch) onSearch(searchVal);
  };

  return (
    <header className="w-full bg-[#12131a]/95 backdrop-blur-md border-b border-white/5 sticky top-0 z-40 px-6 py-3.5 flex items-center justify-between">
      
      {/* Brand Logo */}
      <div 
        onClick={() => handleNavClick('home')} 
        className="flex items-center gap-2.5 cursor-pointer select-none"
      >
        <span className="text-2xl">🛍️</span>
        <div>
          <h1 className="text-lg font-black text-white tracking-tight leading-none">
            AuraStore
          </h1>
          <span className="text-[9px] text-indigo-400 font-extrabold uppercase tracking-widest">Multi-Vendor</span>
        </div>
      </div>

      {/* Global Desktop Search */}
      <form onSubmit={handleSearchSubmit} className="hidden md:flex items-center relative w-full max-w-md mx-6">
        <Search size={15} className="absolute left-4 text-slate-500" />
        <input
          type="text"
          placeholder="Search for premium products, brands, or tech..."
          value={searchVal}
          onChange={(e) => setSearchVal(e.target.value)}
          className="w-full bg-[#1c1d26] border border-white/5 rounded-full pl-11 pr-4 py-2.5 text-xs text-slate-200 focus:border-indigo-500/50 transition-colors"
        />
      </form>

      {/* Navigation & Controls */}
      <div className="flex items-center gap-6">
        <nav className="flex items-center gap-5 text-xs font-bold text-slate-400">
          <button 
            onClick={() => handleNavClick('home')}
            className={`transition-colors py-1 ${activeTab === 'home' ? 'text-white border-b-2 border-indigo-500' : 'hover:text-slate-200'}`}
          >
            Store
          </button>
          <button 
            onClick={() => handleNavClick('vibes')}
            className={`transition-colors py-1 flex items-center gap-1 ${activeTab === 'vibes' ? 'text-white border-b-2 border-indigo-500' : 'hover:text-slate-200'}`}
          >
            Vibes <span className="bg-rose-500/10 text-rose-400 text-[8px] px-1 rounded">LIVE</span>
          </button>
          <button 
            onClick={() => handleNavClick('categories')}
            className={`transition-colors py-1 ${activeTab === 'categories' ? 'text-white border-b-2 border-indigo-500' : 'hover:text-slate-200'}`}
          >
            Categories
          </button>
          {user && (
            <button 
              onClick={() => handleNavClick('wishlist')}
              className={`transition-colors py-1 flex items-center gap-1 ${activeTab === 'wishlist' ? 'text-white border-b-2 border-indigo-500' : 'hover:text-slate-200'}`}
            >
              <Heart size={12} className={activeTab === 'wishlist' ? 'fill-indigo-500 text-indigo-500' : ''} />
              Wishlist
            </button>
          )}
        </nav>

        {/* User Session status */}
        <div className="flex items-center gap-4 border-l border-white/5 pl-6">
          {user ? (
            <>
              {/* SuperCoins balance */}
              <div className="hidden sm:flex bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-full items-center gap-1.5">
                <Coins size={13} className="text-amber-400" />
                <span className="text-xs font-black text-amber-300">{user.coinBalance || 0}</span>
              </div>

              {/* Console Redirect for seller/admin */}
              {user.role === 'admin' && (
                <button
                  onClick={() => navigate('/admin')}
                  className="py-1.5 px-3 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-[10px] font-extrabold uppercase flex items-center gap-1 transition-all"
                >
                  <LayoutDashboard size={11} />
                  Admin Panel
                </button>
              )}
              {user.role === 'seller' && (
                <button
                  onClick={() => navigate('/seller')}
                  className="py-1.5 px-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-[10px] font-extrabold uppercase flex items-center gap-1 transition-all"
                >
                  <LayoutDashboard size={11} />
                  Seller Desk
                </button>
              )}

              {/* Profile Shortcut */}
              <button 
                onClick={() => handleNavClick('profile')}
                className={`flex items-center gap-1.5 text-xs font-bold ${activeTab === 'profile' ? 'text-white' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <div className="w-7 h-7 bg-indigo-600/30 text-indigo-400 border border-indigo-500/20 rounded-full flex items-center justify-center font-black text-xs uppercase">
                  {user.name[0]}
                </div>
                <span className="hidden lg:inline">{user.name.split(' ')[0]}</span>
              </button>

              {/* Shopping Cart Button */}
              <button 
                onClick={onCartClick}
                className="w-9 h-9 rounded-full bg-[#1c1d26] border border-white/5 flex items-center justify-center text-slate-300 relative hover:text-white transition-all active:scale-95"
              >
                <ShoppingBag size={16} />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-indigo-600 text-white text-[8px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center border border-slate-950">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* Sign Out */}
              <button
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
                className="p-1.5 text-slate-400 hover:text-rose-400 transition-colors"
                title="Sign Out"
              >
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <button
              onClick={() => navigate('/login')}
              className="py-2 px-5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-95"
            >
              Sign In
            </button>
          )}
        </div>

      </div>

    </header>
  );
};

export default Navbar;
