import React, { useState, useEffect } from 'react';
import { Users, Package, ShoppingCart, DollarSign, Plus, Trash2, Edit3, X, Check } from 'lucide-react';
import AdminSidebar from '../../components/desktop/AdminSidebar';
import StatCard from '../../components/desktop/StatCard';
import api from '../../services/api';

const AdminDashboard = () => {
  const [activeSection, setActiveSection] = useState('dashboard');
  
  // Data lists
  const [stats, setStats] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [productsList, setProductsList] = useState([]);
  const [ordersList, setOrdersList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Forms management
  const [isUserFormOpen, setIsUserFormOpen] = useState(false);
  const [isProductFormOpen, setIsProductFormOpen] = useState(false);
  const [isOrderFormOpen, setIsOrderFormOpen] = useState(false);

  // User form states
  const [editingUserId, setEditingUserId] = useState(null);
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userPassword, setUserPassword] = useState('');
  const [userRole, setUserRole] = useState('user');
  const [userCoins, setUserCoins] = useState(0);

  // Product form states (Admin CRUD overrides)
  const [editingProdId, setEditingProdId] = useState(null);
  const [prodTitle, setProdTitle] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodStock, setProdStock] = useState('');
  const [prodCat, setProdCat] = useState('Electronics');
  const [prodBrand, setProdBrand] = useState('');
  const [prodImg, setProdImg] = useState('');
  const [prodQc, setProdQc] = useState(false);

  // Order update states
  const [editingOrderId, setEditingOrderId] = useState(null);
  const [orderStatus, setOrderStatus] = useState('Processing');
  const [paymentStatus, setPaymentStatus] = useState('Pending');

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, productsRes, ordersRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/products'), // public products listing
        api.get('/admin/orders')
      ]);

      if (statsRes.data.success) setStats(statsRes.data.stats);
      if (usersRes.data.success) setUsersList(usersRes.data.users);
      if (productsRes.data.success) setProductsList(productsRes.data.products);
      if (ordersRes.data.success) setOrdersList(ordersRes.data.orders);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // ============= USER CRUD ACTIONS =============
  const handleCreateUserClick = () => {
    setEditingUserId(null);
    setUserName('');
    setUserEmail('');
    setUserPassword('');
    setUserRole('user');
    setUserCoins(0);
    setIsUserFormOpen(true);
  };

  const handleEditUserClick = (u) => {
    setEditingUserId(u._id);
    setUserName(u.name);
    setUserEmail(u.email);
    setUserPassword(''); // leave blank to keep existing
    setUserRole(u.role);
    setUserCoins(u.coinBalance || 0);
    setIsUserFormOpen(true);
  };

  const handleUserSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      name: userName,
      email: userEmail,
      role: userRole,
      coinBalance: Number(userCoins)
    };
    if (userPassword) payload.password = userPassword;

    try {
      let res;
      if (editingUserId) {
        res = await api.put(`/admin/users/${editingUserId}`, payload);
      } else {
        if (!userPassword) {
          alert('Password is required for new users!');
          return;
        }
        payload.password = userPassword;
        res = await api.post('/admin/users', payload);
      }

      if (res.data.success) {
        alert(editingUserId ? 'User updated successfully!' : 'User created successfully!');
        setIsUserFormOpen(false);
        loadAllData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error processing user');
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      const res = await api.delete(`/admin/users/${id}`);
      if (res.data.success) {
        alert('User deleted!');
        loadAllData();
      }
    } catch (err) {
      alert('Delete failed');
    }
  };

  // ============= PRODUCT CRUD ACTIONS =============
  const handleEditProdClick = (p) => {
    setEditingProdId(p._id);
    setProdTitle(p.title);
    setProdDesc(p.description);
    setProdPrice(p.price);
    setProdStock(p.stock);
    setProdCat(p.category);
    setProdBrand(p.brand);
    setProdImg(p.images?.[0] || '');
    setProdQc(p.quickCommerceEligible || false);
    setIsProductFormOpen(true);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      title: prodTitle,
      description: prodDesc,
      price: Number(prodPrice),
      stock: Number(prodStock),
      category: prodCat,
      brand: prodBrand,
      images: [prodImg || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500'],
      quickCommerceEligible: prodQc
    };

    try {
      const res = await api.put(`/products/${editingProdId}`, payload);
      if (res.data.success) {
        alert('Product updated successfully!');
        setIsProductFormOpen(false);
        loadAllData();
      }
    } catch (err) {
      alert('Failed to update product');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete product from platform?')) return;
    try {
      const res = await api.delete(`/products/${id}`);
      if (res.data.success) {
        alert('Product deleted!');
        loadAllData();
      }
    } catch (err) {
      alert('Delete failed');
    }
  };

  // ============= ORDER ACTIONS =============
  const handleEditOrderClick = (o) => {
    setEditingOrderId(o._id);
    setOrderStatus(o.orderStatus);
    setPaymentStatus(o.paymentStatus);
    setIsOrderFormOpen(true);
  };

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put(`/admin/orders/${editingOrderId}`, {
        orderStatus,
        paymentStatus
      });
      if (res.data.success) {
        alert('Order status modified!');
        setIsOrderFormOpen(false);
        loadAllData();
      }
    } catch (err) {
      alert('Failed to update order');
    }
  };

  const handleDeleteOrder = async (id) => {
    if (!window.confirm('Delete order record permanently?')) return;
    try {
      const res = await api.delete(`/admin/orders/${id}`);
      if (res.data.success) {
        alert('Order deleted!');
        loadAllData();
      }
    } catch (err) {
      alert('Delete failed');
    }
  };

  if (loading) {
    return (
      <div className="h-screen bg-slate-950 flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-slate-400 mt-4 font-semibold uppercase tracking-wider">Loading System Metrics...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* Admin Sidebar navigation */}
      <AdminSidebar activeSection={activeSection} setActiveSection={setActiveSection} />

      {/* Main Administrative Control Panel */}
      <main className="flex-1 p-8 space-y-6 overflow-y-auto h-screen">
        
        <header className="flex justify-between items-center pb-4 border-b border-white/5">
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight uppercase">System Administration</h1>
            <p className="text-xs text-slate-500 font-medium">Moderate transactions, users, and product catalogs.</p>
          </div>
          {activeSection === 'users' && (
            <button
              onClick={handleCreateUserClick}
              className="py-2.5 px-5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-indigo-600/10"
            >
              <Plus size={14} />
              Add User Account
            </button>
          )}
        </header>

        {/* ============ DASHBOARD METRICS VIEW ============ */}
        {activeSection === 'dashboard' && stats && (
          <div className="space-y-6">
            
            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <StatCard title="Platform Sales" value={`Rs. ${stats.totalSales}`} icon={DollarSign} color="emerald" />
              <StatCard title="Active Buyers" value={stats.totalUsers} icon={Users} color="blue" />
              <StatCard title="Registered Sellers" value={stats.totalSellers} icon={Users} color="indigo" />
              <StatCard title="Listed Products" value={stats.totalProducts} icon={Package} color="amber" />
              <StatCard title="Total Orders" value={stats.totalOrders} icon={ShoppingCart} color="rose" />
            </div>

            {/* Platform summary chart and categories */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#1c1d26] border border-white/5 p-6 rounded-2xl">
                <h3 className="text-xs font-bold text-white mb-4 uppercase tracking-wider">Product Inventory Distribution</h3>
                <div className="space-y-3">
                  {Object.entries(stats.categoryCount).map(([cat, cnt]) => (
                    <div key={cat} className="space-y-1">
                      <div className="flex justify-between text-xs text-slate-300">
                        <span>{cat}</span>
                        <span className="font-bold">{cnt} items</span>
                      </div>
                      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-indigo-500 rounded-full" 
                          style={{ width: `${(cnt / stats.totalProducts) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-[#1c1d26] border border-white/5 p-6 rounded-2xl flex flex-col justify-center text-center space-y-2">
                <div className="text-3xl">⚙️</div>
                <h3 className="text-sm font-bold text-slate-200">Local Console Status</h3>
                <p className="text-xs text-slate-500 max-w-[280px] mx-auto">
                  Strict local database connected. Access tokens generated locally expire in 30 days. No stripe/AWS charges running.
                </p>
              </div>
            </div>

          </div>
        )}

        {/* ============ USER LIST VIEW ============ */}
        {activeSection === 'users' && (
          <div className="bg-[#1c1d26] border border-white/5 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">Registered Accounts</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/5 text-slate-500 font-extrabold uppercase">
                    <th className="pb-3">Name</th>
                    <th className="pb-3">Email</th>
                    <th className="pb-3">Role</th>
                    <th className="pb-3">SuperCoins Balance</th>
                    <th className="pb-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {usersList.map(u => (
                    <tr key={u._id} className="text-slate-300">
                      <td className="py-3 font-semibold text-slate-200">{u.name}</td>
                      <td className="py-3">{u.email}</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                          u.role === 'admin' 
                            ? 'bg-rose-950 text-rose-400 border border-rose-900/30' 
                            : u.role === 'seller'
                            ? 'bg-blue-950 text-blue-400 border border-blue-900/30'
                            : 'bg-emerald-950 text-emerald-400 border border-emerald-900/30'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 font-bold text-amber-400">{u.coinBalance || 0}</td>
                      <td className="py-3 flex gap-2">
                        <button onClick={() => handleEditUserClick(u)} className="p-1 text-slate-400 hover:text-white">
                          <Edit3 size={13} />
                        </button>
                        <button onClick={() => handleDeleteUser(u._id)} className="p-1 text-slate-400 hover:text-rose-400">
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ============ PRODUCT MODERATION VIEW ============ */}
        {activeSection === 'products' && (
          <div className="bg-[#1c1d26] border border-white/5 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">Catalog Moderation</h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/5 text-slate-500 font-extrabold uppercase">
                    <th className="pb-3">Product Name</th>
                    <th className="pb-3">Category</th>
                    <th className="pb-3">Price</th>
                    <th className="pb-3">Stock</th>
                    <th className="pb-3">Seller ID</th>
                    <th className="pb-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-300">
                  {productsList.map(p => (
                    <tr key={p._id}>
                      <td className="py-3 flex items-center gap-3">
                        <img src={p.images?.[0]} className="w-7 h-7 rounded object-cover bg-slate-900" />
                        <span className="font-semibold text-slate-200">{p.title}</span>
                      </td>
                      <td className="py-3">{p.category}</td>
                      <td className="py-3 font-bold">Rs. {p.price}</td>
                      <td className="py-3">{p.stock}</td>
                      <td className="py-3 font-mono text-[10px] text-slate-400 truncate max-w-[100px]">{p.sellerId?._id || p.sellerId}</td>
                      <td className="py-3 flex gap-2">
                        <button onClick={() => handleEditProdClick(p)} className="p-1 text-slate-400 hover:text-white">
                          <Edit3 size={13} />
                        </button>
                        <button onClick={() => handleDeleteProduct(p._id)} className="p-1 text-slate-400 hover:text-rose-400">
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ============ ORDER MONITOR VIEW ============ */}
        {activeSection === 'orders' && (
          <div className="bg-[#1c1d26] border border-white/5 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">Global Orders Tracking</h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/5 text-slate-500 font-extrabold uppercase">
                    <th className="pb-3">Transaction</th>
                    <th className="pb-3">Buyer</th>
                    <th className="pb-3">Total Amount</th>
                    <th className="pb-3">Payment</th>
                    <th className="pb-3">Order Status</th>
                    <th className="pb-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-300">
                  {ordersList.map(o => (
                    <tr key={o._id}>
                      <td className="py-3 font-mono font-bold text-slate-200">{o.transactionId}</td>
                      <td className="py-3">{o.buyerId?.name || 'Local Buyer'}</td>
                      <td className="py-3 font-extrabold">Rs. {o.totalAmount}</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-bold ${
                          o.paymentStatus === 'Paid' ? 'bg-emerald-950 text-emerald-400' : 'bg-amber-950 text-amber-400'
                        }`}>
                          {o.paymentStatus}
                        </span>
                      </td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${
                          o.orderStatus === 'Delivered' 
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : o.orderStatus === 'Shipped'
                            ? 'bg-blue-500/10 text-blue-400'
                            : 'bg-amber-500/10 text-amber-400'
                        }`}>
                          {o.orderStatus}
                        </span>
                      </td>
                      <td className="py-3 flex gap-2">
                        <button onClick={() => handleEditOrderClick(o)} className="p-1 text-slate-400 hover:text-white">
                          <Edit3 size={13} />
                        </button>
                        <button onClick={() => handleDeleteOrder(o._id)} className="p-1 text-slate-400 hover:text-rose-400">
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </main>

      {/* ============ USER FORM POPUP DRAWER ============ */}
      {isUserFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div onClick={() => setIsUserFormOpen(false)} className="fixed inset-0 bg-black/60 backdrop-blur-xs" />
          <form onSubmit={handleUserSubmit} className="bg-[#12131a] border border-white/10 rounded-[32px] p-6 w-full max-w-md z-10 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <h2 className="text-xs font-black text-white uppercase tracking-wider">
                {editingUserId ? 'Edit User Credentials' : 'Create User Account'}
              </h2>
              <button type="button" onClick={() => setIsUserFormOpen(false)} className="p-1 bg-slate-800 rounded-full text-slate-400">
                <X size={15} />
              </button>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] text-slate-500 font-bold uppercase">Name</label>
              <input
                type="text"
                required
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] text-slate-500 font-bold uppercase">Email</label>
              <input
                type="email"
                required
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] text-slate-500 font-bold uppercase">
                Password {editingUserId && '(Leave blank to keep existing)'}
              </label>
              <input
                type="password"
                placeholder="Password specs..."
                value={userPassword}
                onChange={(e) => setUserPassword(e.target.value)}
                className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] text-slate-500 font-bold uppercase">Role</label>
                <select
                  value={userRole}
                  onChange={(e) => setUserRole(e.target.value)}
                  className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200"
                >
                  <option value="user">Buyer (user)</option>
                  <option value="seller">Seller</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] text-slate-500 font-bold uppercase">SuperCoins</label>
                <input
                  type="number"
                  value={userCoins}
                  onChange={(e) => setUserCoins(e.target.value)}
                  className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200"
                />
              </div>
            </div>

            <button type="submit" className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all">
              Save Account Settings
            </button>
          </form>
        </div>
      )}

      {/* ============ PRODUCT SPEC EDIT POPUP DRAWER ============ */}
      {isProductFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div onClick={() => setIsProductFormOpen(false)} className="fixed inset-0 bg-black/60 backdrop-blur-xs" />
          <form onSubmit={handleProductSubmit} className="bg-[#12131a] border border-white/10 rounded-[32px] p-6 w-full max-w-md z-10 space-y-4 max-h-[85vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <h2 className="text-xs font-black text-white uppercase tracking-wider">Moderate Catalog Specs</h2>
              <button type="button" onClick={() => setIsProductFormOpen(false)} className="p-1 bg-slate-800 rounded-full text-slate-400">
                <X size={15} />
              </button>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] text-slate-500 font-bold uppercase">Title</label>
              <input
                type="text"
                required
                value={prodTitle}
                onChange={(e) => setProdTitle(e.target.value)}
                className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] text-slate-500 font-bold uppercase">Description</label>
              <textarea
                required
                rows="3"
                value={prodDesc}
                onChange={(e) => setProdDesc(e.target.value)}
                className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] text-slate-500 font-bold uppercase">Price</label>
                <input
                  type="number"
                  required
                  value={prodPrice}
                  onChange={(e) => setProdPrice(e.target.value)}
                  className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] text-slate-500 font-bold uppercase">Stock</label>
                <input
                  type="number"
                  required
                  value={prodStock}
                  onChange={(e) => setProdStock(e.target.value)}
                  className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] text-slate-500 font-bold uppercase">Category</label>
                <select
                  value={prodCat}
                  onChange={(e) => setProdCat(e.target.value)}
                  className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200"
                >
                  <option value="Electronics">Electronics</option>
                  <option value="Fitness">Fitness</option>
                  <option value="Fashion">Fashion</option>
                  <option value="Groceries">Groceries</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] text-slate-500 font-bold uppercase">Brand</label>
                <input
                  type="text"
                  required
                  value={prodBrand}
                  onChange={(e) => setProdBrand(e.target.value)}
                  className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] text-slate-500 font-bold uppercase">Image URL</label>
              <input
                type="text"
                value={prodImg}
                onChange={(e) => setProdImg(e.target.value)}
                className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200"
              />
            </div>

            <button type="submit" className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all">
              Save Moderation Specifications
            </button>
          </form>
        </div>
      )}

      {/* ============ ORDER STATUS EDIT DRAWER ============ */}
      {isOrderFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div onClick={() => setIsOrderFormOpen(false)} className="fixed inset-0 bg-black/60 backdrop-blur-xs" />
          <form onSubmit={handleOrderSubmit} className="bg-[#12131a] border border-white/10 rounded-[32px] p-6 w-full max-w-sm z-10 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <h2 className="text-xs font-black text-white uppercase tracking-wider">Update Order States</h2>
              <button type="button" onClick={() => setIsOrderFormOpen(false)} className="p-1 bg-slate-800 rounded-full text-slate-400">
                <X size={15} />
              </button>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] text-slate-500 font-bold uppercase">Order Delivery Status</label>
              <select
                value={orderStatus}
                onChange={(e) => setOrderStatus(e.target.value)}
                className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2.5 text-xs text-slate-200"
              >
                <option value="Processing">Processing</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] text-slate-500 font-bold uppercase">Payment status</label>
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value)}
                className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2.5 text-xs text-slate-200"
              >
                <option value="Pending">Pending</option>
                <option value="Paid">Paid</option>
                <option value="Failed">Failed</option>
              </select>
            </div>

            <button type="submit" className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all">
              Save States
            </button>
          </form>
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;
