const express = require('express');
const router = express.Router();

const usersController = require('./users.controller');

const authMiddleware = require('../../middlewares/auth.middleware');
const authorizeRoles = require('../../middlewares/role.middleware');

// Create staff (Admin only)
router.post(
    '/',
    authMiddleware,
    authorizeRoles('admin'),
    usersController.createStaff
);

// Get all staff (Admin and Manager)
router.get(
    '/',
    authMiddleware,
    authorizeRoles('admin', 'manager'),
    usersController.getAllStaff
);

// Get single staff (Admin and Manager)
router.get(
    '/:id',
    authMiddleware,
    authorizeRoles('admin', 'manager'),
    usersController.getStaffById
);

// Update staff role (Admin only)
router.patch(
    '/:id/role',
    authMiddleware,
    authorizeRoles('admin'),
    usersController.updateStaffRole
);

module.exports = router;