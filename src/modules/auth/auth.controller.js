const authService = require('./auth.service');

const register = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'Name, email and password are required'
            });
        }

        if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ message: 'Please provide a valid email' });
        }

        if (typeof password !== 'string' || password.length < 8) {
            return res.status(400).json({
                message: 'Password must be at least 8 characters'
            });
        }

        const user = await authService.registerUser({ name, email, password });

        return res.status(201).json({
            message: 'Registration successful',
            user
        });
    } catch (error) {
        return next(error);
    }
};

const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Email and password are required'
            });
        }

        const result = await authService.loginUser({ email, password, userAgent: req.headers['user-agent'], ipAddress: req.ip });

        return res.status(200).json({
            message: 'Login successful',
            ...result
        });
    } catch (error) {
        return next(error);
    }
};

const logoutUser = async (req, res, next) => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            return res.status(400).json({
                message: 'Refresh token is required'
            });
        }

        await authService.logoutUser(req.user.id, refreshToken);

        return res.status(200).json({
            message: 'Logout successful'
        });

    } catch (error) {
        next(error);
    }
};

const getProfile = (req, res) => {
    res.status(200).json({
        message: 'Profile fetched successfully',
        user: req.user
    });
};

const changePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                message: 'Both passwords are required'
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                message: 'New password must be at least 8 characters'
            });
        }

        await authService.changePassword(
            req.user.id,
            currentPassword,
            newPassword
        );

        res.status(200).json({
            message: 'Password changed successfully'
        });

    } catch (error) {
        next(error);
    }
};

const forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: 'Email is required'
            });
        }

        await authService.forgotPassword(email);

        res.status(200).json({
            message: 'If the account exists, password reset instructions will be sent.'
        });

    } catch (error) {
        next(error);
    }
};


const resetPassword = async (req, res, next) => {
    try {
        const { token } = req.params;
        const { newPassword } = req.body;

        if (!newPassword || newPassword.length < 8) {
            return res.status(400).json({
                message: 'Password must be at least 8 characters'
            });
        }

        await authService.resetPassword(token, newPassword);

        res.status(200).json({
            message: 'Password reset successful'
        });

    } catch (error) {
        next(error);
    }
};

const refreshTokens = async (req, res, next) => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            return res.status(400).json({
                message: 'Refresh token is required'
            });
        }

        const tokens = await authService.refreshAccessToken(refreshToken);

        return res.status(200).json({
            message: 'Tokens refreshed successfully',
            ...tokens
        });

    } catch (error) {
        next(error);
    }
};

const getActiveSessions = async (req, res, next) => {
    try {
        const sessions = await authService.getActiveSessions(req.user.id);

        res.status(200).json({
            message: 'Active sessions fetched successfully',
            sessions
        });
    } catch (error) {
        next(error);
    }
};

const revokeSession = async (req, res, next) => {
    try {
        const { sessionId } = req.params;

        await authService.revokeSession(req.user.id, sessionId);

        res.status(200).json({
            message: 'Session revoked successfully'
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { register, login, getProfile, logoutUser, changePassword, forgotPassword, resetPassword, refreshTokens, getActiveSessions, revokeSession };
