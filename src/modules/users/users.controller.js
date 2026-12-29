const usersService = require('./users.service');

const createStaff = async (req, res, next) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password || !role) {
            return res.status(400).json({
                message: 'Name, email, password and role are required'
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                message: 'Please provide a valid email'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: 'Password must be at least 8 characters'
            });
        }

        const user = await usersService.createStaff({
            name,
            email,
            password,
            role
        });

        return res.status(201).json({
            message: 'Staff account created successfully',
            user
        });
    } catch (error) {
        next(error);
    }
};

const getAllStaff = async (req, res, next) => {
    try {
        const users = await usersService.getAllStaff();

        return res.status(200).json({
            message: 'Staff fetched successfully',
            users
        });
    } catch (error) {
        next(error);
    }
};

const getStaffById = async (req, res, next) => {
    try {
        const user = await usersService.getStaffById(req.params.id);

        return res.status(200).json({
            message: 'Staff fetched successfully',
            user
        });
    } catch (error) {
        next(error);
    }
};

const updateStaffRole = async (req, res, next) => {
    try {
        const { role } = req.body;

        if (!role) {
            return res.status(400).json({
                message: 'Role is required'
            });
        }

        const user = await usersService.updateStaffRole(
            req.params.id,
            role,
            req.user.id
        );

        return res.status(200).json({
            message: 'Staff role updated successfully',
            user
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createStaff,
    getAllStaff,
    getStaffById,
    updateStaffRole
};