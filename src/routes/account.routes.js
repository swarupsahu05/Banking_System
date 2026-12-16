const express = require('express');

const accountController = require("../controllers/account.controller");

const { authMiddleware } = require("../middleware/auth.middleware");

const router = express.Router();

// Create Account
router.post(
    "/create",
    authMiddleware,
    accountController.createAccountController
);

// Get All Accounts of Logged-in User
router.get(
    "/",
    authMiddleware,
    accountController.getUserAccountsController
);

// Get Account Balance
router.get(
    "/balance/:accountId",
    authMiddleware,
    accountController.getAccountBalanceController
);

module.exports = router;