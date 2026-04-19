const Razorpay = require('razorpay');
const crypto = require('crypto');

const createOrder = async (req, res) => {
    try {
        const { items } = req.body;
        
        // Calculate total amount from items in Cart (ensure they are properly priced)
        const totalAmount = items.reduce((acc, item) => acc + item.price * (item.quantity || 1), 0);

        const instance = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder_key_until_you_add_yours',
            key_secret: process.env.RAZORPAY_KEY_SECRET || 'secret_placeholder_key',
        });

        const options = {
            amount: Math.round(totalAmount * 100), // amount in smallest currency unit (paise)
            currency: 'INR',
            receipt: `receipt_order_${Date.now()}`,
        };

        const order = await instance.orders.create(options);

        if (!order) return res.status(500).send('Some error occurred while creating Razorpay order');

        // We also send the public KEY_ID to the frontend so it can initialize the checkout modal
        res.json({ order, key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder_key_until_you_add_yours' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const verifyPayment = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

        const sign = razorpay_order_id + '|' + razorpay_payment_id;
        const expectedSign = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'secret_placeholder_key')
            .update(sign.toString())
            .digest('hex');

        if (razorpay_signature === expectedSign) {
            return res.status(200).json({ message: 'Payment verified successfully' });
        } else {
            return res.status(400).json({ message: 'Invalid signature sent!' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createOrder, verifyPayment };