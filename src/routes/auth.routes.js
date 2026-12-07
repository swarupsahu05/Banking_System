const express = require('express');
const authController = require("../controlers/auth.controller")

const router  = express.Router();


router.post("/register",authController.userRegisterController)

router.post("/login",authController.userLoginController)

module.exports = router;