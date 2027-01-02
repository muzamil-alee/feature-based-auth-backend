const purchaseOrdersService = require('./purchaseOrders.service');

// Create purchase order
const createPurchaseOrder = async (req, res, next) => {
    try {
        const purchaseOrder = await purchaseOrdersService.createPurchaseOrder({
            ...req.body,
            createdBy: req.user.id
        });

        res.status(201).json({
            message: 'Purchase order created successfully',
            purchaseOrder
        });
    } catch (error) {
        next(error);
    }
};

// Get all purchase orders
const getAllPurchaseOrders = async (req, res, next) => {
    try {
        const purchaseOrders =
            await purchaseOrdersService.getAllPurchaseOrders();

        res.status(200).json({
            message: 'Purchase orders fetched successfully',
            purchaseOrders
        });
    } catch (error) {
        next(error);
    }
};

// Get purchase order by ID
const getPurchaseOrderById = async (req, res, next) => {
    try {
        const purchaseOrder =
            await purchaseOrdersService.getPurchaseOrderById(
                req.params.id
            );

        res.status(200).json({
            message: 'Purchase order fetched successfully',
            purchaseOrder
        });
    } catch (error) {
        next(error);
    }
};

// Update purchase order status
const updatePurchaseOrderStatus = async (req, res, next) => {
    try {
        const purchaseOrder =
            await purchaseOrdersService.updatePurchaseOrderStatus(
                req.params.id,
                req.body.status
            );

        res.status(200).json({
            message: 'Purchase order status updated successfully',
            purchaseOrder
        });
    } catch (error) {
        next(error);
    }
};

// Receive purchase order items
const receivePurchaseOrder = async (req, res, next) => {
    try {
        const purchaseOrder =
            await purchaseOrdersService.receivePurchaseOrder(
                req.params.id,
                req.body.items,
                req.user.id
            );

        res.status(200).json({
            message: 'Purchase order items received successfully',
            purchaseOrder
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createPurchaseOrder,
    getAllPurchaseOrders,
    getPurchaseOrderById,
    updatePurchaseOrderStatus,
    receivePurchaseOrder
};