const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');



const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    email:{
        type: String,
        required: [true, 'Email is required for creating a user '],
        unique: true,
        trim: true,
        lowercase: true,
        match: [/\S+@\S+\.\S+/, 'Please use a valid email address'], 
        unique: [true, 'Email already exists'],
    },
    name:{
        type: String,
        required: [true, 'Name is required for creating a account '],
        trim: true,
    },
    password: {
        type: String,
        required: [true, 'Password is required for creating a user'],
        minlength: [6, 'Password must be at least 6 characters long'],
        select: false, // Exclude password from query results by default
    },
    systemuser: {
        type: Boolean,
        default: false,
        immutable: true,
        select: false
    }

},{
    timestamps: true, // Automatically add createdAt and updatedAt fields
})

userSchema.pre("save", async function (next) {

     if (!this.isModified("password")){
        return
     }
     const hash = await bcrypt.hash(this.password, 10);
     this.password = hash;
     return 
}) 
userSchema.methods.comparePassword = async function (password) {
    return await bcrypt.compare(password, this.password);
}

const userModel = mongoose.model('user', userSchema);
module.exports = userModel;