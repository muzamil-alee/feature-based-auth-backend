const suppliersService = require('./suppliers.service');

// Create supplier
const createSupplier = async (req, res, next) => {
    try {
        const supplier = await suppliersService.createSupplier(req.body);

        res.status(201).json({
            message: 'Supplier created successfully',
            supplier
        });
    } catch (error) {
        next(error);
    }
};

// Get all suppliers
const getAllSuppliers = async (req, res, next) => {
    try {
        const suppliers = await suppliersService.getAllSuppliers();

        res.status(200).json({
            message: 'Suppliers fetched successfully',
            suppliers
        });
    } catch (error) {
        next(error);
    }
};

// Get supplier by ID
const getSupplierById = async (req, res, next) => {
    try {
        const supplier = await suppliersService.getSupplierById(
            req.params.id
        );

        res.status(200).json({
            message: 'Supplier fetched successfully',
            supplier
        });
    } catch (error) {
        next(error);
    }
};

// Update supplier
const updateSupplier = async (req, res, next) => {
    try {
        const supplier = await suppliersService.updateSupplier(
            req.params.id,
            req.body
        );

        res.status(200).json({
            message: 'Supplier updated successfully',
            supplier
        });
    } catch (error) {
        next(error);
    }
};

// Deactivate supplier
const deactivateSupplier = async (req, res, next) => {
    try {
        const supplier = await suppliersService.deactivateSupplier(
            req.params.id
        );

        res.status(200).json({
            message: 'Supplier deactivated successfully',
            supplier
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createSupplier,
    getAllSuppliers,
    getSupplierById,
    updateSupplier,
    deactivateSupplier
};