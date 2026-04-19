# Moodwear 🛍️✨

A complete, production-ready MERN stack e-commerce application perfectly tailored for the Indian market, featuring secure payments, intelligent product recommendations, advanced admin capabilities, and a fully responsive, modern design.

## 🚀 Key Features

*   **Localized & Market Ready**: Fully tailored for the Indian market, displaying prices exquisitely in Indian Rupees (₹).
*   **Secure Payment Integration (Razorpay)**: Seamless, secure checkout experience via Razorpay integration. Customers can complete transactions without leaving the website, backed by HMAC SHA256 signature verification.
*   **Bulletproof Admin Security**: Custom 2FA-style Secure Admin Passcode logic on top of standard JWT authentication. Malicious users cannot elevate privileges using database manipulation alone.
*   **Simulated AI Recommendation Engine**: Custom backend algorithm tokenizes product descriptions, analyzing category overlap, semantic text matches, and price proximity (+/- 20% margin) to instantly generate accurate "✨ You May Also Like" cross-sells.
*   **Advanced Catalog Display**: Uncropped, smart-sized image loading using `object-contain`. Admins can upload multiple images to create beautiful, swipeable thumbnail galleries per product.
*   **Customer Engagement**: Full integrated customer review and 5-star rating system with real-time median score calculation shown across all products.
*   **Search & Discovery UI**:
    *   **Global Intelligent Navbar Search**: Direct magnifying glass access from every page.
    *   **Minimalist Filter Bar**: Instant, debounced (500ms) keyword, category dropdown, and min/max budget range filters cleanly horizontally stacked.
*   **Professional UX**: Replaced native browser alerts with sleek, non-intrusive `react-toastify` pop-up notifications. Complete responsive compatibility down to mobile phones.

## 🛠️ Tech Stack

**Frontend:**
*   React (via Vite)
*   React Router DOM (Routing)
*   Tailwind CSS (Styling & Responsive Design)
*   Context API (State Management for Cart)
*   Axios (API requests)
*   React Toastify (Notifications)
*   Razorpay Checkout.js (Client-side payments)

**Backend:**
*   Node.js & Express.js (API Server)
*   MongoDB & Mongoose (Database & ODM)
*   BCrypt.js & JSONWebToken (Authentication)
*   Razorpay Node SDK (Order creation & Webhooks)
*   Crypto (HMAC Signature parsing)

## 📦 Local Installation & Setup

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) and a [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (or local MongoDB database) running. You will also need a test account on [Razorpay](https://razorpay.com/).

### 1. Clone & Install Dependencies
First, install the backend dependencies:
```bash
cd backend
npm install
```

Second, open a separate terminal to install frontend dependencies:
```bash
cd frontend
npm install
```

### 2. Configure Environment Variables
You need to set up two `.env` files.

**Backend (`backend/.env`):**
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
ADMIN_SECRET_KEY=your_secure_admin_passcode
RAZORPAY_KEY_ID=your_razorpay_test_key_id
RAZORPAY_SECRET=your_razorpay_test_secret
```

**Frontend (`frontend/.env`):**
*(Note: If using Vite, prefix with `VITE_`)*
```env
VITE_RAZORPAY_KEY_ID=your_razorpay_test_key_id
```

### 3. Run the App Locally
Run the backend server:
```bash
cd backend
npm start
# Server typically runs on http://localhost:5000
```

Run the frontend client:
```bash
cd frontend
npm run dev
# Vite runs typically on http://localhost:5173
```

## 🌐 Deployment (Render + Vercel)

Moodwear is split perfectly to be deployed using industry-standard free tiers.

### Phase 1: Deploy Backend to Render (API)
1. Push your code to GitHub.
2. Go to **Render.com** > New > Web Service.
3. Connect your repository, set the **Root Directory** to `backend`.
4. Set Build Command: `npm install` and Start Command: `node index.js`.
5. Add all your `backend/.env` variables in Render's Environment settings.
6. Deploy and copy your new `https://moodwear-api.onrender.com` link.

### Phase 2: Connect & Deploy Frontend to Vercel
1. In your frontend codebase, replace all local API calls (`http://localhost:5000`) with your new Render Backend URL. Push this change to GitHub.
2. Go to **Vercel.com** > Add New > Project.
3. Import your repository, set the **Root Directory** to `frontend`.
4. Add your Frontend environment variables (e.g. your public Razorpay Key).
5. Deploy. You will receive a blazing-fast `.vercel.app` live link!

---

*Designed and Built for the Modern, Responsive User Experience.*