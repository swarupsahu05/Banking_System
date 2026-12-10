const transactionModel = require ("../models/transaction.model")

const ledgerModel = require("../models/ledger.model")

const accountModel = require ("../models/account.model")

const 	emailService = require("../services/email.service")


async function createTransaction(req, res) {

    const {
        fromAccount,
        toAccount,
        amount,
        description
    } = req.body;

    if (!fromAccount ||!toAccount || !amount || !idempotencyKey){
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

    //validate idempotency key 

    const isTransactionAlreadyExists = await transactionModel.findOne({
        idempotencyKey: idemoptencykey
    })

    if (isTransactionAlreadyExists){
        if (isTransactionAlreadyExists.status === "completed"){
          return  res.status(200).json({
                message: "Transaction already processd",
                transaction : isTransactionAlreadyExists
            })
        }
        if(isTransactionAlreadyExists.status === "pending"){
            return res.status(200).json({
                message: "transaction is still processing"

            })
        }
        if(isTransactionAlreadyExists.status === "failed"){
           return res.status(500).json({
                message:"Transaction proaessing is failed "
            })
        }
        if(isTransactionAlreadyExists.status === "reversed"){
          return  res.status(500).json({
                message: "transaction was reversed retry please "
            })
        }
    }

    if (fromUserAccount.status !== "Active" || toUserAccount .status !="activate"){
        return res.status(400).json({
            messsage :"both fromaccount and toAccount ust be Active to process transaction"

        })
    }

    //Drive sender balance from ledger 
    const balance = await fromUserAccount.getBalance()
}

