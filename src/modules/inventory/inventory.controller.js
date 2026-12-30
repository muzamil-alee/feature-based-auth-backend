
const inventoryService = require('./inventory.service');

// Stock In
const addStock = async (req, res, next) => {
    try {
        const inventory = await inventoryService.addStock({
            ...req.body,
            performedBy: req.user.id
        });

        res.status(201).json({
            message: 'Stock added successfully',
            inventory
        });
    } catch (error) {
        next(error);
    }
};

// Stock Out
const removeStock = async (req, res, next) => {
    try {
        const inventory = await inventoryService.removeStock({
            ...req.body,
            performedBy: req.user.id
        });

        res.status(201).json({
            message: 'Stock removed successfully',
            inventory
        });
    } catch (error) {
        next(error);
    }
};

// Stock Balance
const getStockBalance = async (req, res, next) => {
    try {
        const stock = await inventoryService.getStockBalance();

        res.status(200).json({
            stock
        });
    } catch (error) {
        next(error);
    }
};

// Stock History
const getStockHistory = async (req, res, next) => {
    try {
        const history = await inventoryService.getStockHistory();

        res.status(200).json({
            history
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    addStock,
    removeStock,
    getStockBalance,
    getStockHistory
};
