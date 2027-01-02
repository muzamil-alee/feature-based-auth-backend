const mongoose = require('mongoose');

const purchaseOrderItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },

    quantity: {
        type: Number,
        required: true,
        min: 1
    },

    receivedQuantity: {
        type: Number,
        default: 0,
        min: 0
    },

    unitPrice: {
        type: Number,
        required: true,
        min: 0
    }
});

const purchaseOrderSchema = new mongoose.Schema(
    {
        poNumber: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        supplier: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Supplier',
            required: true
        },

        items: {
            type: [purchaseOrderItemSchema],
            required: true,
            validate: {
                validator: items => items.length > 0,
                message: 'Purchase order must contain at least one item'
            }
        },

        status: {
            type: String,
            enum: [
                'draft',
                'ordered',
                'partially_received',
                'received',
                'cancelled'
            ],
            default: 'draft'
        },

        orderDate: {
            type: Date,
            default: Date.now
        },

        expectedDeliveryDate: {
            type: Date
        },

        notes: {
            type: String,
            trim: true
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('PurchaseOrder', purchaseOrderSchema);