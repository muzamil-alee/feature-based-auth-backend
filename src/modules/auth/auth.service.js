const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('./auth.model');
const crypto = require('crypto');

const createAccessToken = (userId) => {
    return jwt.sign(
        { id: userId },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
    );
};

const createRefreshToken = (userId) => {
    return jwt.sign(
        { id: userId },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d' }
    );
};

const hashToken = (token) => {
    return crypto.createHash('sha256')
        .update(token)
        .digest('hex');
};
const registerUser = async ({ name, email, password }) => {
    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
        const error = new Error('An account with this email already exists');
        error.statusCode = 409;
        throw error;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
        name,
        email: normalizedEmail,
        password: hashedPassword
    });

    return {
        id: user._id,
        name: user.name,
        email: user.email
    };
};

const loginUser = async ({ email, password, userAgent, ipAddress }) => {
    const user = await User.findOne({
        email: email.toLowerCase().trim()
    }).select('+password');

    if (!user || !(await bcrypt.compare(password, user.password))) {
        const error = new Error('Invalid email or password');
        error.statusCode = 401;
        throw error;
    }

    const accessToken = createAccessToken(user._id);
    const refreshToken = createRefreshToken(user._id);

    user.refreshTokens.push({
        tokenHash: hashToken(refreshToken),
        userAgent: userAgent || 'Unknown device',
        ipAddress: ipAddress || 'Unknown',
        createdAt: new Date(),
        lastUsedAt: new Date()
    });

    if (user.refreshTokens.length > 5) {
        user.refreshTokens.shift();
    }

    await user.save();

    return {
        accessToken,
        refreshToken,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role
        }
    };
};

const changePassword = async (userId, currentPassword, newPassword) => {
    const user = await User.findById(userId).select('+password');

    if (!user) {
        throw new Error('User not found');
    }

    const isMatch = await bcrypt.compare(
        currentPassword,
        user.password
    );

    if (!isMatch) {
        throw new Error('Current password is incorrect');
    }

    user.password = await bcrypt.hash(newPassword, 12);

    user.refreshTokens = [];

    await user.save();

    return true;
};


const forgotPassword = async (email) => {
    const user = await User.findOne({
        email: email.toLowerCase().trim()
    });

    if (!user) {
        return;
    }

    // Random reset token
    const resetToken = crypto.randomBytes(32).toString('hex');

    // Token ko hash karke database mein save karna
    user.resetPasswordToken = crypto
        .createHash('sha256')
        .update(resetToken)
        .digest('hex');

    // Token 10 minutes mein expire hoga
    user.resetPasswordExpires = Date.now() + 10 * 60 * 1000;

    await user.save();

    // Development ke liye console mein token
    console.log('Password Reset Token:', resetToken);
};

const resetPassword = async (token, newPassword) => {

    const hashedToken = crypto
        .createHash('sha256')
        .update(token)
        .digest('hex');

    const user = await User.findOne({
        resetPasswordToken: hashedToken,
        resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
        const error = new Error('Invalid or expired reset token');
        error.statusCode = 400;
        throw error;
    }

    user.password = await bcrypt.hash(newPassword, 12);

    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;

    user.refreshTokens = [];

    await user.save();

    return true;
};


const refreshAccessToken = async (refreshToken) => {
    if (!refreshToken) {
        const error = new Error('Refresh token is required');
        error.statusCode = 401;
        throw error;
    }

    let decoded;

    try {
        decoded = jwt.verify(
            refreshToken,
            process.env.REFRESH_TOKEN_SECRET
        );
    } catch (error) {
        const err = new Error('Invalid or expired refresh token');
        err.statusCode = 401;
        throw err;
    }

    const user = await User.findById(decoded.id)
        .select('+refreshTokens');

    if (!user) {
        const error = new Error('User not found');
        error.statusCode = 401;
        throw error;
    }

    const tokenHash = hashToken(refreshToken);

    const sessionIndex = user.refreshTokens.findIndex(
        session => session.tokenHash === tokenHash
    );

    if (sessionIndex === -1) {
        const error = new Error('Refresh token is invalid');
        error.statusCode = 401;
        throw error;
    }

    const newAccessToken = createAccessToken(user._id);
    const newRefreshToken = createRefreshToken(user._id);

    user.refreshTokens[sessionIndex].tokenHash = hashToken(newRefreshToken);
    user.refreshTokens[sessionIndex].lastUsedAt = new Date();

    await user.save();

    return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken
    };
};
const logoutUser = async (userId, refreshToken) => {
    const user = await User.findById(userId)
        .select('+refreshTokens');

    if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
    }

    const tokenHash = hashToken(refreshToken);

    user.refreshTokens = user.refreshTokens.filter(
        session => session.tokenHash !== tokenHash
    );

    await user.save();

    return true;
};

const getActiveSessions = async (userId) => {
    const user = await User.findById(userId).select('+refreshTokens');

    if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
    }

    return user.refreshTokens.map(session => ({
        sessionId: session._id,
        userAgent: session.userAgent,
        ipAddress: session.ipAddress,
        createdAt: session.createdAt,
        lastUsedAt: session.lastUsedAt
    }));
};

const revokeSession = async (userId, sessionId) => {
    const user = await User.findById(userId).select('+refreshTokens');

    if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
    }

    const session = user.refreshTokens.id(sessionId);

    if (!session) {
        const error = new Error('Session not found');
        error.statusCode = 404;
        throw error;
    }

    session.deleteOne();

    await user.save();

    return true;
};

module.exports = { registerUser, loginUser, changePassword, forgotPassword, resetPassword, refreshAccessToken, logoutUser, getActiveSessions, revokeSession };
