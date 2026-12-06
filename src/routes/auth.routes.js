const express = require('express');
const authController = require("../controlers/auth.controller")

const router  = express.Router();


router.post("/register",authController.userRegisterController)

module.exports = router;