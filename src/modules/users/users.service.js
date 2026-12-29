const bcrypt = require('bcryptjs');
const User = require('./users.model');

const createStaff = async ({ name, email, password, role }) => {
    const allowedRoles = ['manager', 'staff', 'viewer'];

    if (!allowedRoles.includes(role)) {
        const error = new Error('Invalid role. Admin role cannot be assigned through this API.');
        error.statusCode = 400;
        throw error;
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
        email: normalizedEmail
    });

    if (existingUser) {
        const error = new Error('User already exists');
        error.statusCode = 409;
        throw error;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
        name,
        email: normalizedEmail,
        password: hashedPassword,
        role
    });

    return {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
    };
};

const getAllStaff = async () => {
    return await User.find({
        role: { $ne: 'admin' }
    }).select('name email role createdAt');
};

const getStaffById = async (userId) => {
    const user = await User.findById(userId)
        .select('name email role createdAt');

    if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
    }

    return user;
};

const updateStaffRole = async (userId, role, updatedByUserId) => {
    const allowedRoles = ['manager', 'staff', 'viewer'];

    if (!allowedRoles.includes(role)) {
        const error = new Error('Invalid role. Admin role cannot be assigned through this API.');
        error.statusCode = 400;
        throw error;
    }

    // Admin apna role khud change nahi kar sakta
    if (userId === updatedByUserId.toString()) {
        const error = new Error('You cannot change your own role');
        error.statusCode = 403;
        throw error;
    }

    const user = await User.findById(userId);

    if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
    }

    // Existing Admin ka role API se change nahi ho sakta
    if (user.role === 'admin') {
        const error = new Error('Admin role cannot be changed through this API');
        error.statusCode = 403;
        throw error;
    }

    user.role = role;
    await user.save();

    return {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
    };
};

module.exports = {
    createStaff,
    getAllStaff,
    getStaffById,
    updateStaffRole
};