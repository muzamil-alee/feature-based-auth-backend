const Supplier = require('./suppliers.model');

// Create supplier
const createSupplier = async (supplierData) => {
    const { name, email } = supplierData;

    const existingSupplier = await Supplier.findOne({
        name: { $regex: `^${name}$`, $options: 'i' }
    });

    if (existingSupplier) {
        const error = new Error('Supplier already exists');
        error.statusCode = 409;
        throw error;
    }

    return await Supplier.create(supplierData);
};

// Get all suppliers
const getAllSuppliers = async () => {
    return await Supplier.find().sort({ createdAt: -1 });
};

// Get supplier by ID
const getSupplierById = async (id) => {
    const supplier = await Supplier.findById(id);

    if (!supplier) {
        const error = new Error('Supplier not found');
        error.statusCode = 404;
        throw error;
    }

    return supplier;
};

// Update supplier
const updateSupplier = async (id, updateData) => {
    const supplier = await getSupplierById(id);

    const allowedFields = [
        'name',
        'contactPerson',
        'email',
        'phone',
        'address'
    ];

    allowedFields.forEach(field => {
        if (updateData[field] !== undefined) {
            supplier[field] = updateData[field];
        }
    });

    await supplier.save();

    return supplier;
};

// Deactivate supplier
const deactivateSupplier = async (id) => {
    const supplier = await getSupplierById(id);

    if (!supplier.isActive) {
        const error = new Error('Supplier is already inactive');
        error.statusCode = 400;
        throw error;
    }

    supplier.isActive = false;

    await supplier.save();

    return supplier;
};

module.exports = {
    createSupplier,
    getAllSuppliers,
    getSupplierById,
    updateSupplier,
    deactivateSupplier
};