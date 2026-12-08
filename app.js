const express = require ("express")

const cookieParser = require("cookie-parser")


const authRoutes = require("./src/routes/auth.routes")//Routs
const accountRoutes = require("./src/routes/account.routes")//Routs



const app = express() //create server instance

app.use(express.json())
app.use(cookieParser())

app.use("/api/auth", authRoutes)//user Routes
app.use("/api/account", accountRoutes)//User Account Routes

module.exports = app