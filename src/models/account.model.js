const monngoose = require('mongoose');

const accountSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required:[ true, 'account ust be associated with a user'],
        index: true // for faster queries any searching based on userId
    },
    status: {
        enum:{
            values: ['active', 'frozen', 'closed'],
            message: "Status can be either 'active', 'frozen', or 'closed'"
        }
    },
    currency :{
        type: String,
        required: [true, 'Currency is required'],
        default: 'INR'
    }
},{
    timestamps: true
})

accountSchema.index({userId: 1, status: 1}, {unique: true}); // (compoundIndexing)Ensure unique combination of userId and status

 const accountModel = mongoose.model('Account', accountSchema);

module.exports = accountModel;