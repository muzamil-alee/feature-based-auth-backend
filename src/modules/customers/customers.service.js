
const mongoose = require('mongoose');
const Customer = require('./customers.model');

// Create customer
const createCustomer = async (customerData) => {
    const { name, email, phone, address } = customerData;

    if (!name || !name.trim()) {
        const error = new Error('Customer name is required');
        error.statusCode = 400;
        throw error;
    }

    if (email) {
        const existingCustomer = await Customer.findOne({
            email: email.trim().toLowerCase()
        });

        if (existingCustomer) {
            const error = new Error('Customer email already exists');
            error.statusCode = 409;
            throw error;
        }
    }

    return await Customer.create({
        name,
        email,
        phone,
        address
    });
};

// Get all customers
const getAllCustomers = async () => {
    return await Customer.find().sort({ createdAt: -1 });
};

// Get customer by ID
const getCustomerById = async (id) => {
    if (!mongoose.isValidObjectId(id)) {
        const error = new Error('Invalid customer ID');
        error.statusCode = 400;
        throw error;
    }

    const customer = await Customer.findById(id);

    if (!customer) {
        const error = new Error('Customer not found');
        error.statusCode = 404;
        throw error;
    }

    return customer;
};

module.exports = {
    createCustomer,
    getAllCustomers,
    getCustomerById
};
