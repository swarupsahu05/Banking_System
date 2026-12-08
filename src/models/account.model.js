const mongoose = require('mongoose');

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

const accountModel = mongoose.model('Account', accountSchema);

module.exports = accountModel;