const {
    Inventory,
    Product,
    Category
} = require('./reports.model');

// Stock Report
const getStockReport = async () => {
    return await Product.aggregate([
        {
            $lookup: {
                from: 'inventories',
                localField: '_id',
                foreignField: 'product',
                as: 'movements'
            }
        },
        {
            $addFields: {
                totalIn: {
                    $sum: {
                        $map: {
                            input: {
                                $filter: {
                                    input: '$movements',
                                    as: 'movement',
                                    cond: {
                                        $eq: ['$$movement.movementType', 'IN']
                                    }
                                }
                            },
                            as: 'movement',
                            in: '$$movement.quantity'
                        }
                    }
                },
                totalOut: {
                    $sum: {
                        $map: {
                            input: {
                                $filter: {
                                    input: '$movements',
                                    as: 'movement',
                                    cond: {
                                        $eq: ['$$movement.movementType', 'OUT']
                                    }
                                }
                            },
                            as: 'movement',
                            in: '$$movement.quantity'
                        }
                    }
                }
            }
        },
        {
            $addFields: {
                availableStock: {
                    $subtract: ['$totalIn', '$totalOut']
                }
            }
        },
        {
            $project: {
                _id: 1,
                name: 1,
                sku: 1,
                category: 1,
                unit: 1,
                totalIn: 1,
                totalOut: 1,
                availableStock: 1
            }
        }
    ]);
};

// Inventory Movement Report
const getMovementReport = async () => {
    return await Inventory.find()
        .populate('product', 'name sku')
        .populate('performedBy', 'name email')
        .sort({ createdAt: -1 });
};

const getLowStockReport = async (threshold = 10) => {
    const stockReport = await getStockReport();

    return stockReport.filter(
        product => product.availableStock <= threshold
    );
};

const getCategoryReport = async () => {
    return await Category.aggregate([
        {
            $lookup: {
                from: 'products',
                localField: '_id',
                foreignField: 'category',
                as: 'products'
            }
        },
        {
            $lookup: {
                from: 'inventories',
                let: { productIds: '$products._id' },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $in: ['$product', '$$productIds']
                            }
                        }
                    }
                ],
                as: 'movements'
            }
        },
        {
            $addFields: {
                totalProducts: { $size: '$products' },
                totalIn: {
                    $sum: {
                        $map: {
                            input: {
                                $filter: {
                                    input: '$movements',
                                    as: 'm',
                                    cond: { $eq: ['$$m.movementType', 'IN'] }
                                }
                            },
                            as: 'm',
                            in: '$$m.quantity'
                        }
                    }
                },
                totalOut: {
                    $sum: {
                        $map: {
                            input: {
                                $filter: {
                                    input: '$movements',
                                    as: 'm',
                                    cond: { $eq: ['$$m.movementType', 'OUT'] }
                                }
                            },
                            as: 'm',
                            in: '$$m.quantity'
                        }
                    }
                }
            }
        },
        {
            $addFields: {
                availableStock: {
                    $subtract: ['$totalIn', '$totalOut']
                }
            }
        },
        {
            $project: {
                name: 1,
                description: 1,
                totalProducts: 1,
                totalIn: 1,
                totalOut: 1,
                availableStock: 1
            }
        }
    ]);
};

module.exports = {
    getStockReport,
    getMovementReport,
    getLowStockReport,
    getCategoryReport
};