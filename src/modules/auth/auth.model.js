const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 2
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true,
        minlength: 8,
        select: false
    },
    role: {
        type: String,
        enum: [ 'admin', 'manager', 'staff', 'viewer' ],
        default: 'staff'
    },
    resetPasswordToken: {
        type: String,
        default: null
    },
    resetPasswordExpires: {
        type: Date,
        default: null
    },
    refreshTokens: [
    {
        tokenHash: {
            type: String,
            required: true
        },
        userAgent: {
            type: String,
            default: 'Unknown device'
        },
        ipAddress: {
            type: String,
            default: 'Unknown'
        },
        createdAt: {
            type: Date,
            default: Date.now
        },
        lastUsedAt: {
            type: Date,
            default: Date.now
        }
    }
]
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);