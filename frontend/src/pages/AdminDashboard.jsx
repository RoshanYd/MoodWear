import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const AdminDashboard = () => {
    const [products, setProducts] = useState([]);
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [additionalImages, setAdditionalImages] = useState('');
    const [stock, setStock] = useState('');

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const { data } = await axios.get('http://localhost:5000/api/products');
            setProducts(data);
        } catch (error) {
            console.error('Error fetching generic products for admin', error);
        }
    };

    const addProductHandler = async (e) => {
        e.preventDefault();
        
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (!userInfo || !userInfo.token) {
            toast.error('Not logged in as Admin!');
            return;
        }

        try {
            const config = {
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${userInfo.token}`,
                },
            };

            await axios.post('http://localhost:5000/api/products', {
                name, price, description, category, imageUrl, additionalImages, stock
            }, config);
            
            toast.success('Product Added Successfully');
            fetchProducts(); // Refresh list
            
            // clear fields
            setName(''); setPrice(''); setDescription('');
            setCategory(''); setImageUrl(''); setAdditionalImages(''); setStock('');
        } catch (error) {
            toast.error('Failed to add product. You might not be an Admin.');
            console.error(error);
        }
    };

    return (
        <div className="container mx-auto p-4">
            <h2 className="text-3xl font-bold mb-6 text-roseEbony text-center">Admin Dashboard</h2>
            
            <div className="bg-white p-6 rounded shadow border border-roseEbony border-opacity-50 mb-10 max-w-2xl mx-auto">
                <h3 className="text-xl font-bold mb-4 border-b pb-2">Add New Product</h3>
                <form onSubmit={addProductHandler} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold mb-1">Product Name</label>
                            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="w-full border rounded p-2" />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold mb-1">Price (₹)</label>
                            <input type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} required className="w-full border rounded p-2" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-1">Description</label>
                        <textarea value={description} onChange={(e) => setDescription(e.target.value)} required className="w-full border rounded p-2"></textarea>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold mb-1">Category</label>
                            <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} required className="w-full border rounded p-2" />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold mb-1">Stock Count</label>
                            <input type="number" value={stock} onChange={(e) => setStock(e.target.value)} required className="w-full border rounded p-2" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-1">Cover Image URL</label>
                        <input type="text" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} required className="w-full border rounded p-2" />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-1">Additional Angles (Optional)</label>
                        <textarea value={additionalImages} onChange={(e) => setAdditionalImages(e.target.value)} placeholder="Comma separated URLs for different angles" className="w-full border rounded p-2 text-sm"></textarea>
                    </div>
                    <button type="submit" className="w-full bg-roseEbony text-cornsilk px-4 py-2 mt-4 rounded font-bold hover:bg-opacity-90 transition">
                        Add Product
                    </button>
                </form>
            </div>
            
            <div className="bg-white p-6 rounded shadow border border-roseEbony border-opacity-50 max-w-4xl mx-auto">
                <h3 className="text-xl font-bold mb-4 border-b pb-2">Existing Inventory</h3>
                {products.length === 0 ? <p>No products exist yet.</p> : (
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-100">
                                <th className="p-2 border">Name</th>
                                <th className="p-2 border">Price</th>
                                <th className="p-2 border">Category</th>
                                <th className="p-2 border">Stock</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map(p => (
                                <tr key={p._id} className="border-b">
                                    <td className="p-2 border">{p.name}</td>
                                    <td className="p-2 border">₹{p.price}</td>
                                    <td className="p-2 border">{p.category}</td>
                                    <td className="p-2 border">{p.stock}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;