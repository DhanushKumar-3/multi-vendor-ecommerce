import React, { useState, useEffect } from 'react';
import { CheckCircle2, Clock, MapPin, Truck, ChevronRight, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

const OrderConfirmation = ({ order, onContinue }) => {
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes in seconds

  const isQuickCommerce = order?.quickCommerce?.isQuickCommerce;

  // Countdown timer for 10-minute express mode
  useEffect(() => {
    if (!isQuickCommerce) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isQuickCommerce]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-slate-950 p-4 flex flex-col justify-between page-transition pb-10">
      
      <div className="space-y-6 pt-8 flex-1 flex flex-col justify-center max-w-md mx-auto w-full">
        {/* Animated Checkmark */}
        <div className="text-center space-y-3">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            className="w-20 h-20 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400 mx-auto shadow-lg shadow-emerald-500/15"
          >
            <CheckCircle2 size={44} className="stroke-[1.5]" />
          </motion.div>
          
          <div className="space-y-1">
            <h1 className="text-2xl font-black text-white tracking-tight">Order Confirmed!</h1>
            <p className="text-xs text-slate-400">Thank you for shopping at AuraStore.</p>
          </div>
        </div>

        {/* Live Countdown Timer for Quick Commerce Mode */}
        {isQuickCommerce && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-amber-500/10 border border-amber-500/20 rounded-3xl p-5 text-center space-y-2 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-3 opacity-10">
              <Clock size={72} />
            </div>
            
            <span className="bg-amber-500 text-slate-950 text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider inline-flex items-center gap-1">
              ⚡ Live Tracker
            </span>
            <h2 className="text-3xl font-black text-white tracking-widest font-mono pt-1">
              {formatTime(timeLeft)}
            </h2>
            <p className="text-[10px] text-amber-300 font-semibold">Arriving in less than 10 minutes!</p>
            <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden mt-2">
              <div 
                className="bg-amber-500 h-full transition-all duration-1000"
                style={{ width: `${(timeLeft / 600) * 100}%` }}
              />
            </div>
          </motion.div>
        )}

        {/* Order Details Card */}
        <div className="bg-[#1c1d26] border border-white/5 rounded-3xl p-5 space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider pl-0.5">Order Invoice</h3>
          
          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Transaction ID</span>
              <span className="font-mono font-bold text-slate-200">{order?.transactionId}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Payment Mode</span>
              <span className="font-bold text-slate-200">{order?.paymentMethod} ({order?.paymentStatus})</span>
            </div>
            {order?.coinsUsed > 0 && (
              <div className="flex justify-between text-amber-400 font-semibold">
                <span>SuperCoins Redeemed</span>
                <span>- Rs. {order.coinsUsed}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-400">
              <span>Loyalty Coins Earned</span>
              <span className="text-amber-400 font-bold flex items-center gap-0.5">🪙 + {order?.coinsEarned}</span>
            </div>
            <div className="flex justify-between text-slate-100 font-bold border-t border-white/5 pt-2.5">
              <span>Amount Paid</span>
              <span className="text-sm font-extrabold text-blue-400">Rs. {order?.totalAmount}</span>
            </div>
          </div>
        </div>

        {/* Shipping Address confirmation */}
        <div className="bg-[#1c1d26] border border-white/5 rounded-3xl p-4 flex gap-3 items-start">
          <MapPin size={18} className="text-slate-500 mt-0.5 flex-shrink-0" />
          <div className="text-xs space-y-1">
            <h4 className="font-bold text-slate-300">Deliver To</h4>
            <p className="text-slate-400 leading-normal">
              {order?.shippingAddress?.street}, {order?.shippingAddress?.city}, {order?.shippingAddress?.state} - {order?.shippingAddress?.zipCode}
            </p>
          </div>
        </div>

      </div>

      {/* Action CTA */}
      <div className="max-w-md mx-auto w-full px-2 mt-6">
        <button
          onClick={onContinue}
          className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-extrabold rounded-2xl flex items-center justify-center gap-1 text-xs shadow-lg shadow-blue-600/10 active:scale-95 transition-all"
        >
          Continue Shopping
          <ChevronRight size={16} />
        </button>
      </div>

    </div>
  );
};

export default OrderConfirmation;
