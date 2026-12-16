const transactionModel = require("../models/transaction.model");
const ledgerModel = require("../models/ledger.model");
const accountModel = require("../models/account.model");
const emailService = require("../services/email.service");
const mongoose = require("mongoose");

async function createTransaction(req, res) {
  const { fromAccount, toAccount, amount, description, idempotencyKey } = req.body;

  // 1. Validate input
  if (!fromAccount || !toAccount || !amount || !idempotencyKey) {
    return res.status(400).json({
      message: "fromAccount, toAccount, amount and idempotencyKey are required",
    });
  }

  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    return res.status(400).json({ message: "Amount must be a positive number" });
  }

  if (fromAccount === toAccount) {
    return res.status(400).json({ message: "Cannot transfer to the same account" });
  }

  // 2. Validate accounts
  const fromUserAccount = await accountModel.findOne({ _id: fromAccount });
  const toUserAccount = await accountModel.findOne({ _id: toAccount });

  if (!fromUserAccount || !toUserAccount) {
    return res.status(404).json({ message: "Invalid fromAccount or toAccount" });
  }

  // 3. Idempotency check
  const existing = await transactionModel.findOne({ idempotencyKey });

  if (existing) {
    switch (existing.status) {
      case "completed":
        return res.status(200).json({
          message: "Transaction already processed",
          transaction: existing,
        });
      case "pending":
        return res.status(200).json({ message: "Transaction is still processing" });
      case "failed":
        return res.status(500).json({ message: "Transaction processing failed" });
      case "reversed":
        return res.status(500).json({ message: "Transaction was reversed, please retry" });
    }
  }

  // 4. Account status check
  if (fromUserAccount.status !== "active" || toUserAccount.status !== "active") {
    return res.status(400).json({
      message: "Both fromAccount and toAccount must be Active to process transaction",
    });
  }

  // 5. Derive sender balance from ledger
  const balance = await fromUserAccount.getBalance();
  if (balance < amount) {
    return res.status(400).json({
      message: `Insufficient balance. Current balance is ${balance}. Requested amount is ${amount}`,
    });
  }

  // 6. Create transaction + ledger entries atomically
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const [transaction] = await transactionModel.create(
      [
        {
          fromAccount,
          toAccount,
          amount,
          description,
          idempotencyKey,
          status: "pending",
        },
      ],
      { session }
    );

    await ledgerModel.create(
      [
        { account: fromAccount, amount, transaction: transaction._id, type: "debit" },
        { account: toAccount, amount, transaction: transaction._id, type: "credit" },
      ],
      { session, ordered: true }
    );

    transaction.status = "completed";
    await transaction.save({ session });

    await session.commitTransaction();

    // 7. Notify (after commit; a failed email must not fail the request)
    try {
      await emailService.sendTransactionEmail(req.user.email, req.user.name, toAccount, amount);
    } catch (emailErr) {
      console.error("Email notification failed:", emailErr);
    }

    return res.status(201).json({
      message: "Transaction completed successfully",
      transaction,
    });
  } catch (err) {
    await session.abortTransaction();

    // Duplicate idempotencyKey from a concurrent request
    if (err.code === 11000) {
      return res.status(409).json({ message: "Duplicate request, transaction already in progress" });
    }

    console.error("Transaction failed:", err);
    return res.status(500).json({ message: "Transaction failed" });
  } finally {
    session.endSession();
  }
}

async function createInitialFundsTransaction(req, res) {
    const { toAccount, amount, idempotencyKey } = req.body

    if (!toAccount || !amount || !idempotencyKey) {
        return res.status(400).json({
            message: "toAccount, amount and idempotencyKey are required"
        })
    }

    const toUserAccount = await accountModel.findOne({
        _id: toAccount,
    })

    if (!toUserAccount) {
        return res.status(400).json({
            message: "Invalid toAccount"
        })
    }

    const fromUserAccount = await accountModel.findOne({
        user: req.user._id
    })

    if (!fromUserAccount) {
        return res.status(400).json({
            message: "System user account not found"
        })
    }

    const session = await mongoose.startSession()
    session.startTransaction()

    const transaction = new transactionModel({
        fromAccount: fromUserAccount._id,
        toAccount,
        amount,
        idempotencyKey,
        status: "PENDING"
    })

    const debitLedgerEntry = await ledgerModel.create([ {
        account: fromUserAccount._id,
        amount: amount,
        transaction: transaction._id,
        type: "DEBIT"
    } ], { session })

    await new Promise((resolve) => {
    setTimeout(resolve, 1000);
    });
    const creditLedgerEntry = await ledgerModel.create([ {
        account: toAccount,
        amount: amount,
        transaction: transaction._id,
        type: "CREDIT"
    } ], { session })

    transaction.status = "COMPLETED"
    await transaction.save({ session })

    await session.commitTransaction()
    session.endSession()

    return res.status(201).json({
        message: "Initial funds transaction completed successfully",
        transaction: transaction
    })


}
module.exports = {
  createTransaction,
  createInitialFundsTransaction
};