import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { CartContext } from '../context/CartContext';
import { Link, useLocation } from 'react-router-dom';

const Shop = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const { addToCart } = useContext(CartContext);
    const location = useLocation();

    // Filters
    const [keyword, setKeyword] = useState('');
    const [category, setCategory] = useState('All');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');

    // Update keyword if user searched from Navbar
    useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        const searchParam = queryParams.get('search');
        if (searchParam) {
            setKeyword(searchParam);
        }
    }, [location.search]);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const { data } = await axios.get('http://localhost:5000/api/products/categories/all');
                setCategories(data);
            } catch (error) {
                console.error("Error fetching categories", error);
            }
        };
        fetchCategories();
    }, []);

    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            try {
                let queryString = `?keyword=${keyword}&category=${category}`;
                if (minPrice) queryString += `&minPrice=${minPrice}`;
                if (maxPrice) queryString += `&maxPrice=${maxPrice}`;

                const { data } = await axios.get(`http://localhost:5000/api/products${queryString}`);
                setProducts(data);
                setLoading(false);
            } catch (error) {
                console.error("Error fetching products", error);
                setLoading(false);
            }
        };

        // Debounce to avoid querying on every keystroke
        const timer = setTimeout(() => {
            fetchProducts();
        }, 500);

        return () => clearTimeout(timer);
    }, [keyword, category, minPrice, maxPrice]);

    return (
        <div className="container mx-auto flex flex-col gap-6">
            <h2 className="text-3xl font-bold text-roseEbony text-center">Our Collection</h2>

            {/* Top Bar Filters */}
            <div className="bg-white p-4 rounded-lg shadow-sm border border-roseEbony flex flex-col md:flex-row gap-4 items-center justify-between">
                {/* Search */}
                <div className="flex-1 w-full">
                    <input 
                        type="text" 
                        placeholder="Search products..." 
                        value={keyword} 
                        onChange={(e) => setKeyword(e.target.value)} 
                        className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-roseEbony text-sm"
                    />
                </div>

                {/* Categories */}
                <div className="flex-1 w-full relative">
                    <select 
                        value={category} 
                        onChange={(e) => setCategory(e.target.value)} 
                        className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-roseEbony text-sm appearance-none bg-white font-semibold text-gray-700"
                    >
                        <option value="All">All Categories</option>
                        {categories.map((c, idx) => (
                            <option key={idx} value={c}>{c}</option>
                        ))}
                    </select>
                </div>

                {/* Price Range */}
                <div className="flex-[1.5] w-full flex gap-2 items-center">
                    <span className="text-sm font-bold text-gray-600 whitespace-nowrap">₹ Price:</span>
                    <input 
                        type="number" 
                        placeholder="Min" 
                        value={minPrice} 
                        onChange={(e) => setMinPrice(e.target.value)} 
                        className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-roseEbony text-sm"
                    />
                    <span className="text-gray-400">-</span>
                    <input 
                        type="number" 
                        placeholder="Max" 
                        value={maxPrice} 
                        onChange={(e) => setMaxPrice(e.target.value)} 
                        className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-roseEbony text-sm"
                    />
                </div>
                
                {/* Clear Button */}
                <button 
                    onClick={() => { setKeyword(''); setCategory('All'); setMinPrice(''); setMaxPrice(''); }}
                    className="md:w-auto w-full px-4 bg-gray-200 text-gray-800 py-2 rounded hover:bg-gray-300 transition font-bold text-sm whitespace-nowrap"
                >
                    Clear
                </button>
            </div>

            {/* Products Grid */}
            <div className="w-full">
                {loading ? (
                    <div className="text-center text-lg font-bold text-roseEbony mt-10">Loading fresh styles...</div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {products.length === 0 ? (
                            <div className="col-span-full text-center py-10 bg-white shadow rounded border border-roseEbony">
                                <p className="text-xl text-gray-600">No products match your filters.</p>
                            </div>
                        ) : (
                            products.map((product) => (
                                <div key={product._id} className="bg-white rounded-lg shadow-md overflow-hidden border border-roseEbony flex flex-col transition hover:shadow-xl group">
                                    <Link to={`/product/${product._id}`} className="bg-gray-50 flex items-center justify-center p-2">
                                        <img 
                                            src={product.imageUrl || "https://via.placeholder.com/300"} 
                                            alt={product.name} 
                                            // Using object-contain and setting height so standard sizes do not crop but fit fully inside block.
                                            className="w-full h-56 object-contain group-hover:scale-105 transition duration-300" 
                                        />
                                    </Link>
                                    <div className="p-4 flex flex-col flex-grow">
                                        <Link to={`/product/${product._id}`}>
                                            <h3 className="text-lg font-bold mb-2 text-roseEbony hover:underline line-clamp-1">{product.name}</h3>
                                        </Link>
                                        <p className="text-sm text-gray-600 mb-2 line-clamp-2">{product.description}</p>
                                        <div className="flex items-center gap-1 mb-4 text-xs">
                                            <span className="text-yellow-500 font-bold">★ {product.rating?.toFixed(1) || 0}</span>
                                            <span className="text-gray-500">({product.numReviews} reviews)</span>
                                        </div>
                                        <div className="mt-auto flex justify-between items-center">
                                            <span className="text-xl font-bold">₹{product.price.toFixed(2)}</span>
                                            <button 
                                                onClick={() => addToCart(product)}
                                                className="bg-roseEbony text-cornsilk px-4 py-2 rounded text-sm hover:bg-opacity-90 transition shadow">
                                                Add
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Shop;