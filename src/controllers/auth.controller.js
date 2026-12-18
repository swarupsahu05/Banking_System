
const userModel = require("../models/user.model");

const jwt = require("jsonwebtoken");
const emailService = require("../services/email.service");
const tokenBlackListModel = require("../models/blackList.model");

// User Register Controller
// POST /api/auth/register

async function userRegisterController(req, res) {
    const { username, email, name, password } = req.body;

    const isExist = await userModel.findOne({ email: email });

    if (isExist) {
        return res.status(400).json({
            status: "fail",
            message: "User already exists"
        });
    }

    const user = await userModel.create({
        email,
        username,
        password,
        name,
    });

    // Send registration email
    await emailService.sendRegistrationEmail(user.email, user.name);

    const token = jwt.sign(
        { userId: user._id },
        process.env.JWT_SECRET,
        { expiresIn: "3d" }
    );

    res.cookie("token", token);

    return res.status(201).json({
        user: {
            id: user._id,
            username: user.username,
            email: user.email,
            name: user.name,
        },
        token
    });
}

// User Login Controller
// POST /api/auth/login

async function userLoginController(req, res) {
    const { email, password } = req.body;

    const user = await userModel.findOne({ email }).select("+password");

    if (!user) {
        return res.status(401).json({
            message: "Email or password is incorrect"
        });
    }

    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
        return res.status(401).json({
            message: "Email or password is incorrect"
        });
    }

    const token = jwt.sign(
        { userId: user._id },
        process.env.JWT_SECRET,
        { expiresIn: "3d" }
    );

    res.cookie("token", token);

    return res.status(200).json({
        user: {
            id: user._id,
            username: user.username,
            email: user.email,
            name: user.name,
        },
        token
    });
}


async  function userLogoutController (req, res){

    const token = req.cookies.token || req.header.authorization?.split(" ")[ 1]

    if(!token){
        return res.status(400).json({
            message: "User loggged out successfully"
        })
    }
    res.cookie("token", "")

    await tokenBlackListModel.create({
        token : token
    })
    res.ststus(200).json ({
        message: "User logged out successfully"
    })
}



module.exports = {
    userRegisterController,
    userLoginController
};



//user login controller
///Post /api/auth/login
async function userLoginController(req, res){
    const {email, password} = req.body
    const user = await userModel.findOne({ email }).select("+password");

    if (!user){
        return res.status(401).json({
            message: "email Password is incorrect"
        })
    }

    const isPasswordValid = await user.comparePassword(password);

      
    if(!isPasswordValid){
        return res.status(401).json({
        message: "email Password is incorrect"
        })

    }
    const token = jwt.sign({userId: user._id}, process.env.JWT_SECRET, {expiresIn: "3d"})
    res.cookie("token", token, )
    res.status(200).json({
        user:{
            id: user._id,
            username: user.username,
            email: user.email,
            name: user.name,
        },
        token
    })

}


module.exports ={
    userRegisterController,
    userLoginController,
    userLogoutController
}

//1:23:25