
const categoriesService = require('./categories.service');

const createCategory = async (req, res, next) => {
    try {
        const category = await categoriesService.createCategory(req.body);

        res.status(201).json({
            message: 'Category created successfully',
            category
        });
    } catch (error) {
        next(error);
    }
};

const getAllCategories = async (req, res, next) => {
    try {
        const categories = await categoriesService.getAllCategories();

        res.status(200).json({
            categories
        });
    } catch (error) {
        next(error);
    }
};

const getCategoryById = async (req, res, next) => {
    try {
        const category = await categoriesService.getCategoryById(
            req.params.id
        );

        res.status(200).json({
            category
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createCategory,
    getAllCategories,
    getCategoryById
};
