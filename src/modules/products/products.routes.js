
const express = require('express');
const router = express.Router();

const productsController = require('./products.controller');

const authMiddleware = require('../../middlewares/auth.middleware');
const authorizeRoles = require('../../middlewares/role.middleware');

// Create product (Admin and Manager)
router.post(
    '/',
    authMiddleware,
    authorizeRoles('admin', 'manager'),
    productsController.createProduct
);

// Get all products (All authenticated roles)
router.get(
    '/',
    authMiddleware,
    authorizeRoles('admin', 'manager', 'staff', 'viewer'),
    productsController.getAllProducts
);

// Get single product (All authenticated roles)
router.get(
    '/:id',
    authMiddleware,
    authorizeRoles('admin', 'manager', 'staff', 'viewer'),
    productsController.getProductById
);

module.exports = router;
