const userModel = require("../models/user.model")

const jwt = require("jsonwebtoken")

//user register controller 
//Post /api/auth/register

async function userRegisterController(req, res){
    const {username, email, name, password} = req.body
    const isExist = await userModel.findOne({email: email});

    if(isExist){
        return res.status(400).json({
            status: "fail",
            message: "User already exists"
        })
    }
    const user = await userModel.create({
        email,
        username,
        password,
        name,
    })

    const token = jwt.sign({userId: user._id}, process.env.JWT_SECRET, {expiresIn: "3d"})
    res.cookie("token", token, )
    res.status(201).json({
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
    userRegisterController
}