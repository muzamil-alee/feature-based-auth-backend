const mongoose = require('mongoose');
const Inventory = require('./inventory.model');
const Product = require('../products/products.model');


const validateStockInput = ({ product, quantity }) => {
    if (!product) {
        const error = new Error('Product ID is required');
        error.statusCode = 400;
        throw error;
    }

    if (!mongoose.Types.ObjectId.isValid(product)) {
        const error = new Error('Invalid product ID');
        error.statusCode = 400;
        throw error;
    }

    if (
        quantity === undefined ||
        quantity === null ||
        typeof quantity !== 'number' ||
        !Number.isFinite(quantity) ||
        !Number.isInteger(quantity) ||
        quantity <= 0
    ) {
        const error = new Error(
            'Quantity must be a positive whole number'
        );
        error.statusCode = 400;
        throw error;
    }
};

const addStock = async ({ product, quantity, note, performedBy }) => {
    validateStockInput({ product, quantity });
    const existingProduct = await Product.findById(product);

    if (!existingProduct) {
        const error = new Error('Product not found');
        error.statusCode = 404;
        throw error;
    }

    if (!existingProduct.isActive) {
        const error = new Error('Cannot process stock for an inactive product');
        error.statusCode = 400;
        throw error;
    }

    const inventory = await Inventory.create({
        product,
        movementType: 'IN',
        quantity,
        note,
        performedBy
    });

    return inventory;
};


const removeStock = async ({ product, quantity, note, performedBy }) => {
    validateStockInput({ product, quantity });
    const existingProduct = await Product.findById(product);

    if (!existingProduct) {
        const error = new Error('Product not found');
        error.statusCode = 404;
        throw error;
    }

    if (!existingProduct.isActive) {
        const error = new Error('Cannot process stock for an inactive product');
        error.statusCode = 400;
        throw error;
    }

    const stockIn = await Inventory.aggregate([
        {
            $match: {
                product: existingProduct._id
            }
        },
        {
            $group: {
                _id: '$product',
                totalIn: {
                    $sum: {
                        $cond: [
                            { $eq: ['$movementType', 'IN'] },
                            '$quantity',
                            0
                        ]
                    }
                },
                totalOut: {
                    $sum: {
                        $cond: [
                            { $eq: ['$movementType', 'OUT'] },
                            '$quantity',
                            0
                        ]
                    }
                }
            }
        }
    ]);

    const availableStock = stockIn.length
        ? stockIn[0].totalIn - stockIn[0].totalOut
        : 0;

    if (quantity > availableStock) {
        const error = new Error('Insufficient stock');
        error.statusCode = 400;
        throw error;
    }

    return await Inventory.create({
        product,
        movementType: 'OUT',
        quantity,
        note,
        performedBy
    });
};

const getStockBalance = async () => {
    const stock = await Inventory.aggregate([
        {
            $group: {
                _id: '$product',
                totalIn: {
                    $sum: {
                        $cond: [
                            { $eq: ['$movementType', 'IN'] },
                            '$quantity',
                            0
                        ]
                    }
                },
                totalOut: {
                    $sum: {
                        $cond: [
                            { $eq: ['$movementType', 'OUT'] },
                            '$quantity',
                            0
                        ]
                    }
                }
            }
        },
        {
            $lookup: {
                from: 'products',
                localField: '_id',
                foreignField: '_id',
                as: 'product'
            }
        },
        {
            $unwind: '$product'
        },
        {
            $project: {
                _id: 0,
                productId: '$_id',
                productName: '$product.name',
                sku: '$product.sku',
                totalIn: 1,
                totalOut: 1,
                availableStock: {
                    $subtract: ['$totalIn', '$totalOut']
                }
            }
        }
    ]);

    return stock;
};

const getStockHistory = async () => {
    return await Inventory.find()
        .populate('product', 'name sku')
        .populate('performedBy', 'name email')
        .sort({ createdAt: -1 });
};

module.exports = {
    addStock,
    removeStock,
    getStockBalance,
    getStockHistory
};
