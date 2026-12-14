const mongoose = require('mongoose');
const ledgerModel = require("./ledger.model")

const accountSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Account must be associated with a user'],
        index: true
    },

    status: {
        type: String,
        enum: {
            values: ['active', 'frozen', 'closed'],
            message: "Status can be either 'active', 'frozen', or 'closed'"
        },
        default: 'active'
    },

    currency: {
        type: String,
        required: [true, 'Currency is required'],
        default: 'INR'
    }
}, {
    timestamps: true
});

accountSchema.index(
    { userId: 1, status: 1 },
    { unique: true }
);

accountSchema.methods.getBalance = async function (params) {
    const balanceData = await ledgerModel.aggregate([
        {$match: {amounnt: this._id}},
        {
            $group:{
                _id:null,
                totalDebits:{
                    $sum:{
                        $cond:[
                            {$eq : ["type", "debit"]},
                            "$amount",
                            0
                        ]
                    }
                },
                totalCreadit:{
                        $sum:{
                        $cond:[
                            {$eq : ["type", "creadit"]},
                            "$amount",
                            0
                        ]
                    }
                }

            }
        },
        {
            $project: {
                _id: 0,
                balance: {$subtract: ["totalCreadit", "totalDebit"]}

            }
        }
    ])

    if (balanceData.legth === 0){
        return 0
    }

    return balanceData [0].balance
}



const accountModel = mongoose.model('Account', accountSchema);

module.exports = accountModel;

//2:42:26