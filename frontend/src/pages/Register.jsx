import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, UserCheck } from 'lucide-react';

const Register = () => {
  const { register, user } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user'); // default is user (buyer)
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'seller') navigate('/seller');
      else navigate('/');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await register(name, email, password, role);
    setLoading(false);
    
    if (!res.success) {
      setError(res.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
      {/* Brand logo */}
      <div className="flex items-center gap-2.5 mb-8">
        <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-extrabold shadow-lg shadow-blue-500/20">
          A
        </div>
        <span className="text-xl font-extrabold text-white tracking-wide">AuraStore</span>
      </div>

      {/* Register Card */}
      <div className="w-full max-w-md bg-[#12131a] border border-white/5 rounded-[32px] p-6 shadow-2xl space-y-6">
        <div className="text-center space-y-1">
          <h2 className="text-2xl font-extrabold text-slate-100">Create Account</h2>
          <p className="text-xs text-slate-400">Join AuraStore multi-vendor ecosystem today</p>
        </div>

        {error && (
          <div className="bg-rose-950/40 border border-rose-900/30 p-3 rounded-2xl text-xs text-rose-400 text-center font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] text-slate-500 uppercase font-extrabold tracking-wider pl-1">Full Name</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                <User size={16} />
              </span>
              <input
                type="text"
                required
                placeholder="Rahul Kumar"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#1c1d26] border border-white/5 rounded-2xl pl-11 pr-4 py-3.5 text-xs text-slate-200"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] text-slate-500 uppercase font-extrabold tracking-wider pl-1">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                <Mail size={16} />
              </span>
              <input
                type="email"
                required
                placeholder="example@mail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#1c1d26] border border-white/5 rounded-2xl pl-11 pr-4 py-3.5 text-xs text-slate-200"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] text-slate-500 uppercase font-extrabold tracking-wider pl-1">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                <Lock size={16} />
              </span>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#1c1d26] border border-white/5 rounded-2xl pl-11 pr-4 py-3.5 text-xs text-slate-200"
              />
            </div>
          </div>

          {/* Role selector */}
          <div className="space-y-1.5">
            <label className="text-[10px] text-slate-500 uppercase font-extrabold tracking-wider pl-1">Register As</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('user')}
                className={`py-3.5 rounded-2xl border text-xs font-bold transition-all ${
                  role === 'user'
                    ? 'bg-blue-600/10 border-blue-500 text-blue-400'
                    : 'bg-[#1c1d26] border-white/5 text-slate-400'
                }`}
              >
                Customer / Buyer
              </button>
              <button
                type="button"
                onClick={() => setRole('seller')}
                className={`py-3.5 rounded-2xl border text-xs font-bold transition-all ${
                  role === 'seller'
                    ? 'bg-blue-600/10 border-blue-500 text-blue-400'
                    : 'bg-[#1c1d26] border-white/5 text-slate-400'
                }`}
              >
                Vendor / Seller
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 ios-btn-primary bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-bold flex items-center justify-center transition-all disabled:opacity-50"
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <div className="text-center">
          <p className="text-xs text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-400 hover:underline font-semibold">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
