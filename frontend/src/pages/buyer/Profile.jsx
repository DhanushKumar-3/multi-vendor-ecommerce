import React, { useState, useEffect } from 'react';
import { User, MapPin, Package, LogOut, ArrowRight, ShieldCheck, Mail, Calendar, Phone } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

const Profile = () => {
  const { user, logout, updateProfile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('orders');

  // Personal Info Inputs
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [gender, setGender] = useState(user?.gender || 'Male');
  const [dob, setDob] = useState(user?.dob || '');

  // Address Inputs
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [addressSuccess, setAddressSuccess] = useState('');

  // Orders State
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone || '');
      setGender(user.gender || 'Male');
      setDob(user.dob || '');
    }
  }, [user]);

  const fetchOrders = async () => {
    setLoadingOrders(true);
    try {
      const res = await api.get('/orders/buyer/me');
      if (res.data.success) {
        setOrders(res.data.orders);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'orders' && user) {
      fetchOrders();
    }
  }, [activeTab, user]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    const res = await updateProfile({ name, phone, gender, dob });
    if (res?.success) {
      alert('Profile updated successfully!');
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!street || !city || !stateName || !zipCode) {
      alert('Please fill out all address fields');
      return;
    }

    const currentAddresses = user.addresses || [];
    const newAddress = {
      street,
      city,
      state: stateName,
      zipCode,
      country: 'India',
      isDefault: currentAddresses.length === 0
    };

    const updatedAddresses = [...currentAddresses, newAddress];
    const res = await updateProfile({ addresses: updatedAddresses });
    
    if (res?.success) {
      setAddressSuccess('Address added successfully!');
      setStreet('');
      setCity('');
      setStateName('');
      setZipCode('');
      setTimeout(() => setAddressSuccess(''), 3000);
      await refreshProfile();
    }
  };

  const handleDeleteAddress = async (addrId) => {
    const updatedAddresses = user.addresses.filter(addr => addr._id !== addrId);
    await updateProfile({ addresses: updatedAddresses });
    await refreshProfile();
  };

  if (!user) {
    return (
      <div className="bg-[#12131a] border border-white/5 rounded-3xl p-12 text-center max-w-md mx-auto my-20 space-y-4">
        <User size={48} className="text-slate-600 mx-auto" />
        <h2 className="text-lg font-black text-white uppercase tracking-wider">Account Access Required</h2>
        <p className="text-xs text-slate-500 max-w-xs mx-auto">
          Please sign in to view your orders, verify address books, and update settings.
        </p>
        <button
          onClick={() => navigate('/login')}
          className="py-2.5 px-6 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md active:scale-95"
        >
          Sign In Now
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 page-transition pb-20">
      
      {/* Page Header */}
      <div className="border-b border-white/5 pb-4">
        <h2 className="text-2xl font-black text-white tracking-tight uppercase">My Account</h2>
        <p className="text-xs text-slate-500">Configure profile coordinates, addresses, and audit previous orders.</p>
      </div>

      {/* Split Columns Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        
        {/* LEFT COLUMN: Account details card & sidebar tabs selector (25% width) */}
        <div className="space-y-6 lg:col-span-1">
          
          {/* User Brief profile card */}
          <div className="bg-[#12131a] border border-white/5 p-5 rounded-3xl space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 bg-indigo-600/30 text-indigo-400 border border-indigo-500/20 rounded-full flex items-center justify-center font-black text-base uppercase">
                {user.name.substring(0, 2)}
              </div>
              <div className="min-w-0">
                <h3 className="text-xs font-black text-white truncate leading-tight">{user.name}</h3>
                <span className="text-[9px] text-slate-500 font-extrabold uppercase mt-1 inline-block">
                  {user.role} Account
                </span>
              </div>
            </div>

            <div className="space-y-2 text-[10px] text-slate-400 border-t border-white/5 pt-3.5">
              <div className="flex items-center gap-2">
                <Mail size={12} className="text-indigo-400" />
                <span className="truncate">{user.email}</span>
              </div>
              {user.phone && (
                <div className="flex items-center gap-2">
                  <Phone size={12} className="text-indigo-400" />
                  <span>{user.phone}</span>
                </div>
              )}
            </div>

            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="w-full py-2.5 bg-rose-600/10 hover:bg-rose-600/20 text-rose-400 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors mt-2"
            >
              <LogOut size={13} />
              Sign Out
            </button>
          </div>

          {/* Sidebar Tabs control */}
          <div className="bg-[#12131a] border border-white/5 p-2 rounded-3xl flex flex-col gap-1">
            {[
              { id: 'orders', label: 'My Orders', icon: Package },
              { id: 'address', label: 'Addresses Book', icon: MapPin },
              { id: 'details', label: 'Account Profile', icon: User }
            ].map(tab => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full py-3 px-4 rounded-2xl text-xs font-bold flex items-center gap-2.5 transition-all text-left ${
                    active 
                      ? 'bg-indigo-600 text-white font-black shadow-md shadow-indigo-600/15' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-[#1c1d26]/40'
                  }`}
                >
                  <tab.icon size={14} className={active ? 'text-white' : 'text-slate-500'} />
                  {tab.label}
                </button>
              );
            })}
          </div>

        </div>

        {/* RIGHT COLUMN: Active Panel layout (75% width) */}
        <div className="lg:col-span-3">
          
          {/* 1. ORDERS PANEL */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <h3 className="text-sm font-black text-white uppercase tracking-wider mb-2">Order History</h3>
              {loadingOrders ? (
                <div className="flex justify-center py-12">
                  <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : orders.length > 0 ? (
                <div className="space-y-4">
                  {orders.map(order => (
                    <div key={order._id} className="bg-[#12131a] border border-white/5 rounded-3xl p-6 space-y-4">
                      
                      {/* Order header row */}
                      <div className="flex justify-between items-center text-[10px] border-b border-white/5 pb-3">
                        <div className="space-y-0.5">
                          <span className="text-slate-500 font-extrabold uppercase">Transaction ID</span>
                          <p className="text-slate-200 font-mono font-bold">{order.transactionId}</p>
                        </div>
                        <div className="text-right space-y-0.5">
                          <span className="text-slate-500 font-extrabold uppercase">Order Date</span>
                          <p className="text-slate-200">{new Date(order.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>

                      {/* Items loop */}
                      <div className="divide-y divide-white/5">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="py-3 flex justify-between items-center text-xs first:pt-0 last:pb-0">
                            <div>
                              <p className="font-bold text-slate-200">{item.title}</p>
                              <p className="text-[10px] text-slate-500 mt-0.5">Qty: {item.quantity} • Rs. {item.price}</p>
                            </div>
                            
                            <span className={`px-2 py-0.5 text-[9px] font-extrabold rounded-md uppercase tracking-wider ${
                              item.itemStatus === 'Delivered' 
                                ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                                : item.itemStatus === 'Shipped'
                                ? 'bg-blue-500/10 border border-blue-500/20 text-blue-400'
                                : 'bg-amber-500/10 border border-amber-500/20 text-amber-400'
                            }`}>
                              {item.itemStatus}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Totals and Payment summary */}
                      <div className="pt-3 border-t border-white/5 flex justify-between items-center text-xs">
                        <div className="flex gap-2.5">
                          <span className="text-slate-500">Payment Status:</span>
                          <span className={order.paymentStatus === 'Paid' ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                            {order.paymentStatus}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-200 font-black text-sm">Total Paid: Rs. {order.totalAmount}</span>
                        </div>
                      </div>

                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-[#12131a] border border-white/5 p-12 text-center rounded-3xl text-xs text-slate-500">
                  No orders found. Explore our catalog to place your first order.
                </div>
              )}
            </div>
          )}

          {/* 2. ADDRESSES PANEL */}
          {activeTab === 'address' && (
            <div className="space-y-6">
              
              {addressSuccess && (
                <div className="bg-emerald-950/40 border border-emerald-900/30 text-emerald-400 text-xs py-2 px-4 rounded-2xl text-center font-bold">
                  {addressSuccess}
                </div>
              )}

              {/* Address grids */}
              <div className="space-y-3">
                <h3 className="text-sm font-black text-white uppercase tracking-wider pl-1">Saved Addresses</h3>
                {user.addresses && user.addresses.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {user.addresses.map((addr, idx) => (
                      <div key={addr._id} className="bg-[#12131a] border border-white/5 p-5 rounded-3xl flex flex-col justify-between h-36">
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-[9px] bg-slate-900 border border-white/5 text-slate-400 px-2 py-0.5 rounded font-black tracking-wider uppercase">
                              Address #{idx + 1}
                            </span>
                            {addr.isDefault && (
                              <span className="text-[8px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 rounded-md font-bold">
                                DEFAULT
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-bold text-slate-200 mt-1">{addr.street}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">{addr.city}, {addr.state} - {addr.zipCode}</p>
                        </div>
                        
                        <div className="flex justify-end pt-3 border-t border-white/5 mt-2">
                          <button
                            onClick={() => handleDeleteAddress(addr._id)}
                            className="text-[10px] text-rose-500 hover:text-rose-400 font-bold"
                          >
                            Delete Location
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-[#12131a]/40 border border-white/5 p-8 rounded-3xl text-center text-xs text-slate-500">
                    No addresses saved yet. Use the form below to register a shipping address.
                  </div>
                )}
              </div>

              {/* Add Address Form */}
              <form onSubmit={handleAddAddress} className="bg-[#12131a] border border-white/5 p-6 rounded-3xl space-y-4">
                <h3 className="text-xs font-black text-white uppercase tracking-wider border-b border-white/5 pb-2">
                  Create New Address Card
                </h3>
                
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 uppercase font-extrabold pl-1">Street Address</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter street name, house number..."
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:border-indigo-500/50"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 uppercase font-extrabold pl-1">City</label>
                    <input
                      type="text"
                      required
                      placeholder="City"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 uppercase font-extrabold pl-1">State</label>
                    <input
                      type="text"
                      required
                      placeholder="State"
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 uppercase font-extrabold pl-1">Pincode</label>
                    <input
                      type="text"
                      required
                      placeholder="Zip Code"
                      value={zipCode}
                      onChange={(e) => setZipCode(e.target.value)}
                      className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="py-2.5 px-6 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-600/10"
                >
                  Save Address
                </button>
              </form>
            </div>
          )}

          {/* 3. DETAILS UPDATE PANEL */}
          {activeTab === 'details' && (
            <form onSubmit={handleUpdateProfile} className="bg-[#12131a] border border-white/5 p-6 rounded-3xl space-y-4">
              <h3 className="text-sm font-black text-white uppercase tracking-wider border-b border-white/5 pb-2">
                Edit Personal Info
              </h3>
              
              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 uppercase font-extrabold pl-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:border-indigo-500/40"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 uppercase font-extrabold pl-1">Mobile Phone</label>
                <input
                  type="text"
                  placeholder="e.g. +91 9999999999"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:border-indigo-500/40"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 uppercase font-extrabold pl-1">Gender</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:border-indigo-500/40"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 uppercase font-extrabold pl-1">Date of Birth</label>
                  <input
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full bg-[#1c1d26] border border-white/5 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:border-indigo-500/40"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="py-2.5 px-6 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-600/10 mt-2"
              >
                Update Profile Info
              </button>
            </form>
          )}

        </div>

      </div>

    </div>
  );
};

export default Profile;
