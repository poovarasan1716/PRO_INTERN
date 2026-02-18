const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User, AuditLog } = require('../models');
const { registerSchema, loginSchema } = require('../middleware/validation');
require('dotenv').config();

// POST /register
router.post('/register', async (req, res) => {
    try {
        const { email, password } = registerSchema.parse(req.body);

        
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: 'Email already exists' });
        }

        
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({ email, password: hashedPassword });
        await user.save();

        res.status(201).json({ message: 'User registered successfully', userId: user._id });
    } catch (error) {
        res.status(400).json({ error: error.errors || error.message });
    }
});

// POST /login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = loginSchema.parse(req.body);

        const user = await User.findOne({ email });
        if (!user) {
          
            await AuditLog.create({ event_type: 'FAILED_LOGIN', details: `Failed login for: ${email}` });
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        
        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            await AuditLog.create({ event_type: 'FAILED_LOGIN', details: `Wrong password for: ${email}` });
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        
        const token = jwt.sign(
            { id: user._id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        await AuditLog.create({ event_type: 'LOGIN_SUCCESS', details: `User logged in: ${email}` });
        res.json({ token });
    } catch (error) {
        res.status(400).json({ error: error.errors || error.message });
    }
});

module.exports = router;
