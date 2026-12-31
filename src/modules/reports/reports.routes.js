const express = require('express');

const reportsController = require('./reports.controller');

const authMiddleware = require('../../middlewares/auth.middleware');
const authorizeRoles = require('../../middlewares/role.middleware');

const router = express.Router();

// Stock Report
router.get(
    '/stock',
    authMiddleware,
    authorizeRoles('admin', 'manager', 'viewer'),
    reportsController.getStockReport
);

// Inventory Movement Report
router.get(
    '/movements',
    authMiddleware,
    authorizeRoles('admin', 'manager', 'viewer'),
    reportsController.getMovementReport
);

// Low Stock Report
router.get(
    '/low-stock',
    authMiddleware,
    authorizeRoles('admin', 'manager', 'viewer'),
    reportsController.getLowStockReport
);

// Category-wise Report
router.get(
    '/categories',
    authMiddleware,
    authorizeRoles('admin', 'manager', 'viewer'),
    reportsController.getCategoryReport
);

module.exports = router;