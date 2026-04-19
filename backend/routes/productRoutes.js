const express = require('express');
const router = express.Router();
const { getProducts, getProductById, createProduct, createProductReview, getRecommendations, getCategories } = require('../controllers/productController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/').get(getProducts).post(protect, admin, createProduct);
router.route('/categories/all').get(getCategories);
router.route('/:id').get(getProductById);
router.route('/:id/reviews').post(protect, createProductReview);
router.route('/:id/recommendations').get(getRecommendations);

module.exports = router;