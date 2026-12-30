
const express = require('express');
const router = express.Router();

const inventoryController = require('./inventory.controller');

const authMiddleware = require('../../middlewares/auth.middleware');
const authorizeRoles = require('../../middlewares/role.middleware');

// Stock In (Admin, Manager, Staff)
router.post(
    '/in',
    authMiddleware,
    authorizeRoles('admin', 'manager', 'staff'),
    inventoryController.addStock
);

// Stock Out (Admin, Manager, Staff)
router.post(
    '/out',
    authMiddleware,
    authorizeRoles('admin', 'manager', 'staff'),
    inventoryController.removeStock
);

// Stock Balance (All roles)
router.get(
    '/balance',
    authMiddleware,
    authorizeRoles('admin', 'manager', 'staff', 'viewer'),
    inventoryController.getStockBalance
);

// Stock History (All roles)
router.get(
    '/history',
    authMiddleware,
    authorizeRoles('admin', 'manager', 'staff', 'viewer'),
    inventoryController.getStockHistory
);

module.exports = router;
