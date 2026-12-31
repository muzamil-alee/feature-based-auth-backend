const reportsService = require('./reports.service');

// Stock Report
const getStockReport = async (req, res, next) => {
    try {
        const report = await reportsService.getStockReport();

        res.status(200).json({
            message: 'Stock report generated successfully',
            report
        });
    } catch (error) {
        next(error);
    }
};

// Inventory Movement Report
const getMovementReport = async (req, res, next) => {
    try {
        const report = await reportsService.getMovementReport();

        res.status(200).json({
            message: 'Inventory movement report generated successfully',
            report
        });
    } catch (error) {
        next(error);
    }
};

// Low Stock Report
const getLowStockReport = async (req, res, next) => {
    try {
        const threshold = Number(req.query.threshold ?? 10);

        if (
            !Number.isInteger(threshold) ||
            threshold < 0
        ) {
            const error = new Error(
                'Threshold must be a non-negative whole number'
            );
            error.statusCode = 400;
            throw error;
        }

        const report = await reportsService.getLowStockReport(threshold);

        res.status(200).json({
            message: 'Low stock report generated successfully',
            threshold,
            report
        });
    } catch (error) {
        next(error);
    }
};

// Category-wise Report
const getCategoryReport = async (req, res, next) => {
    try {
        const report = await reportsService.getCategoryReport();

        res.status(200).json({
            message: 'Category report generated successfully',
            report
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getStockReport,
    getMovementReport,
    getLowStockReport,
    getCategoryReport
};