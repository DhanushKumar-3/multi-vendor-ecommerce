import React, { useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Pages & Dashboard Views
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/admin/AdminDashboard';
import SellerDashboard from './pages/seller/SellerDashboard';

// Buyer Pages
import Home from './pages/buyer/Home';
import Categories from './pages/buyer/Categories';
import Vibes from './pages/buyer/Vibes';
import Wishlist from './pages/buyer/Wishlist';
import Profile from './pages/buyer/Profile';
import ProductDetail from './pages/buyer/ProductDetail';
import Cart from './pages/buyer/Cart';
import OrderConfirmation from './pages/buyer/OrderConfirmation';
import QuickCommerce from './pages/buyer/QuickCommerce';

// Components
import Navbar from './components/common/Navbar';
import AIShoppingAssistant from './components/iOS/AIShoppingAssistant';

// Protected Route helper
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

// Buyer Storefront Shell (Desktop Web Layout)
const BuyerStorefront = () => {
  const [activeTab, setActiveTab] = useState('home');
  
  // Buyer subpage navigation overlay states
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [viewingCart, setViewingCart] = useState(false);
  const [currentOrder, setCurrentOrder] = useState(null);
  const [viewingQC, setViewingQC] = useState(false);

  // Search parameters shared with Navbar
  const [searchVal, setSearchVal] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const handleCategorySelect = (categoryId) => {
    setActiveTab('home');
    // Clear details/cart states to show category results on home
    setSelectedProductId(null);
    setViewingCart(false);
    setViewingQC(false);
    
    // Auto-select filter category on Home
    // (Home page listens to changes or can be triggered via filter updates)
    setTimeout(() => {
      // Find category select inside filters or let home page handle it directly
      const catSelector = document.getElementById('filter-category');
      if (catSelector) {
        catSelector.value = categoryId;
        catSelector.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }, 200);
  };

  const handleSearchTrigger = (query) => {
    setSearchQuery(query);
    setActiveTab('home');
    setSelectedProductId(null);
    setViewingCart(false);
    setViewingQC(false);
  };

  const renderContent = () => {
    if (currentOrder) {
      return (
        <OrderConfirmation 
          order={currentOrder} 
          onContinue={() => {
            setCurrentOrder(null);
            setViewingCart(false);
            setSelectedProductId(null);
            setViewingQC(false);
            setActiveTab('home');
          }} 
        />
      );
    }

    if (viewingCart) {
      return (
        <Cart 
          onBack={() => setViewingCart(false)} 
          onOrderPlaced={(order) => {
            setViewingCart(false);
            setCurrentOrder(order);
          }}
        />
      );
    }

    if (selectedProductId) {
      return (
        <ProductDetail 
          productId={selectedProductId} 
          onBack={() => setSelectedProductId(null)} 
          onCartClick={() => {
            setSelectedProductId(null);
            setViewingCart(true);
          }}
        />
      );
    }

    if (viewingQC) {
      return (
        <QuickCommerce 
          onBack={() => setViewingQC(false)} 
          onProductClick={(id) => {
            setViewingQC(false);
            setSelectedProductId(id);
          }}
          onCartClick={() => {
            setViewingQC(false);
            setViewingCart(true);
          }}
        />
      );
    }

    switch (activeTab) {
      case 'home':
        return (
          <Home 
            searchQuery={searchQuery}
            setSearchVal={setSearchVal}
            onProductClick={(id) => setSelectedProductId(id)} 
            onCartClick={() => setViewingCart(true)}
            onQCClick={() => setViewingQC(true)}
          />
        );
      case 'categories':
        return <Categories onCategorySelect={handleCategorySelect} />;
      case 'vibes':
        return (
          <Vibes 
            onProductClick={(id) => setSelectedProductId(id)} 
          />
        );
      case 'wishlist':
        return (
          <Wishlist 
            onProductClick={(id) => setSelectedProductId(id)} 
          />
        );
      case 'profile':
        return <Profile />;
      default:
        return <Home onProductClick={(id) => setSelectedProductId(id)} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#090a0f] flex flex-col text-slate-100 font-sans">
      {/* Global Desktop Navigation Bar */}
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onCartClick={() => {
          setSelectedProductId(null);
          setViewingQC(false);
          setViewingCart(true);
        }}
        onSearch={handleSearchTrigger}
        searchVal={searchVal}
        setSearchVal={setSearchVal}
      />

      {/* Main Desktop Container Wrapper */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
        {renderContent()}
      </main>

      {/* Floating AI ChatBot Assistant (collapsible widget in bottom right) */}
      {!currentOrder && (
        <AIShoppingAssistant 
          onProductClick={(id) => {
            setSelectedProductId(id);
            setViewingCart(false);
            setViewingQC(false);
          }} 
        />
      )}
    </div>
  );
};

function App() {
  return (
    <Routes>
      {/* Auth Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected Admin Dashboard Console */}
      <Route 
        path="/admin" 
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        } 
      />

      {/* Protected Merchant Dashboard Console */}
      <Route 
        path="/seller" 
        element={
          <ProtectedRoute allowedRoles={['seller']}>
            <SellerDashboard />
          </ProtectedRoute>
        } 
      />

      {/* Buyer Storefront (Desktop Hub) */}
      <Route path="/" element={<BuyerStorefront />} />

      {/* Fallback Catch-all redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
