const mongoose = require ('mongoose');

const ledgerSchema = new mongoose.Schema({
    account :{
        type: mongoose.Schema.Types.ObjectId,
        ref: "acount",
        required: [true,"ledger must be a associated with an account "],
        index : true,
        immutable: true
    },
    amount:{
        type: Number,
        required: [true, "Amount is required for ledger entry "],
        immutable: true
    },
    transaction : {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Transaction",
        required: [true,"ledger must be a associated with an account "],
        index : true,
        immutable: true
    },
    type : {
        type: String,
        enum: {
            values: ["creadit", "debit"],
            message: "Type can be either Creadit or Debit "
        },
        required: [true, "ledger type is required "],
        immutable:true
    }
})

function preventLedgerModification() {
    throw new Error ("Ledger entries are immutable and cannot be modified or deleted")
}

ledgerSchema.pre('findOneAndUpdate', preventLedgerModification);
ledgerSchema.pre('updateOne', preventLedgerModification);
ledgerSchema.pre('updateMany', preventLedgerModification);
ledgerSchema.pre('deleteOne', preventLedgerModification);
ledgerSchema.pre('deleteMany', preventLedgerModification);
ledgerSchema.pre('findOneAndDelete', preventLedgerModification);
ledgerSchema.pre('findOneAndReplace', preventLedgerModification);
ledgerSchema.pre('replaceOne', preventLedgerModification);


const ledgerModel = mongoose.model('Ledger', ledgerSchema);
module.exports = ledgerModel;
