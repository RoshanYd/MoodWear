import React, { useContext } from 'react';
import { CartContext } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const Cart = () => {
    const { cartItems, removeFromCart } = useContext(CartContext);
    const navigate = useNavigate();

    // Helper to dynamically load the Razorpay checkout script
    const loadRazorpayScript = () => {
        return new Promise((resolve) => {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });
    };

    const checkoutHandler = async () => {
        try {
            const userInfo = localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo')) : null;
            if (!userInfo) {
                toast.error('You must be logged in to checkout!');
                return navigate('/login');
            }

            const res = await loadRazorpayScript();
            if (!res) {
                toast.error('Razorpay SDK failed to load. Please check your internet connection.');
                return;
            }

            const config = {
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${userInfo.token}`,
                },
            };

            // 1. Ask backend to create a Razorpay Order
            const { data } = await axios.post('http://localhost:5000/api/payment/create-order', { items: cartItems }, config);
            
            if (!data.order || !data.order.id) {
                toast.error('Failed to create Razorpay order.');
                return;
            }

            // 2. Initialize Razorpay Checkout
            const options = {
                key: data.key_id, // Enter the Key ID generated from the Dashboard
                amount: data.order.amount,
                currency: data.order.currency,
                name: "Moodwear",
                description: "Complete your purchase",
                image: "https://via.placeholder.com/150/674846/fff?text=Moodwear", // Replace with an actual logo URL if you have one
                order_id: data.order.id, // This is a sample Order ID. Pass the `id` obtained in the response of Step 1
                handler: async function (response) {
                    try {
                        // 3. Verify Payment Signature
                        const verifyRes = await axios.post('http://localhost:5000/api/payment/verify-payment', {
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_signature: response.razorpay_signature,
                        }, config);

                        if (verifyRes.status === 200) {
                            navigate('/success');
                        }
                    } catch (error) {
                        console.error('Payment Verification failed', error);
                        toast.error('Payment verification failed!');
                    }
                },
                prefill: {
                    name: userInfo.username,
                    email: userInfo.email,
                },
                theme: {
                    color: "#674846", // Using your Rose Ebony brand color!
                },
            };

            const paymentObject = new window.Razorpay(options);
            paymentObject.on('payment.failed', function (response) {
                toast.error(`Payment Failed: ${response.error.description}`);
            });
            paymentObject.open();

        } catch (error) {
            console.error('Error during checkout', error);
            if (error.response && error.response.data && error.response.data.message) {
                 toast.error(`Checkout failed: ${error.response.data.message}`);
            } else {
                 toast.error('Checkout failed! Please try again. Are your Razorpay keys set in .env?');
            }
        }
    };

    return (
        <div className="container mx-auto p-4">
            <h2 className="text-3xl font-bold mb-6 text-roseEbony text-center">Your Shopping Cart</h2>
            
            {cartItems.length === 0 ? (
                <div className="text-center text-lg mt-8">
                    Your cart is empty. <br />
                    <button onClick={() => navigate('/shop')} className="mt-4 bg-roseEbony text-cornsilk px-6 py-2 rounded">Go Shopping</button>
                </div>
            ) : (
                <div className="flex flex-col lg:flex-row gap-8">
                    <div className="flex-1 space-y-4">
                        {cartItems.map(item => (
                            <div key={item._id} className="flex justify-between items-center bg-white p-4 rounded shadow border border-roseEbony border-opacity-50">
                                <div className="flex items-center space-x-4">
                                    <img src={item.imageUrl || "https://via.placeholder.com/150"} alt={item.name} className="w-20 h-20 object-cover rounded" />
                                    <div>
                                        <h3 className="font-bold text-lg">{item.name}</h3>
                                        <p className="text-sm">Price: ₹{item.price}</p>
                                        <p className="text-sm">Quantity: {item.quantity}</p>
                                    </div>
                                </div>
                                <button onClick={() => removeFromCart(item._id)} className="text-red-500 hover:text-red-700 font-bold border border-red-500 p-2 rounded">
                                    Remove
                                </button>
                            </div>
                        ))}
                    </div>
                    
                    <div className="bg-white p-6 rounded shadow border border-roseEbony border-opacity-50 h-fit lg:w-1/3">
                        <h3 className="text-xl font-bold mb-4">Order Summary</h3>
                        <div className="flex justify-between mb-2">
                            <span>Subtotal ({cartItems.reduce((acc, item) => acc + item.quantity, 0)} items):</span>
                            <span>₹{cartItems.reduce((acc, item) => acc + item.quantity * item.price, 0).toFixed(2)}</span>
                        </div>
                        <button 
                            onClick={checkoutHandler}
                            className="w-full bg-roseEbony text-cornsilk font-bold py-3 mt-4 rounded-lg hover:bg-opacity-90 transition">
                            Proceed to Checkout
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Cart;