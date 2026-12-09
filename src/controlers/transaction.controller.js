const transactionModel = require ("../models/transaction.model")

const ledgerModel = require("../models/ledger.model")

const accountModel = require ("../models/account.model")

const eamilService = require("../services/email.service")




async function createTransaction(req, res) {

    const {
        fromAccount,
        toAccount,
        amount,
        description
    } = req.body;
    if (!fromAccount ||!toAccount || !amount || !idemoptencykey){
        return res.status (400).json({
          message: "FromAccount, toAccount, amount and idemoptencykey are required " 
        })
    }
    const fromUserAccount = await accountModel.findOne({
        _id: fromAccount,
    })

    const toUserAccount = await accountModel.findOne({
        _id: toAccount,
    })

    if(! fromUserAccount || !toUserAccount ){
        return res.status(404).json({
            message: "Invalid fromAccount ot toAccount"
        })
    }
}

//2:16:26