const router = require('express').Router();
const User = require('../models/User');
const argon2 = require('argon2');
const jwt = require('jsonwebtoken');

// REGISTER
router.post('/register', async (req, res) => {
    try {
        // Check if user exists
        const emailExist = await User.findOne({ email: req.body.email });
        if (emailExist) return res.status(400).json({ error: 'Email already exists' });

        // Hash password
        const hashedPassword = await argon2.hash(req.body.password);

        // Create user
        const user = new User({
            name: req.body.name,
            email: req.body.email,
            password: hashedPassword,
            role: req.body.role || 'student',
            department: req.body.department,
            year: req.body.year
        });

        const savedUser = await user.save();
        res.json({ user: savedUser._id });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// LOGIN
router.post('/login', async (req, res) => {
    try {
        // Check if user exists
        const user = await User.findOne({ email: req.body.email });
        if (!user) return res.status(400).json({ error: 'Email is not found' });

        // Check password
        const validPass = await argon2.verify(user.password, req.body.password);
        if (!validPass) return res.status(400).json({ error: 'Invalid password' });

        // Create and assign token
        const token = jwt.sign(
            { _id: user._id, role: user.role, name: user.name },
            process.env.JWT_SECRET || 'secret_key',
            { expiresIn: '1d' }
        );

        res.header('Authorization', token).json({
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

module.exports = router;
