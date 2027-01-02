
const customersService = require('./customers.service');

// Create customer
const createCustomer = async (req, res, next) => {
    try {
        const customer = await customersService.createCustomer(req.body);

        res.status(201).json({
            message: 'Customer created successfully',
            customer
        });
    } catch (error) {
        next(error);
    }
};

// Get all customers
const getAllCustomers = async (req, res, next) => {
    try {
        const customers = await customersService.getAllCustomers();

        res.status(200).json({
            message: 'Customers fetched successfully',
            customers
        });
    } catch (error) {
        next(error);
    }
};

// Get customer by ID
const getCustomerById = async (req, res, next) => {
    try {
        const customer = await customersService.getCustomerById(
            req.params.id
        );

        res.status(200).json({
            message: 'Customer fetched successfully',
            customer
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createCustomer,
    getAllCustomers,
    getCustomerById
};
