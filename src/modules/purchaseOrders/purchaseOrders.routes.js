const express = require('express');

const purchaseOrdersController = require('./purchaseOrders.controller');

const authMiddleware = require('../../middlewares/auth.middleware');
const authorizeRoles = require('../../middlewares/role.middleware');

const router = express.Router();

// Create purchase order (Admin and Manager)
router.post(
    '/',
    authMiddleware,
    authorizeRoles('admin', 'manager'),
    purchaseOrdersController.createPurchaseOrder
);

// Get all purchase orders (Admin and Manager)
router.get(
    '/',
    authMiddleware,
    authorizeRoles('admin', 'manager'),
    purchaseOrdersController.getAllPurchaseOrders
);

// Get purchase order by ID (Admin and Manager)
router.get(
    '/:id',
    authMiddleware,
    authorizeRoles('admin', 'manager'),
    purchaseOrdersController.getPurchaseOrderById
);

// Update purchase order status (Admin and Manager)
router.patch(
    '/:id/status',
    authMiddleware,
    authorizeRoles('admin', 'manager'),
    purchaseOrdersController.updatePurchaseOrderStatus
);

// Receive purchase order items (Admin and Manager)
router.patch(
    '/:id/receive',
    authMiddleware,
    authorizeRoles('admin', 'manager'),
    purchaseOrdersController.receivePurchaseOrder
);

module.exports = router;