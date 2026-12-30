
const express = require('express');
const router = express.Router();

const categoriesController = require('./categories.controller');

const authMiddleware = require('../../middlewares/auth.middleware');
const authorizeRoles = require('../../middlewares/role.middleware');

// Create category (Admin and Manager)
router.post(
    '/',
    authMiddleware,
    authorizeRoles('admin', 'manager'),
    categoriesController.createCategory
);

// Get all categories (All authenticated roles)
router.get(
    '/',
    authMiddleware,
    authorizeRoles('admin', 'manager', 'staff', 'viewer'),
    categoriesController.getAllCategories
);

// Get single category (All authenticated roles)
router.get(
    '/:id',
    authMiddleware,
    authorizeRoles('admin', 'manager', 'staff', 'viewer'),
    categoriesController.getCategoryById
);

module.exports = router;
