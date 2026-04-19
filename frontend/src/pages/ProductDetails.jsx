import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { CartContext } from '../context/CartContext';

const ProductDetails = () => {
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [recommendations, setRecommendations] = useState([]);
    const [mainImage, setMainImage] = useState('');
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const { addToCart } = useContext(CartContext);
    const userInfo = localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo')) : null;

    useEffect(() => {
        fetchProduct();
        fetchRecommendations();
    }, [id]);

    const fetchProduct = async () => {
        try {
            const { data } = await axios.get(`http://localhost:5000/api/products/${id}`);
            setProduct(data);
            setMainImage(data.imageUrl);
        } catch (error) {
            toast.error('Failed to load product details');
        }
    };

    const fetchRecommendations = async () => {
        try {
            const { data } = await axios.get(`http://localhost:5000/api/products/${id}/recommendations`);
            setRecommendations(data);
        } catch (error) {
            console.error('Failed to grab recommendations');
        }
    };

    const submitReviewHandler = async (e) => {
        e.preventDefault();
        try {
            const config = {
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${userInfo.token}`,
                },
            };
            await axios.post(`http://localhost:5000/api/products/${id}/reviews`, { rating, comment }, config);
            toast.success('Review submitted successfully');
            setRating(0);
            setComment('');
            fetchProduct(); // refresh product to show new review
        } catch (error) {
            toast.error(error.response && error.response.data.message ? error.response.data.message : error.message);
        }
    };

    if (!product) return <div className="text-center mt-10">Loading...</div>;

    const allImages = [product.imageUrl, ...(product.additionalImages || [])];

    return (
        <div className="container mx-auto p-4 md:p-8">
            <Link to="/shop" className="text-roseEbony underline font-semibold mb-4 inline-block">&larr; Back to Shop</Link>
            
            <div className="bg-white rounded-lg shadow-lg border border-roseEbony p-6 mb-10 flex flex-col md:flex-row gap-8">
                {/* Images Section */}
                <div className="md:w-1/2 flex flex-col gap-4">
                    <div className="bg-gray-50 flex justify-center items-center rounded-lg border w-full h-96">
                        <img src={mainImage} alt={product.name} className="max-w-full max-h-full object-contain" />
                    </div>
                    <div className="flex gap-2 overflow-x-auto pb-2">
                        {allImages.map((img, idx) => (
                            <div key={idx} 
                                 className={`w-20 h-20 min-w-20 flex justify-center items-center bg-gray-50 cursor-pointer rounded border-2 ${mainImage === img ? 'border-roseEbony opacity-100' : 'border-transparent opacity-70 hover:opacity-100'}`}
                                 onClick={() => setMainImage(img)}>
                                <img src={img} alt={`angle-${idx}`} className="max-w-full max-h-full object-contain" />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Details Section */}
                <div className="md:w-1/2 flex flex-col">
                    <h2 className="text-3xl font-bold text-roseEbony mb-2">{product.name}</h2>
                    <div className="flex items-center gap-2 mb-4">
                        <span className="text-yellow-500 font-bold">★ {product.rating?.toFixed(1) || 0}</span>
                        <span className="text-gray-500 text-sm">({product.numReviews} reviews)</span>
                    </div>
                    <p className="text-2xl font-bold mb-4">₹{product.price.toFixed(2)}</p>
                    <p className="text-gray-700 mb-6">{product.description}</p>
                    
                    <button 
                        onClick={() => addToCart(product)}
                        className="mt-auto bg-roseEbony text-cornsilk px-6 py-3 rounded-lg font-bold hover:bg-opacity-90 transition lg:w-1/2 text-center">
                        Add to Cart
                    </button>
                    
                    <p className="mt-4 text-sm text-gray-500">Category: <span className="font-semibold text-gray-800">{product.category}</span></p>
                    <p className="mt-1 text-sm text-gray-500">Stock: <span className="font-semibold text-gray-800">{product.stock > 0 ? `${product.stock} left` : 'Out of stock'}</span></p>
                </div>
            </div>

            {/* Reviews Section */}
            <div className="bg-white rounded-lg shadow-lg border border-roseEbony p-6">
                <h3 className="text-2xl font-bold text-roseEbony mb-6 border-b pb-2">Customer Reviews</h3>
                
                {product.reviews && product.reviews.length === 0 && (
                    <div className="bg-blue-50 text-blue-800 p-4 rounded mb-6">No reviews yet. Be the first to review!</div>
                )}

                <div className="space-y-4 mb-8">
                    {product.reviews?.map((review) => (
                        <div key={review._id} className="border-b pb-4">
                            <div className="flex items-center justify-between mb-1">
                                <span className="font-bold text-lg">{review.name}</span>
                                <span className="text-yellow-500 font-bold">★ {review.rating}</span>
                            </div>
                            <p className="text-gray-500 text-xs mb-2">{review.createdAt?.substring(0, 10)}</p>
                            <p className="text-gray-700">{review.comment}</p>
                        </div>
                    ))}
                </div>

                {/* Write a Review */}
                <h4 className="text-xl font-bold text-roseEbony mb-4">Write a Customer Review</h4>
                {userInfo ? (
                    <form onSubmit={submitReviewHandler} className="space-y-4 max-w-lg">
                        <div>
                            <label className="block text-sm font-semibold mb-1">Rating</label>
                            <select 
                                value={rating} 
                                onChange={(e) => setRating(e.target.value)} 
                                required
                                className="w-full border rounded p-2"
                            >
                                <option value="">Select...</option>
                                <option value="1">1 - Poor</option>
                                <option value="2">2 - Fair</option>
                                <option value="3">3 - Good</option>
                                <option value="4">4 - Very Good</option>
                                <option value="5">5 - Excellent</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-semibold mb-1">Comment</label>
                            <textarea 
                                value={comment} 
                                onChange={(e) => setComment(e.target.value)} 
                                required
                                rows="3"
                                className="w-full border rounded p-2"
                                placeholder="What did you think about this piece?"
                            ></textarea>
                        </div>
                        <button type="submit" className="bg-roseEbony text-cornsilk px-6 py-2 rounded font-bold hover:bg-opacity-90">
                            Submit Review
                        </button>
                    </form>
                ) : (
                    <p className="text-gray-600 bg-gray-100 p-4 rounded">Please <Link to="/login" className="text-roseEbony font-bold underline">sign in</Link> to write a review.</p>
                )}
            </div>

            {/* AI Recommendations Section */}
            {recommendations.length > 0 && (
                <div className="mt-12 bg-white rounded-lg shadow-lg border border-roseEbony p-6">
                    <h3 className="text-3xl font-bold text-roseEbony mb-6 text-center text-transparent bg-clip-text bg-gradient-to-r from-roseEbony to-yellow-600">
                        ✨ AI Recommends: You May Also Like
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                        {recommendations.map((rec) => (
                            <div key={rec._id} className="bg-white rounded-lg shadow border border-gray-200 hover:shadow-xl hover:border-roseEbony flex flex-col transition-all overflow-hidden p-2 group">
                                <Link to={`/product/${rec._id}`} onClick={() => window.scrollTo(0, 0)} className="bg-gray-50 h-40 flex justify-center items-center rounded mb-3">
                                    <img src={rec.imageUrl || "https://via.placeholder.com/300"} alt={rec.name} className="max-w-full max-h-full object-contain group-hover:scale-105 transition duration-300" />
                                </Link>
                                <div className="flex flex-col flex-grow px-2 mb-2">
                                    <Link to={`/product/${rec._id}`} onClick={() => window.scrollTo(0, 0)} className="hover:underline">
                                        <h4 className="font-bold text-lg text-roseEbony line-clamp-1">{rec.name}</h4>
                                    </Link>
                                    <p className="text-gray-500 text-xs line-clamp-2 mt-1">{rec.description}</p>
                                    <div className="mt-auto pt-3 flex justify-between items-center">
                                        <p className="font-bold text-md">₹{rec.price.toFixed(2)}</p>
                                        <button 
                                            onClick={() => addToCart(rec)}
                                            className="border border-roseEbony text-roseEbony px-3 py-1 text-sm rounded hover:bg-roseEbony hover:text-white transition">
                                            + Cart
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductDetails;