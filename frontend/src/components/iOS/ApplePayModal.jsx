import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CreditCard, QrCode, Truck, Check, HelpCircle } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const ApplePayModal = ({ isOpen, onClose, onOrderPlaced }) => {
  const { cartItems, useCoins, setUseCoins, getSubtotal, getCODFee, getCoinsToUse, getTotal, clearCart } = useCart();
  const { user, refreshProfile } = useAuth();
  
  const [paymentMethod, setPaymentMethod] = useState('CARD');
  const [addressIndex, setAddressIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Card details state
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  if (!isOpen || cartItems.length === 0) return null;

  const selectedAddress = user?.addresses?.[addressIndex] || {
    street: 'Enter address in profile',
    city: 'City',
    state: 'State',
    zipCode: '000000'
  };

  const subtotal = getSubtotal();
  const codFee = getCODFee(paymentMethod);
  const coinDeduction = getCoinsToUse(user?.coinBalance || 0, paymentMethod);
  const totalAmount = getTotal(user?.coinBalance || 0, paymentMethod);

  // Determine if all items are quick commerce eligible
  const isQcEligible = cartItems.every(i => i.quickCommerceEligible);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (user?.addresses?.length === 0) {
      alert('Please add a shipping address in your profile first');
      return;
    }

    if (paymentMethod === 'CARD' && (!cardNumber || !cardName || !cardExpiry || !cardCvv)) {
      alert('Please fill out all card details');
      return;
    }

    setIsSubmitting(true);

    try {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 2000));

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
        // Clear cart locally
        clearCart();
        // Refresh coins balance
        await refreshProfile();
        // Trigger success callback
        onOrderPlaced(res.data.order);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error processing checkout');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end justify-center">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs"
        />

        {/* Payment sheet */}
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 220 }}
          className="w-full max-w-md bg-[#12131a] rounded-t-[32px] border-t border-white/10 p-6 z-10 flex flex-col max-h-[92vh] overflow-y-auto"
        >
          {/* Top drag bar */}
          <div className="w-12 h-1 bg-slate-700 rounded-full mx-auto mb-4" />

          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-white/5">
            <div className="flex items-center gap-2">
              <span className="text-xl"></span>
              <h2 className="text-lg font-bold text-slate-100">Pay</h2>
            </div>
            <button 
              onClick={onClose}
              className="p-1.5 bg-slate-800 rounded-full text-slate-400 hover:text-slate-200"
            >
              <X size={16} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 mt-4">
            
            {/* Delivery address selection */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-slate-500 uppercase font-extrabold tracking-wider">Shipping Address</label>
              {user?.addresses && user.addresses.length > 0 ? (
                <div className="bg-[#1c1d26] p-3 rounded-2xl border border-white/5">
                  <select 
                    value={addressIndex}
                    onChange={(e) => setAddressIndex(Number(e.target.value))}
                    className="w-full bg-transparent text-slate-200 text-sm font-semibold border-none cursor-pointer"
                  >
                    {user.addresses.map((addr, idx) => (
                      <option key={addr._id} value={idx} className="bg-[#1c1d26] text-slate-200">
                        {addr.street}, {addr.city}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-slate-400 mt-1 pl-1">
                    {selectedAddress.street}, {selectedAddress.city}, {selectedAddress.state} - {selectedAddress.zipCode}
                  </p>
                </div>
              ) : (
                <div className="bg-rose-950/20 border border-rose-900/30 p-4 rounded-2xl text-center text-xs text-rose-400">
                  No address found! Add one in the Profile tab first.
                </div>
              )}
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-2">
              <label className="text-[10px] text-slate-500 uppercase font-extrabold tracking-wider">Payment Method</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'CARD', label: 'Card', icon: CreditCard },
                  { id: 'UPI', label: 'UPI / QR', icon: QrCode },
                  { id: 'COD', label: 'COD', icon: Truck }
                ].map((pm) => {
                  const Icon = pm.icon;
                  const selected = paymentMethod === pm.id;
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id)}
                      className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border transition-all ${
                        selected
                          ? 'bg-blue-600/10 border-blue-500 text-blue-400 font-bold'
                          : 'bg-[#1c1d26] border-white/5 text-slate-400'
                      }`}
                    >
                      <Icon size={18} className="mb-1" />
                      <span className="text-[11px]">{pm.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SuperCoins loyalty panel */}
            {user?.coinBalance > 0 && (
              <div className="bg-amber-500/10 border border-amber-500/20 p-3.5 rounded-2xl flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-amber-300">Use SuperCoins</span>
                  <span className="text-[10px] text-slate-400">Available: {user.coinBalance} coins (1 coin = Rs. 1)</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={useCoins} 
                    onChange={() => setUseCoins(!useCoins)} 
                    className="sr-only peer" 
                  />
                  <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-300 after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500"></div>
                </label>
              </div>
            )}

            {/* Dynamic inputs based on paymentMethod */}
            {paymentMethod === 'CARD' && (
              <div className="bg-[#1c1d26] p-4 rounded-2xl border border-white/5 space-y-3">
                <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5 mb-1">
                  <CreditCard size={14} className="text-slate-400" />
                  Credit / Debit Card Details
                </h4>
                <div className="space-y-2">
                  <input
                    type="text"
                    required
                    placeholder="Card Number (XXXX XXXX XXXX XXXX)"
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
                      className="bg-[#12131a] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200 text-center"
                    />
                    <input
                      type="password"
                      required
                      placeholder="CVV"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                      maxLength="3"
                      className="bg-[#12131a] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-200 text-center"
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'UPI' && (
              <div className="bg-[#1c1d26] p-4 rounded-2xl border border-white/5 flex flex-col items-center text-center space-y-3">
                <h4 className="text-xs font-bold text-slate-300">Scan QR Code to Pay</h4>
                <div className="p-2 bg-white rounded-xl">
                  <img 
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=upi://pay?pa=multivendor@merchant%26pn=AuraStore%26am=${totalAmount}%26cu=INR`} 
                    alt="UPI QR Code" 
                    className="w-32 h-32"
                  />
                </div>
                <div className="text-[10px] text-slate-400 max-w-[200px]">
                  Scans automatically verify. Or open app to request checkout.
                </div>
                <button
                  type="button"
                  onClick={() => alert('Simulated redirection to Google Pay / PhonePe...')}
                  className="px-3.5 py-1.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-xl text-xs font-semibold hover:bg-blue-500/20 transition-all"
                >
                  Pay via UPI App Link
                </button>
              </div>
            )}

            {paymentMethod === 'COD' && (
              <div className="bg-[#1c1d26] p-4 rounded-2xl border border-white/5 text-center space-y-2">
                <Truck size={28} className="text-slate-400 mx-auto" />
                <h4 className="text-xs font-bold text-slate-300">Cash on Delivery Selected</h4>
                <p className="text-[10px] text-slate-400 max-w-[220px] mx-auto">
                  {subtotal < 400 
                    ? 'Extra Rs. 50 delivery fee applies because total items cost is less than Rs. 400.'
                    : 'Free delivery applied! Pay total amount in cash upon package arrival.'}
                </p>
              </div>
            )}

            {/* Price Calculations */}
            <div className="bg-[#1c1d26] p-4 rounded-2xl border border-white/5 space-y-2 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal</span>
                <span>Rs. {subtotal}</span>
              </div>
              
              {codFee > 0 && (
                <div className="flex justify-between text-rose-400">
                  <span>COD Handling Charge</span>
                  <span>+ Rs. {codFee}</span>
                </div>
              )}

              {coinDeduction > 0 && (
                <div className="flex justify-between text-amber-400 font-semibold">
                  <span>Coins Redeemed</span>
                  <span>- Rs. {coinDeduction}</span>
                </div>
              )}

              <div className="flex justify-between text-slate-100 font-extrabold text-sm pt-2 border-t border-white/5">
                <span>Total Amount</span>
                <span>Rs. {totalAmount}</span>
              </div>

              {/* Quick commerce badge confirmation */}
              {isQcEligible && (
                <div className="text-[9px] text-emerald-400 font-bold bg-emerald-950/20 border border-emerald-900/30 py-1.5 px-2 rounded-lg text-center mt-2">
                  ⚡ 10-Minute Grocery Quick Delivery eligible
                </div>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting || user?.addresses?.length === 0}
              className="w-full py-4 ios-btn-primary bg-blue-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-blue-500 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing Payment...
                </>
              ) : (
                <>
                  <Check size={16} />
                  Authorize Payment (Rs. {totalAmount})
                </>
              )}
            </button>

          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ApplePayModal;
