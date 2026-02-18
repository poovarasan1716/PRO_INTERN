const express = require('express');
const router = express.Router();
const { Transaction, AuditLog } = require('../models');
const authenticateToken = require('../middleware/auth');
const { paymentSchema } = require('../middleware/validation');


router.post('/', authenticateToken, async (req, res) => {
    try {
        const { amount, currency, merchant_id } = paymentSchema.parse(req.body);
        const userId = req.user.id;


        const oneMinuteAgo = new Date(Date.now() - 60000);

        const duplicate = await Transaction.findOne({
            user_id: userId,
            amount,
            merchant_id,
            timestamp: { $gt: oneMinuteAgo }
        });

        if (duplicate) {
            await AuditLog.create({ event_type: 'DUPLICATE_PAYMENT', details: `User ${userId} duplicate payment to ${merchant_id}` });
            return res.status(409).json({ error: 'Duplicate transaction detected. Please wait a moment.' });
        }


        const transaction = new Transaction({
            user_id: userId,
            amount,
            currency,
            merchant_id,
            status: 'COMPLETED'
        });
        await transaction.save();

        res.status(201).json({ message: 'Payment processed successfully', transactionId: transaction._id });
    } catch (error) {
        res.status(400).json({ error: error.errors || error.message });
    }
});


router.get('/history', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;
        const transactions = await Transaction.find({ user_id: userId }).sort({ timestamp: -1 });
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
