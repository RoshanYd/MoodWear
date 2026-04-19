import React, { useContext, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Login from './pages/Login';
import Register from './pages/Register';
import Shop from './pages/Shop';
import Cart from './pages/Cart';
import AdminDashboard from './pages/AdminDashboard';
import ProductDetails from './pages/ProductDetails';
import Success from './pages/Success';
import { CartContext } from './context/CartContext';

// Navigation Component to handle routing
const Navigation = () => {
  const { cartItems } = useContext(CartContext);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  
  const userInfo = localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo')) : null;

  const logoutHandler = () => {
    localStorage.removeItem('userInfo');
    toast.info('Logged out successfully');
    setTimeout(() => {
      window.location.href = '/login';
    }, 1000);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  return (
    <header className="p-4 shadow-md bg-roseEbony text-cornsilk flex flex-wrap justify-between items-center gap-4">
      <h1 className="text-2xl font-bold tracking-wider"><Link to="/">Moodwear</Link></h1>
      
      {/* Search Bar */}
      <form onSubmit={handleSearch} className="flex-1 max-w-sm mx-auto flex items-center bg-white rounded-full overflow-hidden px-3 py-1 border focus-within:ring-2 ring-yellow-400">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input 
          type="text" 
          placeholder="Search products..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-transparent text-roseEbony text-sm px-2 py-1 focus:outline-none"
        />
        <button type="submit" className="hidden">Search</button>
      </form>

      <nav>
        <ul className="flex space-x-6 items-center text-sm sm:text-base">
           <li><Link to="/" className="hover:underline">Home</Link></li>
           <li><Link to="/shop" className="hover:underline">Shop</Link></li>
           <li>
            <Link to="/cart" className="hover:underline relative">
              Cart 
              {cartItems.length > 0 && (
                <span className="absolute -top-2 -right-3 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {cartItems.length}
                </span>
              )}
            </Link>
           </li>
           {userInfo?.isAdmin && (
             <li><Link to="/admin" className="hover:underline text-yellow-300">Admin</Link></li>
           )}
           {userInfo ? (
             <li className="flex items-center space-x-4">
               <button onClick={logoutHandler} className="px-3 py-1 border border-cornsilk rounded hover:bg-red-500 hover:text-white transition">Logout</button>
             </li>
           ) : (
             <li><Link to="/login" className="px-3 py-1 border border-cornsilk rounded hover:bg-cornsilk hover:text-roseEbony transition">Login</Link></li>
           )}
        </ul>
      </nav>
    </header>
  );
};

function App() {
  return (
    <Router>
      <ToastContainer position="top-right" autoClose={2000} hideProgressBar={false} newestOnTop closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover theme="light" />
      <div className="min-h-screen bg-cornsilk text-roseEbony font-sans flex flex-col">
        <Navigation />
        <main className="p-8 flex-grow">
          <Routes>
            <Route path="/" element={<div className="text-center mt-20"><h2 className="text-5xl font-bold mb-4">Express Your Mood.</h2><p className="text-xl mb-8">Wear your vibe with our curated collections.</p><Link to="/shop" className="bg-roseEbony text-cornsilk px-8 py-3 rounded-full text-lg hover:bg-opacity-90 transition">Shop Now</Link></div>} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/success" element={<Success />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Routes>
          </main>
        <footer className="text-center p-4 bg-roseEbony text-cornsilk text-sm">
          &copy; {new Date().getFullYear()} Moodwear. All rights reserved.
        </footer>
      </div>
    </Router>
  );
}

export default App;
