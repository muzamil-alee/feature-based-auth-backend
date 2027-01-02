const express = require('express');
const authRoutes = require('./modules/auth/auth.routes');
const usersRoutes = require('./modules/users/users.routes');
const errorHandler = require('./middlewares/error.middleware');
const productsRoutes = require('./modules/products/products.routes');
const categoriesRoutes = require('./modules/categories/categories.routes');
const inventoryRoutes = require('./modules/inventory/inventory.routes');
const reportsRoutes = require('./modules/reports/reports.routes');
const suppliersRoutes = require('./modules/suppliers/suppliers.routes');
const purchaseOrdersRoutes = require('./modules/purchaseOrders/purchaseOrders.routes');
const customersRoutes = require('./modules/customers/customers.routes');

const app = express();

app.use(express.json());

app.get('/', (req, res) => {
    res.json({ message: 'Backend API is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/suppliers', suppliersRoutes);
app.use('/api/purchase-orders', purchaseOrdersRoutes);
app.use('/api/customers', customersRoutes);

app.use((req, res) => {
    res.status(404).json({ message: 'Route not found' });
});

app.use(errorHandler);

module.exports = app;
