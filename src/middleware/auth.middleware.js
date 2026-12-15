const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");

async function authMiddleware(req, res, next) {

    const token = req.cookies.token || req.headers.authorization?.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            status: "fail",
            message: "Unauthorized access. Token is missing."
        });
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
async function authSystemUserMiddleware(req, res, next){
    const token = req.cookies.token || req.headers.authorization?.split("")[ 1]

    if (!token ){
        return res.status(401).json({
            message: "Unauthoriced access, token is missinng "
        })
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        const user = await userModel.findById(decoded.userId).select("+systemUser")
        if(!user.systemuser){
            return res.status(403).json({
                message: " Forbiddne access, not a system user " 
            })
        }
        req.user = user 

        return next()
    }
    catch (err){
        return res.status(401).json({
            message: "Unauthorized access, token is invalid"
        })
    }

}

module.exports = {
    authMiddleware,
    authSystemUserMiddleware
}; 

