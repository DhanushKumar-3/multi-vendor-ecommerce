import React from 'react';
import { LayoutDashboard, Users, Package, ShoppingCart, LogOut, ArrowLeftRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const AdminSidebar = ({ activeSection, setActiveSection }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'users', label: 'Manage Users', icon: Users },
    { id: 'products', label: 'Manage Products', icon: Package },
    { id: 'orders', label: 'Manage Orders', icon: ShoppingCart },
  ];

  return (
    <div className="w-64 bg-[#12131a] border-r border-white/5 h-screen flex flex-col justify-between p-4 sticky top-0">
      <div className="space-y-6">
        {/* Brand */}
        <div className="flex items-center gap-2.5 px-3 py-2">
          <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center font-bold text-white shadow-md shadow-indigo-600/30">
            A
          </div>
          <div>
            <h2 className="font-extrabold text-slate-100 tracking-tight text-sm">AuraAdmin</h2>
            <p className="text-[10px] text-slate-500 font-medium">Control Panel</p>
          </div>
        </div>

        {/* User Card */}
        <div className="bg-[#1c1d26] border border-white/5 p-3 rounded-2xl flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center font-bold text-indigo-400 text-xs uppercase">
            {user?.name?.substring(0, 2)}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-200 truncate">{user?.name}</p>
            <span className="inline-block bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[8px] font-bold px-1.5 py-0.5 rounded-md uppercase tracking-wider">
              {user?.role}
            </span>
          </div>
        </div>

        {/* Navigation List */}
        <nav className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  active
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-[#1c1d26]'
                }`}
              >
                <Icon size={16} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2">
        {/* Switch portal if admin wants to visit storefront */}
        <button
          onClick={() => navigate('/')}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-blue-400 hover:bg-[#1c1d26] border border-blue-500/10 transition-all"
        >
          <ArrowLeftRight size={16} />
          Buyer Storefront
        </button>

        {/* Logout */}
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-950/20 transition-all"
        >
          <LogOut size={16} />
          Sign Out
        </button>
      </div>
    </div>
  );
};

export default AdminSidebar;
