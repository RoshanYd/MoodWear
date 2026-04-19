import React, { useEffect, useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CartContext } from '../context/CartContext';

const Success = () => {
    const { clearCart } = useContext(CartContext);
    const location = useLocation();

    useEffect(() => {
        // Here we could verify the session_id against our backend
        // but for now we'll just clear the cart once they hit the success page
        if (clearCart) {
            clearCart();
        }
    }, [clearCart, location]);

    return (
        <div className="flex flex-col items-center justify-center h-full mt-20 px-4 text-center">
            <div className="bg-white p-10 rounded-lg shadow-lg border-2 border-green-500 max-w-lg">
                <div className="text-green-500 mb-6">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                <h2 className="text-4xl font-bold mb-4 text-roseEbony">Payment Successful!</h2>
                <p className="text-gray-700 text-lg mb-8 text-balance">
                    Thank you for your purchase from Moodwear. Your transaction has been completed, and a receipt for your purchase has been emailed to you.
                </p>
                <Link to="/shop" className="bg-roseEbony text-cornsilk px-8 py-3 rounded-full text-lg hover:bg-opacity-90 transition inline-block">
                    Continue Shopping
                </Link>
            </div>
        </div>
    );
};

export default Success;