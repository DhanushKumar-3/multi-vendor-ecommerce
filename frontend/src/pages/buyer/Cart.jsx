import React, { useState, useEffect } from 'react';
import { Minus, Plus, Trash2, ArrowLeft, CreditCard, ArrowRight, Coins, Truck, QrCode, CheckCircle, Check } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const Cart = ({ onBack, onOrderPlaced }) => {
  const { user, refreshProfile, updateProfile } = useAuth();
  const { 
    cartItems, 
    updateQuantity, 
    removeFromCart, 
    useCoins, 
    setUseCoins, 
    getSubtotal, 
    getCODFee, 
    getCoinsToUse, 
    getTotal, 
    clearCart 
  } = useCart();

  const [paymentMethod, setPaymentMethod] = useState('CARD');
  const [addressIndex, setAddressIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Address creation form (fallback inline)
  const [showAddAddr, setShowAddAddr] = useState(false);
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');

  // Card details inputs
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const subtotal = getSubtotal();
  const codFee = getCODFee(paymentMethod);
  const coinDeduction = getCoinsToUse(user?.coinBalance || 0, paymentMethod);
  const totalAmount = getTotal(user?.coinBalance || 0, paymentMethod);

  // Quick commerce check
  const isQcEligible = cartItems.every(i => i.quickCommerceEligible);

  const selectedAddress = user?.addresses?.[addressIndex] || null;

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!street || !city || !state || !zipCode) {
      alert('Please fill out all address fields');
      return;
    }
    try {
      const newAddress = { street, city, state, zipCode, country: 'India', isDefault: true };
      const currentAddresses = user.addresses || [];
      const res = await updateProfile({
        addresses: [...currentAddresses, newAddress]
      });
      if (res.success) {
        alert('Address added!');
        setStreet('');
        setCity('');
        setState('');
        setZipCode('');
        setShowAddAddr(false);
        await refreshProfile();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('Please log in to check out');
      return;
    }

    if (!selectedAddress) {
      alert('Please add and select a shipping address first');
      return;
    }

    if (paymentMethod === 'CARD' && (!cardNumber || !cardName || !cardExpiry || !cardCvv)) {
      alert('Please fill out card credential fields');
      return;
    }

    setIsSubmitting(true);
    try {
      // simulated loading
      await new Promise(resolve => setTimeout(resolve, 1500));

      const payload = {
        items: cartItems.map(item => ({
          productId: item.productId,
          quantity: item.quantity
        })),
        shippingAddress: {
          street: selectedAddress.street,
          city: selectedAddress.city,
          state: selectedAddress.state,
          zipCode: selectedAddress.zipCode,
          country: selectedAddress.country || 'India'
        },
        paymentMethod,
        coinsUsed: coinDeduction,
        quickCommerce: isQcEligible
      };

      const res = await api.post('/orders/checkout', payload);
      if (res.data.success) {
        clearCart();
        await refreshProfile();
        onOrderPlaced(res.data.order);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error processing checkout');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 page-transition pb-20">
      
      {/* Header back tracker */}
      <div className="flex items-center gap-4 py-2 border-b border-white/5">
        <button 
          onClick={onBack}
          className="flex items-center gap-1.5 py-2 px-4 bg-[#12131a] hover:bg-[#1c1d26] border border-white/5 rounded-xl text-xs font-bold text-slate-300 transition-colors"
        >
          <ArrowLeft size={14} />
          Back to Store
        </button>
        <span className="text-slate-600 text-xs">/</span>
        <span className="text-slate-300 text-xs font-bold">Shopping Bag</span>
      </div>

      {cartItems.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* LEFT 2 COLUMNS (65% width): Shopping Bag items + Shipping address */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Bag items list */}
            <div className="bg-[#12131a] border border-white/5 p-6 rounded-3xl space-y-4">
              <h3 className="text-sm font-black text-white uppercase tracking-wider border-b border-white/5 pb-2">
                Items in Shopping Bag ({cartItems.length})
              </h3>
              
              <div className="divide-y divide-white/5">
                {cartItems.map((item) => (
                  <div key={item.productId} className="py-4 flex gap-4 first:pt-0 last:pb-0">
                    <img src={item.image} className="w-20 h-20 rounded-2xl object-cover bg-slate-900 flex-shrink-0" />
                    
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start gap-4">
                          <h4 className="text-xs font-bold text-slate-200 truncate">{item.title}</h4>
                          <span className="text-xs font-extrabold text-white">Rs. {item.price * item.quantity}</span>
                        </div>
                        <p className="text-[10px] text-slate-500 mt-0.5">Rs. {item.price} each</p>
                        {item.quickCommerceEligible && (
                          <span className="inline-block bg-amber-500/10 text-amber-400 text-[8px] font-black px-2 py-0.5 rounded-md mt-1.5">
                            ⚡ EXPRESS: 10 MINS
                          </span>
                        )}
                      </div>

                      <div className="flex justify-between items-center mt-2">
                        {/* Modifiers */}
                        <div className="flex items-center bg-[#1c1d26] rounded-lg border border-white/5 px-2.5 py-1 gap-3.5">
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                            className="text-slate-400 hover:text-white p-0.5"
                          >
                            <Minus size={11} />
                          </button>
                          <span className="text-xs font-bold text-slate-200">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                            className="text-slate-400 hover:text-white p-0.5"
                          >
                            <Plus size={11} />
                          </button>
                        </div>

                        {/* Trash */}
                        <button
                          onClick={() => removeFromCart(item.productId)}
                          className="text-slate-500 hover:text-rose-400 p-1.5 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping Address panel */}
            <div className="bg-[#12131a] border border-white/5 p-6 rounded-3xl space-y-4">
              <div className="flex justify-between items-center border-b border-white/5 pb-2">
                <h3 className="text-xs font-black text-white uppercase tracking-wider">
                  Shipping Destination
                </h3>
                <button
                  onClick={() => setShowAddAddr(!showAddAddr)}
                  className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold"
                >
                  {showAddAddr ? 'Select Address' : 'Add New Address'}
                </button>
              </div>

              {showAddAddr ? (
                <form onSubmit={handleAddAddress} className="space-y-3 p-4 bg-[#1c1d26] rounded-2xl border border-white/5">
                  <h4 className="text-[10px] text-slate-400 font-bold uppercase">Add Shipping Details</h4>
                  
                  <div className="space-y-1">
                    <input
                      type="text"
                      required
                      placeholder="Street Address"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      className="w-full bg-[#12131a] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      required
                      placeholder="City"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="bg-[#12131a] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200"
                    />
                    <input
                      type="text"
                      required
                      placeholder="State"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="bg-[#12131a] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Pincode"
                      value={zipCode}
                      onChange={(e) => setZipCode(e.target.value)}
                      className="bg-[#12131a] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200"
                    />
                  </div>

                  <button
                    type="submit"
                    className="py-2 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all"
                  >
                    Save Address
                  </button>
                </form>
              ) : user?.addresses && user.addresses.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {user.addresses.map((addr, idx) => (
                    <div 
                      key={addr._id}
                      onClick={() => setAddressIndex(idx)}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                        addressIndex === idx 
                          ? 'bg-indigo-600/10 border-indigo-500 text-indigo-300 font-bold' 
                          : 'bg-[#1c1d26]/40 border-white/5 text-slate-400 hover:border-white/10'
                      }`}
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[10px] bg-slate-900 border border-white/5 text-slate-300 px-2 py-0.5 rounded uppercase font-black tracking-wider">
                          Address #{idx + 1}
                        </span>
                        {addressIndex === idx && <span className="text-xs">✓</span>}
                      </div>
                      <p className="text-xs text-slate-200 leading-normal">{addr.street}</p>
                      <p className="text-[10px] text-slate-500 font-semibold">{addr.city}, {addr.state} - {addr.zipCode}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-rose-950/20 border border-rose-900/30 p-6 rounded-2xl text-center text-xs text-rose-400 space-y-2">
                  <p>No address found! Please create one to complete checkout.</p>
                  <button 
                    onClick={() => setShowAddAddr(true)}
                    className="py-1.5 px-4 bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-bold"
                  >
                    Create Address Info
                  </button>
                </div>
              )}
            </div>

          </div>

          {/* RIGHT COLUMN (35% width): Order Summary + Payments */}
          <div className="space-y-6">
            
            {/* Calculations summary */}
            <div className="bg-[#12131a] border border-white/5 p-6 rounded-3xl space-y-4">
              <h3 className="text-xs font-black text-white uppercase tracking-wider border-b border-white/5 pb-2">
                Order Summary
              </h3>

              <div className="space-y-2.5 text-xs text-slate-400">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-bold text-slate-200">Rs. {subtotal}</span>
                </div>
                {codFee > 0 && (
                  <div className="flex justify-between text-rose-400">
                    <span>COD Fee (Order &lt; 400)</span>
                    <span className="font-bold">+ Rs. {codFee}</span>
                  </div>
                )}
                
                {/* SuperCoins loyalty selector */}
                {user && user.coinBalance > 0 && (
                  <div className="bg-amber-500/5 border border-amber-500/10 p-3 rounded-xl flex items-center justify-between mt-3 mb-2">
                    <div className="flex items-center gap-2">
                      <Coins size={14} className="text-amber-400" />
                      <div>
                        <p className="text-[10px] font-black text-amber-300">Apply SuperCoins</p>
                        <p className="text-[8px] text-slate-500">Balance: {user.coinBalance}</p>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={useCoins}
                      onChange={() => setUseCoins(!useCoins)}
                      className="w-4 h-4 rounded text-indigo-600 bg-slate-900 border-slate-800"
                    />
                  </div>
                )}

                {useCoins && coinDeduction > 0 && (
                  <div className="flex justify-between text-amber-400 font-bold">
                    <span>Coins Deduction</span>
                    <span>- Rs. {coinDeduction}</span>
                  </div>
                )}

                <div className="flex justify-between text-sm font-extrabold text-white pt-2.5 border-t border-white/5">
                  <span>Order Total</span>
                  <span>Rs. {totalAmount}</span>
                </div>

                {isQcEligible && (
                  <div className="bg-emerald-950/20 border border-emerald-900/30 text-emerald-400 text-[9px] font-black py-1.5 px-3 rounded-xl text-center mt-2.5">
                    ⚡ AuraMinutes Delivery Eligible (10-minute dispatch)
                  </div>
                )}
              </div>
            </div>

            {/* Payments method and card parameters */}
            <form onSubmit={handleCheckoutSubmit} className="bg-[#12131a] border border-white/5 p-6 rounded-3xl space-y-4">
              <h3 className="text-xs font-black text-white uppercase tracking-wider border-b border-white/5 pb-2">
                Payment Selection
              </h3>

              {/* Payment selector grids */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'CARD', label: 'Card', icon: CreditCard },
                  { id: 'UPI', label: 'UPI QR', icon: QrCode },
                  { id: 'COD', label: 'COD', icon: Truck }
                ].map((pm) => {
                  const Icon = pm.icon;
                  const selected = paymentMethod === pm.id;
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id)}
                      className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all ${
                        selected
                          ? 'bg-indigo-600/10 border-indigo-500 text-indigo-300 font-bold'
                          : 'bg-[#1c1d26]/40 border-white/5 text-slate-500'
                      }`}
                    >
                      <Icon size={16} className="mb-1" />
                      <span className="text-[10px]">{pm.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Method panel details */}
              {paymentMethod === 'CARD' && (
                <div className="space-y-2 p-3 bg-[#1c1d26]/30 border border-white/5 rounded-2xl">
                  <span className="text-[9px] text-slate-500 font-bold uppercase block mb-1">Card Credentials</span>
                  <input
                    type="text"
                    required
                    placeholder="Card Number"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim())}
                    maxLength="19"
                    className="w-full bg-[#12131a] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Name on Card"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    className="w-full bg-[#12131a] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      placeholder="MM/YY"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      maxLength="5"
                      className="bg-[#12131a] border border-white/5 rounded-xl px-2 py-2 text-xs text-slate-200 text-center"
                    />
                    <input
                      type="password"
                      required
                      placeholder="CVV"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                      maxLength="3"
                      className="bg-[#12131a] border border-white/5 rounded-xl px-2 py-2 text-xs text-slate-200 text-center"
                    />
                  </div>
                </div>
              )}

              {paymentMethod === 'UPI' && (
                <div className="p-4 bg-[#1c1d26]/30 border border-white/5 rounded-2xl flex flex-col items-center text-center space-y-2.5">
                  <div className="p-1.5 bg-white rounded-lg">
                    <img 
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=upi://pay?pa=multivendor@merchant%26pn=AuraStore%26am=${totalAmount}%26cu=INR`} 
                      alt="UPI QR Code" 
                      className="w-24 h-24"
                    />
                  </div>
                  <p className="text-[9px] text-slate-400 max-w-[180px] leading-tight">
                    Scan to pay via BHIM, Google Pay, or Paytm. Redirection simulates verification.
                  </p>
                </div>
              )}

              {paymentMethod === 'COD' && (
                <div className="p-4 bg-[#1c1d26]/30 border border-white/5 rounded-2xl text-center space-y-1">
                  <p className="text-xs font-bold text-slate-300">Cash On Delivery</p>
                  <p className="text-[9px] text-slate-500 leading-normal max-w-[200px] mx-auto">
                    A Rs. 50 processing charge is added for COD orders under Rs. 400.
                  </p>
                </div>
              )}

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={isSubmitting || !selectedAddress}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-black rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-600/10 active:scale-[0.98] transition-all"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Processing Payment...
                  </>
                ) : (
                  <>
                    <Check size={14} />
                    Place Order (Rs. {totalAmount})
                  </>
                )}
              </button>

            </form>

          </div>

        </div>
      ) : (
        <div className="bg-[#12131a] border border-white/5 rounded-3xl p-12 text-center space-y-4 max-w-md mx-auto">
          <span className="text-4xl block">🛒</span>
          <h2 className="text-base font-bold text-slate-300">Your bag is empty</h2>
          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            Fill your cart with electronics, fitness gear, fashion items, or express groceries.
          </p>
          <button
            onClick={onBack}
            className="py-2.5 px-6 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-600/15"
          >
            Go Shopping
          </button>
        </div>
      )}

    </div>
  );
};

export default Cart;
