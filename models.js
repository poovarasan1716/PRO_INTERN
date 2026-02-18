const mongoose = require('mongoose');


const userSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    created_at: { type: Date, default: Date.now }
});


const transactionSchema = new mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true },
    currency: { type: String, required: true },
    merchant_id: { type: String, required: true },
    status: { type: String, default: 'COMPLETED' },
    timestamp: { type: Date, default: Date.now }
});


const auditLogSchema = new mongoose.Schema({
    event_type: { type: String, required: true },
    details: { type: String },
    timestamp: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const Transaction = mongoose.model('Transaction', transactionSchema);
const AuditLog = mongoose.model('AuditLog', auditLogSchema);

module.exports = { User, Transaction, AuditLog };
