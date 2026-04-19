const Product = require('../models/Product');

// Fetch all products
const getProducts = async (req, res) => {
    try {
        const keyword = req.query.keyword ? {
            name: {
                $regex: req.query.keyword,
                $options: 'i',
            }
        } : {};

        const category = req.query.category && req.query.category !== 'All' ? { category: req.query.category } : {};
        
        const priceFilter = {};
        if (req.query.minPrice || req.query.maxPrice) {
            priceFilter.price = {};
            if (req.query.minPrice) priceFilter.price.$gte = Number(req.query.minPrice);
            if (req.query.maxPrice) priceFilter.price.$lte = Number(req.query.maxPrice);
            // Cleanup empty price object if somehow empty
            if (Object.keys(priceFilter.price).length === 0) delete priceFilter.price;
        }

        const products = await Product.find({ ...keyword, ...category, ...priceFilter }).sort({ createdAt: -1 });
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Fetch Unique Categories
const getCategories = async (req, res) => {
    try {
        const categories = await Product.distinct('category');
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Fetch single product
const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (product) {
            res.json(product);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Create a product (Admin only)
const createProduct = async (req, res) => {
    try {
        const { name, price, description, category, imageUrl, additionalImages, stock } = req.body;
        
        let additionalImagesArray = [];
        if (additionalImages && typeof additionalImages === 'string') {
            // Optional: Split by comma if passed as comma-separated string
            additionalImagesArray = additionalImages.split(',').map(img => img.trim()).filter(img => img);
        } else if (Array.isArray(additionalImages)) {
            additionalImagesArray = additionalImages;
        }

        const product = new Product({
            name,
            price,
            description,
            category,
            imageUrl,
            additionalImages: additionalImagesArray,
            stock
        });

        const createdProduct = await product.save();
        res.status(201).json(createdProduct);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Create new review
const createProductReview = async (req, res) => {
    try {
        const { rating, comment } = req.body;
        const product = await Product.findById(req.params.id);

        if (product) {
            const alreadyReviewed = product.reviews.find(
                (r) => r.user.toString() === req.user._id.toString()
            );

            if (alreadyReviewed) {
                return res.status(400).json({ message: 'Product already reviewed' });
            }

            const review = {
                name: req.user.username,
                rating: Number(rating),
                comment,
                user: req.user._id,
            };

            product.reviews.push(review);
            product.numReviews = product.reviews.length;
            product.rating = product.reviews.reduce((acc, item) => item.rating + acc, 0) / product.reviews.length;

            await product.save();
            res.status(201).json({ message: 'Review added' });
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Simulated AI Recommendations (Rule-based)
const getRecommendations = async (req, res) => {
    try {
        const baseProduct = await Product.findById(req.params.id);
        if (!baseProduct) {
            return res.status(404).json({ message: 'Product not found' });
        }

        // Get all other products to compare against
        const allOtherProducts = await Product.find({ _id: { $ne: baseProduct._id } });

        // Function to extract significant words
        const getTokens = (text) => {
            const stopWords = ['and', 'the', 'to', 'a', 'of', 'for', 'in', 'with', 'is', 'on', 'this', 'that', 'it', 'from', 'are'];
            return text.toLowerCase()
                .replace(/[^\w\s]/g, '')
                .split(' ')
                .filter(word => word.length > 2 && !stopWords.includes(word));
        };

        const baseTokens = new Set([...getTokens(baseProduct.name), ...getTokens(baseProduct.description)]);

        // Score products based on category matches and overlapping words (Simulated AI Logic)
        const scoredProducts = allOtherProducts.map(p => {
            let score = 0;
            
            // 1. Same Category (High Weight)
            if (p.category.toLowerCase() === baseProduct.category.toLowerCase()) {
                score += 15;
            }

            // 2. Overlapping Description/Name Words (Medium Weight)
            const pTokens = [...getTokens(p.name), ...getTokens(p.description)];
            const overlap = pTokens.filter(word => baseTokens.has(word)).length;
            score += (overlap * 2);

            // 3. Similar Price Range (+/- 20% margin) (Low Weight)
            const priceDiffRatio = Math.abs(p.price - baseProduct.price) / baseProduct.price;
            if (priceDiffRatio <= 0.2) {
                score += 5;
            }

            return { product: p, score };
        });

        // Sort by highest score first, only take the top 4 recommendations
        const topRecommendations = scoredProducts
            .sort((a, b) => b.score - a.score)
            .slice(0, 4)
            .map(item => item.product);

        res.json(topRecommendations);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getProducts, getProductById, createProduct, createProductReview, getRecommendations, getCategories };