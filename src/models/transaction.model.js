const mongoose = require('mongoose');



const transactionSchema = new mongoose.Schema({
    fromAccount :{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        required: true,
        index: true
    },
    toAccount :{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        required: true,
        index: true
    },
    status: {
        type: String,
        enum: {
            values: ['pending', 'completed', 'failed', 'reversed'],
            message: "Status can be either pending complete faild or reversed",

        },
        default: "pending"
    },
    amount:{
        type: Number,
        required: [true, "Amount is required for creation a transaction "],
        min : [0, 'transaction annount can be negative ']
    },
    idempotencyKey: {
        type: String,
        required: [true, "Idempotency key required for creation a transation "],
        index: true,
        unique: true
    }

},{
    timestamps: true
})

const transactionModel = mongoose.model("transaction", transactionSchema)

module.exports = transactionModel