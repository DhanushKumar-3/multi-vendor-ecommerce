import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, MessageCircle, X, Send, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';

const AIShoppingAssistant = ({ onProductClick }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: "Hey! I am your Aura AI shopping assistant. Ask me anything, like: 'I need running shoes under $150' or 'show me fresh groceries'."
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const parseQuery = (text) => {
    const lowercase = text.toLowerCase();
    let q = '';
    let priceMax = null;

    if (lowercase.includes('shoes') || lowercase.includes('running') || lowercase.includes('nike')) {
      q = 'Nike';
    } else if (lowercase.includes('headphone') || lowercase.includes('sony') || lowercase.includes('sound')) {
      q = 'Sony';
    } else if (lowercase.includes('milk') || lowercase.includes('grocer') || lowercase.includes('avocado') || lowercase.includes('banana')) {
      q = 'Groceries';
    } else if (lowercase.includes('ipad') || lowercase.includes('tablet') || lowercase.includes('apple')) {
      q = 'Apple';
    } else if (lowercase.includes('coffee') || lowercase.includes('nescafe')) {
      q = 'Nestle';
    } else if (lowercase.includes('fitness') || lowercase.includes('dumb') || lowercase.includes('weight')) {
      q = 'Decathlon';
    }

    // Capture "under 150" or "under $50"
    const priceMatch = lowercase.match(/under\s*\$?\s*(\d+)/) || lowercase.match(/below\s*\$?\s*(\d+)/) || lowercase.match(/rs\.?\s*(\d+)/);
    if (priceMatch) {
      priceMax = Number(priceMatch[1]);
    }

    return { q, priceMax };
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userText = input.trim();
    setInput('');
    
    // Add user message
    setMessages(prev => [...prev, { id: Date.now(), sender: 'user', text: userText }]);
    setIsTyping(true);

    // Simulate AI thinking and query executing
    setTimeout(async () => {
      const { q, priceMax } = parseQuery(userText);
      
      try {
        let responseText = '';
        let matchedProducts = [];

        if (q || priceMax) {
          // Hit real database products endpoint with parameters
          const params = {};
          if (q) params.q = q;
          if (priceMax) params.priceMax = priceMax;

          const res = await api.get('/products', { params });
          if (res.data.success && res.data.products.length > 0) {
            matchedProducts = res.data.products.slice(0, 3); // Take top 3
            responseText = `I found ${res.data.products.length} products matching your request${priceMax ? ` under Rs. ${priceMax}` : ''}. Here are the top recommendations:`;
          } else {
            responseText = `I searched our inventory but couldn't find any products matching "${userText}". Try asking for "shoes", "headphones", or "groceries"!`;
          }
        } else {
          // Conversational fallback
          if (userText.toLowerCase().includes('hi') || userText.toLowerCase().includes('hello')) {
            responseText = "Hello! How can I assist you with shopping today? Ask me about products, prices or delivery times!";
          } else {
            responseText = "I can help you search the catalog! Try typing: 'show me fitness gear' or 'I need running shoes under $150'.";
          }
        }

        setMessages(prev => [
          ...prev,
          {
            id: Date.now(),
            sender: 'ai',
            text: responseText,
            products: matchedProducts
          }
        ]);
      } catch (err) {
        setMessages(prev => [
          ...prev,
          {
            id: Date.now(),
            sender: 'ai',
            text: "Oops, I encountered an issue querying the catalog. Please try again!"
          }
        ]);
      } finally {
        setIsTyping(false);
      }
    }, 1200);
  };

  return (
    <>
      {/* Floating Action Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(true)}
        className="fixed right-6 bottom-8 z-40 w-14 h-14 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-full flex items-center justify-center text-white shadow-lg shadow-indigo-600/30 border border-white/10"
      >
        <Sparkles size={24} className="animate-pulse" />
      </motion.button>

      {/* Chat Bottom Sheet Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/60 z-50 backdrop-blur-xs"
            />

            {/* Chat Box */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="fixed bottom-0 right-0 left-0 md:left-auto md:right-6 md:w-96 md:bottom-6 md:rounded-3xl bg-[#12131a] rounded-t-[32px] border border-white/10 z-50 flex flex-col h-[75vh] md:h-[550px] shadow-2xl overflow-hidden"
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-blue-600/20 to-indigo-600/20 px-4 py-4 flex items-center justify-between border-b border-white/5">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-xs shadow-md">
                    AI
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-100">Aura AI Agent</h3>
                    <p className="text-[10px] text-slate-400">Online • Shopping Assistant</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 hover:bg-white/5 rounded-full text-slate-400 hover:text-white transition-all"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Chat Messages Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs ${
                        msg.sender === 'user'
                          ? 'bg-blue-600 text-white rounded-tr-none'
                          : 'bg-[#1c1d26] text-slate-200 border border-white/5 rounded-tl-none'
                      }`}
                    >
                      {msg.text}
                    </div>

                    {/* Rendering Clickable Product recommendations inside the chat bubble */}
                    {msg.products && msg.products.length > 0 && (
                      <div className="w-full mt-2 space-y-2">
                        {msg.products.map(prod => (
                          <div
                            key={prod._id}
                            onClick={() => {
                              onProductClick(prod._id);
                              setIsOpen(false);
                            }}
                            className="bg-[#1c1d26] border border-white/5 p-2 rounded-xl flex items-center gap-2.5 hover:border-blue-500/50 cursor-pointer transition-all active:scale-[0.98]"
                          >
                            <img
                              src={prod.images?.[0]}
                              alt={prod.title}
                              className="w-10 h-10 rounded-lg object-cover bg-slate-900"
                            />
                            <div className="flex-1 min-w-0">
                              <h4 className="text-[11px] font-bold text-slate-200 truncate">{prod.title}</h4>
                              <p className="text-[10px] text-slate-400">{prod.brand} • Rs. {prod.price}</p>
                            </div>
                            <div className="text-[10px] text-blue-400 font-bold flex items-center gap-0.5">
                              View
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {isTyping && (
                  <div className="flex items-center gap-1 bg-[#1c1d26] p-3 rounded-2xl rounded-tl-none w-16 border border-white/5">
                    <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input Footer */}
              <form onSubmit={handleSend} className="border-t border-white/5 p-3 flex gap-2">
                <input
                  type="text"
                  placeholder="Type a product search query..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200"
                />
                <button
                  type="submit"
                  className="w-10 h-10 bg-blue-600 hover:bg-blue-500 rounded-xl flex items-center justify-center text-white shadow-md transition-all active:scale-95"
                >
                  <Send size={15} />
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIShoppingAssistant;
