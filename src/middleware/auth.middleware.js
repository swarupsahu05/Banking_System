const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");
const tokenBlackListModel = require("../models/blackList.model")

// Normal User Authentication Middleware
async function authMiddleware(req, res, next) {

    const token = req.cookies?.token ||
        req.headers.authorization?.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            status: "fail",
            message: "Unauthorized access. Token is missing."
        });
    }

    const isBlacklisted = await tokenBlackListModel.findOne({token})

    if (isBlacklisted){
        return res.status(401)({
            message: "Unauthorised access, token is invalid"
        })
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await userModel.findById(decoded.userId);

        if (!user) {
            return res.status(401).json({
                status: "fail",
                message: "User not found."
            });
        }

        req.user = user;

        return next();

    } catch (error) {
        return res.status(401).json({
            status: "fail",
            message: "Unauthorized access. Invalid token."
        });
    }
}


// System User Authentication Middleware
async function authSystemUserMiddleware(req, res, next) {

    const token = req.cookies?.token ||
        req.headers.authorization?.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            message: "Unauthorized access, token is missing."
        });
    }

    const isBlacklisted = await tokenBlackListModel.findOne({token})

    if (isBlacklisted){
        return res.status(401)({
            message: "Unauthorised access, token is invalid"
        })
    }

    try {

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await userModel
            .findById(decoded.userId)
            .select("+systemuser");

        // Check whether user exists
        if (!user) {
            return res.status(401).json({
                message: "User not found."
            });
        }

        // Check whether user is a system user
        if (!user.systemuser) {
            return res.status(403).json({
                message: "Forbidden access, not a system user."
            });
        }

        req.user = user;

        return next();

    } catch (error) {

        return res.status(401).json({
            message: "Unauthorized access. Invalid token."
        });

    }
}


module.exports = {
    authMiddleware,
    authSystemUserMiddleware
};