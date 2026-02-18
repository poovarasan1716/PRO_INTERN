const { z } = require('zod');


const registerSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
});

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string(),
});

const paymentSchema = z.object({
    amount: z.number().positive(),
    currency: z.string().length(3), 
    merchant_id: z.string(),
});


const validateRequest = (schema) => (req, res, next) => {
    try {
        schema.parse(req.body);
        next();
    } catch (err) {
        if (err instanceof z.ZodError) {
            return res.status(400).json({ errors: err.errors });
        }
        next(err);
    }
};

module.exports = {
    registerSchema,
    loginSchema,
    paymentSchema,
    validateRequest,
};
