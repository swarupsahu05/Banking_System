const express = require ("express")

const cookieParser = require("cookie-parser")

const authRoutes = require("./src/routes/auth.routes")

const app = express() //create server instance




app.use(express.json())
app.use(cookieParser())

app.use("/api/auth", authRoutes)

module.exports = app