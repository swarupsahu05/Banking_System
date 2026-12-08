const express = require('express');

const accountController = require("../controlers/account.controller");

const { authMiddleware } = require("../middleware/auth.middleware");



const router = express.Router();

// Create Account
router.post(
    "/create",
    authMiddleware,
    accountController.createAccountController
);

module.exports = router;

//1:56:23