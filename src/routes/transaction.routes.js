const { Router } = require('express');

const authMiddleware = require('../middleware/auth.middleware');
const transactionController = require('../controllers/transaction.controller');

const transactionRoutes = Router();

/**
 * POST /api/transactions
 * Normal transfer between accounts (logged-in user)
 */
transactionRoutes.post(
    '/',
    authMiddleware.authMiddleware,
    transactionController.createTransaction
);

/**
 * POST /api/transactions/system/initial-funds
 * Create initial funds (system user only)
 */
transactionRoutes.post(
    '/system/initial-funds',
    authMiddleware.authSystemUserMiddleware,
    transactionController.createInitialFundsTransaction
);

module.exports = transactionRoutes;