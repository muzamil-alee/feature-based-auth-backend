
const Category = require('./categories.model');

const createCategory = async ({ name, description }) => {
    const normalizedName = name.trim();

    const existingCategory = await Category.findOne({
        name: normalizedName
    });

    if (existingCategory) {
        const error = new Error('Category already exists');
        error.statusCode = 409;
        throw error;
    }

    const category = await Category.create({
        name: normalizedName,
        description
    });

    return category;
};

const getAllCategories = async () => {
    return await Category.find().sort({ createdAt: -1 });
};

const getCategoryById = async (categoryId) => {
    const category = await Category.findById(categoryId);

    if (!category) {
        const error = new Error('Category not found');
        error.statusCode = 404;
        throw error;
    }

    return category;
};

module.exports = {
    createCategory,
    getAllCategories,
    getCategoryById
};
