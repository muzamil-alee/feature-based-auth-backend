const express = require('express');

const suppliersController = require('./suppliers.controller');

const authMiddleware = require('../../middlewares/auth.middleware');
const authorizeRoles = require('../../middlewares/role.middleware');

const router = express.Router();

// Create supplier (Admin and Manager)
router.post(
    '/',
    authMiddleware,
    authorizeRoles('admin', 'manager'),
    suppliersController.createSupplier
);

// Get all suppliers (Admin, Manager and Viewer)
router.get(
    '/',
    authMiddleware,
    authorizeRoles('admin', 'manager', 'viewer'),
    suppliersController.getAllSuppliers
);

// Get supplier by ID (Admin, Manager and Viewer)
router.get(
    '/:id',
    authMiddleware,
    authorizeRoles('admin', 'manager', 'viewer'),
    suppliersController.getSupplierById
);

// Update supplier (Admin and Manager)
router.patch(
    '/:id',
    authMiddleware,
    authorizeRoles('admin', 'manager'),
    suppliersController.updateSupplier
);

// Deactivate supplier (Admin only)
router.patch(
    '/:id/deactivate',
    authMiddleware,
    authorizeRoles('admin'),
    suppliersController.deactivateSupplier
);

module.exports = router;