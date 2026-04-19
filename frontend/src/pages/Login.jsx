import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminCode, setAdminCode] = useState('');
  const [showAdminCode, setShowAdminCode] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const submitHandler = async (e) => {
    e.preventDefault();
    try {
      const config = { headers: { 'Content-Type': 'application/json' } };
      const { data } = await axios.post('http://localhost:5000/api/auth/login', { email, password, adminCode: showAdminCode ? adminCode : undefined }, config);
      localStorage.setItem('userInfo', JSON.stringify(data));
      toast.success(data.isAdmin ? 'Admin Login successful!' : 'Login successful!');
      setTimeout(() => {
        window.location.href = '/'; // Using href to reload so App.jsx reads new localStorage
      }, 1000);
    } catch (err) {
      toast.error(err.response && err.response.data.message ? err.response.data.message : err.message);
      setError(err.response && err.response.data.message ? err.response.data.message : err.message);
    }
  };

  return (
    <div className="flex justify-center items-center h-full mt-10">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md border border-roseEbony">
        <h2 className="text-2xl font-bold mb-6 text-center text-roseEbony">Sign In</h2>
        {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}
        <form onSubmit={submitHandler}>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Email Address</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-2 border border-gray-300 rounded" required />
          </div>
          <div className="mb-6">
            <label className="block text-gray-700 mb-2">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full p-2 border border-gray-300 rounded" required />
          </div>

          <div className="mb-6 flex items-center">
            <input type="checkbox" id="adminToggle" checked={showAdminCode} onChange={() => setShowAdminCode(!showAdminCode)} className="mr-2" />
            <label htmlFor="adminToggle" className="text-gray-700 text-sm cursor-pointer">Login as Administrator</label>
          </div>

          {showAdminCode && (
            <div className="mb-6">
              <label className="block text-gray-700 mb-2 font-bold flex justify-between">
                <span>Secure Admin ID Pass</span>
              </label>
              <input type="password" value={adminCode} onChange={(e) => setAdminCode(e.target.value)} className="w-full p-2 border border-roseEbony rounded focus:outline-none focus:ring-2 focus:ring-roseEbony bg-yellow-50" placeholder="Enter Admin Secret Pass" required={showAdminCode} />
              <p className="text-xs text-gray-500 mt-1">Leave empty and uncheck if you are a normal user.</p>
            </div>
          )}

          <button type="submit" className="w-full bg-roseEbony text-cornsilk py-2 rounded hover:bg-opacity-90">{showAdminCode ? 'Secure Admin Login' : 'Sign In'}</button>
        </form>
        <p className="mt-4 text-center">
          New Customer? <Link to="/register" className="text-roseEbony underline">Register</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;