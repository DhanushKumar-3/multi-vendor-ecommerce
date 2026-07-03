import React, { useState, useEffect } from 'react';
import { Package, DollarSign, Star, Receipt, Plus, Trash2, Edit3, X, Check, Eye } from 'lucide-react';
import SellerSidebar from '../../components/desktop/SellerSidebar';
import StatCard from '../../components/desktop/StatCard';
import api from '../../services/api';

const SellerDashboard = () => {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  
  // Dashboard stats
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalSales: 0,
    averageRating: 0
  });

  // Form states (Add/Edit Product)
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [brand, setBrand] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [quickCommerceEligible, setQuickCommerceEligible] = useState(false);

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products/seller/me');
      if (res.data.success) {
        setProducts(res.data.products);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await api.get('/orders/seller/me');
      if (res.data.success) {
        setOrders(res.data.orders);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchOrders();
  }, []);

  // Compute metrics dynamically from local states
  useEffect(() => {
    const totalProdCount = products.length;
    const totalOrderCount = orders.length;
    
    // Revenue is calculated from paid orders containing seller's items
    const revenue = orders.reduce((sum, ord) => sum + (ord.sellerSubtotal || 0), 0);

    // Compute average rating of all products
    let ratingSum = 0;
    let reviewsCount = 0;
    products.forEach(p => {
      if (p.reviews && p.reviews.length > 0) {
        ratingSum += p.reviews.reduce((acc, r) => acc + r.rating, 0);
        reviewsCount += p.reviews.length;
      }
    });
    const avgRating = reviewsCount > 0 ? parseFloat((ratingSum / reviewsCount).toFixed(1)) : 0;

    setStats({
      totalProducts: totalProdCount,
      totalOrders: totalOrderCount,
      totalSales: revenue,
      averageRating: avgRating
    });
  }, [products, orders]);

  const handleEditClick = (product) => {
    setEditingId(product._id);
    setTitle(product.title);
    setDescription(product.description);
    setPrice(product.price);
    setStock(product.stock);
    setCategory(product.category);
    setBrand(product.brand);
    setImageUrl(product.images?.[0] || '');
    setQuickCommerceEligible(product.quickCommerceEligible || false);
    setIsFormOpen(true);
  };

  const handleCreateClick = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setPrice('');
    setStock('');
    setCategory('Electronics');
    setBrand('');
    setImageUrl('');
    setQuickCommerceEligible(false);
    setIsFormOpen(true);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description || !price || !stock || !category || !brand) {
      alert('Please fill out all product fields');
      return;
    }

    const payload = {
      title,
      description,
      price: Number(price),
      stock: Number(stock),
      category,
      brand,
      images: [imageUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500'],
      quickCommerceEligible
    };

    try {
      let res;
      if (editingId) {
        res = await api.put(`/products/${editingId}`, payload);
      } else {
        res = await api.post('/products', payload);
      }

      if (res.data.success) {
        alert(editingId ? 'Product updated successfully!' : 'Product added successfully!');
        setIsFormOpen(false);
        fetchProducts();
      }
    } catch (err) {
      alert('Failed to save product');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await api.delete(`/products/${id}`);
      if (res.data.success) {
        alert('Product deleted successfully!');
        fetchProducts();
      }
    } catch (err) {
      alert('Failed to delete product');
    }
  };

  const handleUpdateItemStatus = async (orderId, itemId, currentStatus) => {
    const nextStatusMap = {
      'Processing': 'Shipped',
      'Shipped': 'Delivered',
      'Delivered': 'Delivered'
    };
    
    const nextStatus = nextStatusMap[currentStatus];
    if (nextStatus === currentStatus) return;

    if (!window.confirm(`Update item status from ${currentStatus} to ${nextStatus}?`)) return;

    try {
      const res = await api.put(`/orders/item/${orderId}/${itemId}/status`, { status: nextStatus });
      if (res.data.success) {
        alert('Status updated successfully!');
        fetchOrders();
      }
    } catch (err) {
      alert('Failed to update status');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* Sidebar Navigation */}
      <SellerSidebar activeSection={activeSection} setActiveSection={setActiveSection} />

      {/* Main Panel Content */}
      <main className="flex-1 p-8 space-y-6 overflow-y-auto h-screen">
        
        <header className="flex justify-between items-center pb-4 border-b border-white/5">
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight uppercase">Merchant Console</h1>
            <p className="text-xs text-slate-500 font-medium">Control inventory and fulfill orders.</p>
          </div>
          {activeSection === 'products' && (
            <button
              onClick={handleCreateClick}
              className="py-2.5 px-5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-blue-600/10"
            >
              <Plus size={14} />
              Add Product
            </button>
          )}
        </header>

        {/* ============ DASHBOARD VIEW ============ */}
        {activeSection === 'dashboard' && (
          <div className="space-y-6">
            
            {/* Stat Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <StatCard title="My Sales Revenue" value={`Rs. ${stats.totalSales}`} icon={DollarSign} color="emerald" />
              <StatCard title="Orders Placed" value={stats.totalOrders} icon={Receipt} color="indigo" />
              <StatCard title="My Products" value={stats.totalProducts} icon={Package} color="blue" />
              <StatCard title="Store Rating" value={`${stats.averageRating} ★`} icon={Star} color="amber" />
            </div>

            {/* Quick Product List in Dashboard */}
            <div className="bg-[#1c1d26] border border-white/5 rounded-2xl p-6">
              <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">Top Selling Items</h3>
              {products.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/5 text-slate-500 font-extrabold uppercase">
                        <th className="pb-3">Product details</th>
                        <th className="pb-3">Category</th>
                        <th className="pb-3">Price</th>
                        <th className="pb-3">Inventory</th>
                        <th className="pb-3">Reviews</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {products.slice(0, 5).map(prod => (
                        <tr key={prod._id} className="text-slate-300">
                          <td className="py-3 flex items-center gap-3">
                            <img src={prod.images?.[0]} className="w-8 h-8 rounded-lg object-cover bg-slate-900" />
                            <span className="font-semibold text-slate-200">{prod.title}</span>
                          </td>
                          <td className="py-3">{prod.category}</td>
                          <td className="py-3 font-bold text-slate-100">Rs. {prod.price}</td>
                          <td className="py-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              prod.stock > 10 ? 'bg-emerald-950 text-emerald-400' : 'bg-rose-950 text-rose-400'
                            }`}>
                              {prod.stock} in stock
                            </span>
                          </td>
                          <td className="py-3">{prod.reviews?.length || 0} reviews</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-slate-500 text-xs py-4 text-center">No products created. Go to 'My Products' to get started!</p>
              )}
            </div>

          </div>
        )}

        {/* ============ PRODUCTS SECTION ============ */}
        {activeSection === 'products' && (
          <div className="bg-[#1c1d26] border border-white/5 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">Catalog Inventory</h3>
            
            {products.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {products.map(prod => (
                  <div key={prod._id} className="bg-slate-950 border border-white/5 rounded-2xl p-4 flex gap-4">
                    <img src={prod.images?.[0]} className="w-20 h-20 rounded-xl object-cover bg-slate-900 flex-shrink-0" />
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start">
                          <h4 className="font-extrabold text-sm text-slate-200 truncate pr-6">{prod.title}</h4>
                          <div className="flex gap-1">
                            <button onClick={() => handleEditClick(prod)} className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800">
                              <Edit3 size={13} />
                            </button>
                            <button onClick={() => handleDeleteProduct(prod._id)} className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-800">
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                        <p className="text-[10px] text-slate-500 font-bold">{prod.brand} • {prod.category}</p>
                      </div>

                      <div className="flex justify-between items-center mt-2 pt-2 border-t border-white/5 text-xs">
                        <span className="font-extrabold text-slate-100">Rs. {prod.price}</span>
                        <span className={`text-[10px] font-bold ${prod.stock > 0 ? 'text-emerald-400' : 'text-rose-500'}`}>
                          Stock: {prod.stock}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-500 text-xs py-8 text-center">No products created yet.</p>
            )}
          </div>
        )}

        {/* ============ ORDERS SECTION ============ */}
        {activeSection === 'orders' && (
          <div className="bg-[#1c1d26] border border-white/5 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">Store Order Requests</h3>
            
            {orders.length > 0 ? (
              <div className="space-y-4">
                {orders.map(order => (
                  <div key={order._id} className="bg-slate-950 border border-white/5 rounded-2xl p-5 space-y-4">
                    <div className="flex justify-between items-center text-[10px] border-b border-white/5 pb-3">
                      <div>
                        <p className="text-slate-500 uppercase font-bold">Transaction Ref</p>
                        <p className="font-mono text-slate-200 mt-0.5">{order.transactionId}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-slate-500 uppercase font-bold">Address</p>
                        <p className="text-slate-400 mt-0.5">{order.shippingAddress?.street}, {order.shippingAddress?.city}</p>
                      </div>
                    </div>

                    {/* Ordered items belonging to this merchant */}
                    <div className="space-y-3">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center text-xs">
                          <div className="min-w-0 pr-4">
                            <p className="font-bold text-slate-200 truncate">{item.title}</p>
                            <p className="text-[10px] text-slate-500 mt-0.5">Qty: {item.quantity} • Price: Rs. {item.price}</p>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <span className={`px-2 py-0.5 text-[9px] font-extrabold rounded-md uppercase ${
                              item.itemStatus === 'Delivered'
                                ? 'bg-emerald-500/10 text-emerald-400'
                                : item.itemStatus === 'Shipped'
                                ? 'bg-blue-500/10 text-blue-400'
                                : 'bg-amber-500/10 text-amber-400'
                            }`}>
                              {item.itemStatus}
                            </span>
                            
                            {item.itemStatus !== 'Delivered' && (
                              <button
                                onClick={() => handleUpdateItemStatus(order._id, item._id, item.itemStatus)}
                                className="py-1 px-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-lg text-[9px] flex items-center gap-1 transition-all"
                              >
                                {item.itemStatus === 'Processing' ? 'Ship Item' : 'Deliver'}
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-between items-center text-[10px] border-t border-white/5 pt-3">
                      <span className="text-slate-400 font-semibold">Payment Status: {order.paymentStatus}</span>
                      <span className="text-xs font-black text-white">Merchant Share: Rs. {order.sellerSubtotal}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-500 text-xs py-8 text-center">No orders received yet.</p>
            )}
          </div>
        )}

      </main>

      {/* ============ EDIT/ADD PRODUCT FORM POPUP DRAWER ============ */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div onClick={() => setIsFormOpen(false)} className="fixed inset-0 bg-black/60 backdrop-blur-xs" />
          
          <form onSubmit={handleProductSubmit} className="bg-[#12131a] border border-white/10 rounded-[32px] p-6 w-full max-w-lg z-10 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl">
            
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <h2 className="text-base font-extrabold text-white uppercase tracking-wider">
                {editingId ? 'Edit Product Specifications' : 'Create New Product'}
              </h2>
              <button type="button" onClick={() => setIsFormOpen(false)} className="p-1 bg-slate-800 rounded-full text-slate-400">
                <X size={16} />
              </button>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-500 uppercase font-extrabold">Product Title</label>
              <input
                type="text"
                required
                placeholder="Product title name"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-500 uppercase font-extrabold">Description</label>
              <textarea
                required
                rows="3"
                placeholder="Enter description specs..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 uppercase font-extrabold">Price (Rs.)</label>
                <input
                  type="number"
                  required
                  placeholder="249"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 uppercase font-extrabold">Inventory Stock</label>
                <input
                  type="number"
                  required
                  placeholder="25"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 uppercase font-extrabold">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200"
                >
                  <option value="Electronics">Electronics</option>
                  <option value="Fitness">Fitness</option>
                  <option value="Fashion">Fashion</option>
                  <option value="Groceries">Groceries</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 uppercase font-extrabold">Brand</label>
                <input
                  type="text"
                  required
                  placeholder="Sony, Nike, Nestle"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-500 uppercase font-extrabold">Image URL</label>
              <input
                type="text"
                placeholder="https://unsplash.com/photo-..."
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200"
              />
            </div>

            <div className="bg-amber-500/10 border border-amber-500/20 p-3 rounded-2xl flex justify-between items-center">
              <div>
                <p className="text-xs font-bold text-amber-300">Quick Commerce Mode</p>
                <p className="text-[9px] text-slate-400">Mark product as 10-minute delivery eligible.</p>
              </div>
              <input
                type="checkbox"
                checked={quickCommerceEligible}
                onChange={() => setQuickCommerceEligible(!quickCommerceEligible)}
                className="w-4 h-4 text-blue-600 focus:ring-blue-500 bg-slate-900 border-slate-800"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-extrabold rounded-2xl text-xs transition-all flex justify-center items-center gap-1.5"
            >
              <Check size={14} />
              Save Specifications
            </button>

          </form>
        </div>
      )}
    </div>
  );
};

export default SellerDashboard;
