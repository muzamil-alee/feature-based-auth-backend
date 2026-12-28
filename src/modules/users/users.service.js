const bcrypt = require('bcryptjs');
const User = require('./users.model');

const createStaff = async ({ name, email, password, role }) => {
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
    return await User.find()
        .select('name email role createdAt');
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

const updateStaffRole = async (userId, role) => {
    const allowedRoles = ['admin', 'manager', 'staff', 'viewer'];

    if (!allowedRoles.includes(role)) {
        const error = new Error('Invalid role');
        error.statusCode = 400;
        throw error;
    }

    const user = await User.findByIdAndUpdate(
        userId,
        { role },
        { new: true, runValidators: true }
    ).select('name email role');

    if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
    }

    return user;
};

module.exports = {
    createStaff,
    getAllStaff,
    getStaffById,
    updateStaffRole
};