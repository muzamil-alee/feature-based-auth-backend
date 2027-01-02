
const express = require('express');

const customersController = require('./customers.controller');

const authMiddleware = require('../../middlewares/auth.middleware');
const authorizeRoles = require('../../middlewares/role.middleware');

const router = express.Router();

// Create customer (Admin and Manager)
router.post(
    '/',
    authMiddleware,
    authorizeRoles('admin', 'manager'),
    customersController.createCustomer
);

// Get all customers (Admin, Manager and Viewer)
router.get(
    '/',
    authMiddleware,
    authorizeRoles('admin', 'manager', 'viewer'),
    customersController.getAllCustomers
);

// Get customer by ID (Admin, Manager and Viewer)
router.get(
    '/:id',
    authMiddleware,
    authorizeRoles('admin', 'manager', 'viewer'),
    customersController.getCustomerById
);

module.exports = router;
