
const Product = require('./products.model');

const createProduct = async (productData) => {
    const {
        name,
        sku,
        description,
        category,
        purchasePrice,
        sellingPrice,
        unit
    } = productData;

    // Check if SKU already exists
    const existingProduct = await Product.findOne({
        sku: sku.toUpperCase().trim()
    });

    if (existingProduct) {
        const error = new Error('Product with this SKU already exists');
        error.statusCode = 409;
        throw error;
    }

    const product = await Product.create({
        name,
        sku,
        description,
        category,
        purchasePrice,
        sellingPrice,
        unit
    });

    return product;
};

const getAllProducts = async () => {
    return await Product.find()
        .populate('category', 'name')
        .sort({ createdAt: -1 });
};

const getProductById = async (productId) => {
    const product = await Product.findById(productId)
        .populate('category', 'name');

    if (!product) {
        const error = new Error('Product not found');
        error.statusCode = 404;
        throw error;
    }

    return product;
};

module.exports = {
    createProduct,
    getAllProducts,
    getProductById
};
