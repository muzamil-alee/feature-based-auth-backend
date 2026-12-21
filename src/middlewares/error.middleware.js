const errorHandler = (err, req, res, next) => {
    console.error(err);

    if (err.code === 11000) {
        return res.status(409).json({ message: 'Email is already registered' });
    }

    const statusCode = err.statusCode || 500;

    return res.status(statusCode).json({
        message: statusCode === 500 ? 'Internal server error' : err.message
    });
};

module.exports = errorHandler;
