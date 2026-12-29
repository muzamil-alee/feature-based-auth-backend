
const productsService = require('./products.service');

const createProduct = async (req, res, next) => {
    try {
        const product = await productsService.createProduct(req.body);

        res.status(201).json({
            message: 'Product created successfully',
            product
        });
    } catch (error) {
        next(error);
    }
};

const getAllProducts = async (req, res, next) => {
    try {
        const products = await productsService.getAllProducts();

        res.status(200).json({
            products
        });
    } catch (error) {
        next(error);
    }
};

const getProductById = async (req, res, next) => {
    try {
        const product = await productsService.getProductById(
            req.params.id
        );

        res.status(200).json({
            product
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createProduct,
    getAllProducts,
    getProductById
};
