const mongoose = require('mongoose');

const PurchaseOrder = require('./purchaseOrders.model');
const Supplier = require('../suppliers/suppliers.model');
const Product = require('../products/products.model');
const Inventory = require('../inventory/inventory.model');

// Create purchase order
const createPurchaseOrder = async (orderData) => {
    const {
        supplier,
        items,
        expectedDeliveryDate,
        notes,
        createdBy
    } = orderData;

    // Validate supplier ID
    if (!supplier || !mongoose.isValidObjectId(supplier)) {
        const error = new Error('Valid supplier ID is required');
        error.statusCode = 400;
        throw error;
    }

    // Check supplier exists and is active
    const existingSupplier = await Supplier.findById(supplier);

    if (!existingSupplier) {
        const error = new Error('Supplier not found');
        error.statusCode = 404;
        throw error;
    }

    if (!existingSupplier.isActive) {
        const error = new Error('Cannot create order for an inactive supplier');
        error.statusCode = 400;
        throw error;
    }

    // Validate items
    if (!Array.isArray(items) || items.length === 0) {
        const error = new Error('At least one product is required');
        error.statusCode = 400;
        throw error;
    }

    // Validate order items
    for (const item of items) {
        if (!item.product || !mongoose.isValidObjectId(item.product)) {
            const error = new Error('Invalid product ID');
            error.statusCode = 400;
            throw error;
        }

        if (
            !Number.isInteger(item.quantity) ||
            item.quantity <= 0
        ) {
            const error = new Error('Quantity must be a positive whole number');
            error.statusCode = 400;
            throw error;
        }

        if (
            typeof item.unitPrice !== 'number' ||
            !Number.isFinite(item.unitPrice) ||
            item.unitPrice < 0
        ) {
            const error = new Error('Unit price must be a valid non-negative number');
            error.statusCode = 400;
            throw error;
        }

        const existingProduct = await Product.findById(item.product);

        if (!existingProduct) {
            const error = new Error('Product not found');
            error.statusCode = 404;
            throw error;
        }

        if (!existingProduct.isActive) {
            const error = new Error('Cannot order an inactive product');
            error.statusCode = 400;
            throw error;
        }
    }

    // Prevent duplicate products in one order
    const productIds = items.map(item => item.product.toString());

    if (new Set(productIds).size !== productIds.length) {
        const error = new Error('Duplicate products are not allowed in one order');
        error.statusCode = 400;
        throw error;
    }

    // Generate purchase order number
    const poNumber = `PO-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

    const cleanItems = items.map(item => ({
        product: item.product,
        quantity: item.quantity,
        unitPrice: item.unitPrice
    }));

    // Create purchase order
    return await PurchaseOrder.create({
        poNumber,
        supplier,
        items: cleanItems,
        expectedDeliveryDate,
        notes,
        createdBy
    });
};

// Get all purchase orders
const getAllPurchaseOrders = async () => {
    return await PurchaseOrder.find()
        .populate('supplier', 'name contactPerson phone')
        .populate('items.product', 'name sku')
        .populate('createdBy', 'name email')
        .sort({ createdAt: -1 });
};

// Get purchase order by ID
const getPurchaseOrderById = async (id) => {
    if (!mongoose.isValidObjectId(id)) {
        const error = new Error('Invalid purchase order ID');
        error.statusCode = 400;
        throw error;
    }

    const purchaseOrder = await PurchaseOrder.findById(id)
        .populate('supplier', 'name contactPerson phone')
        .populate('items.product', 'name sku')
        .populate('createdBy', 'name email');

    if (!purchaseOrder) {
        const error = new Error('Purchase order not found');
        error.statusCode = 404;
        throw error;
    }

    return purchaseOrder;
};

const updatePurchaseOrderStatus = async (id, status) => {
    if (!mongoose.isValidObjectId(id)) {
        const error = new Error('Invalid purchase order ID');
        error.statusCode = 400;
        throw error;
    }

    const purchaseOrder = await PurchaseOrder.findById(id);

    if (!purchaseOrder) {
        const error = new Error('Purchase order not found');
        error.statusCode = 404;
        throw error;
    }

    if (purchaseOrder.status !== 'draft') {
        const error = new Error(
            'Only draft purchase orders can be updated'
        );
        error.statusCode = 400;
        throw error;
    }

    if (status !== 'ordered' && status !== 'cancelled') {
        const error = new Error('Invalid purchase order status');
        error.statusCode = 400;
        throw error;
    }

    purchaseOrder.status = status;

    await purchaseOrder.save();

    return purchaseOrder;
};

const receivePurchaseOrder = async (id, receivedItems, performedBy) => {
    if (!mongoose.isValidObjectId(id)) {
        const error = new Error('Invalid purchase order ID');
        error.statusCode = 400;
        throw error;
    }

    const session = await mongoose.startSession();

    try {
        await session.withTransaction(async () => {
            const purchaseOrder = await PurchaseOrder.findById(id).session(session);

            if (!purchaseOrder) {
                const error = new Error('Purchase order not found');
                error.statusCode = 404;
                throw error;
            }

            if (!['ordered', 'partially_received'].includes(purchaseOrder.status)) {
                const error = new Error(
                    'Only ordered or partially received purchase orders can receive items'
                );
                error.statusCode = 400;
                throw error;
            }

            if (!Array.isArray(receivedItems) || receivedItems.length === 0) {
                const error = new Error('Received items are required');
                error.statusCode = 400;
                throw error;
            }

            const receivedProductIds = new Set();
            const inventoryMovements = [];

            for (const item of receivedItems) {
                if (!item || !mongoose.isValidObjectId(item.product)) {
                    const error = new Error('Invalid product ID');
                    error.statusCode = 400;
                    throw error;
                }

                if (
                    typeof item.quantity !== 'number' ||
                    !Number.isInteger(item.quantity) ||
                    item.quantity <= 0
                ) {
                    const error = new Error(
                        'Received quantity must be a positive whole number'
                    );
                    error.statusCode = 400;
                    throw error;
                }

                const productId = item.product.toString();

                if (receivedProductIds.has(productId)) {
                    const error = new Error('Duplicate products are not allowed');
                    error.statusCode = 400;
                    throw error;
                }

                receivedProductIds.add(productId);

                const orderItem = purchaseOrder.items.find(
                    orderItem => orderItem.product.toString() === productId
                );

                if (!orderItem) {
                    const error = new Error(
                        'Product does not belong to this purchase order'
                    );
                    error.statusCode = 400;
                    throw error;
                }

                const remainingQuantity =
                    orderItem.quantity - orderItem.receivedQuantity;

                if (item.quantity > remainingQuantity) {
                    const error = new Error(
                        `Cannot receive more than remaining quantity: ${remainingQuantity}`
                    );
                    error.statusCode = 400;
                    throw error;
                }

                orderItem.receivedQuantity += item.quantity;

                inventoryMovements.push({
                    product: orderItem.product,
                    movementType: 'IN',
                    quantity: item.quantity,
                    note: `Received against PO ${purchaseOrder.poNumber}`,
                    performedBy
                });
            }

            await Inventory.insertMany(inventoryMovements, { session });

            const allItemsReceived = purchaseOrder.items.every(
                item => item.receivedQuantity === item.quantity
            );

            purchaseOrder.status = allItemsReceived
                ? 'received'
                : 'partially_received';

            await purchaseOrder.save({ session });
        });

        return await PurchaseOrder.findById(id)
            .populate('supplier', 'name contactPerson phone')
            .populate('items.product', 'name sku')
            .populate('createdBy', 'name email');

    } finally {
        await session.endSession();
    }
};

module.exports = {
    createPurchaseOrder,
    getAllPurchaseOrders,
    getPurchaseOrderById,
    updatePurchaseOrderStatus,
    receivePurchaseOrder
};