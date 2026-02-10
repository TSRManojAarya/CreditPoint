const router = require('express').Router();
const User = require('../models/User');
const argon2 = require('argon2');
const { verifyToken, verifyRole } = require('../middleware/authMiddleware');

// GET ALL USERS (Admin only)
router.get('/', verifyToken, verifyRole(['admin']), async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET SINGLE USER (Admin only)
router.get('/:id', verifyToken, verifyRole(['admin']), async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// CREATE USER (Admin only)
router.post('/', verifyToken, verifyRole(['admin']), async (req, res) => {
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
        const userResponse = savedUser.toObject();
        delete userResponse.password;
        res.json(userResponse);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// UPDATE USER (Admin only)
router.put('/:id', verifyToken, verifyRole(['admin']), async (req, res) => {
    try {
        const updateData = {
            name: req.body.name,
            email: req.body.email,
            role: req.body.role,
            department: req.body.department,
            year: req.body.year
        };

        // If password is provided, hash it
        if (req.body.password) {
            updateData.password = await argon2.hash(req.body.password);
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        ).select('-password');

        if (!updatedUser) return res.status(404).json({ error: 'User not found' });
        res.json(updatedUser);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// DELETE USER (Admin only)
router.delete('/:id', verifyToken, verifyRole(['admin']), async (req, res) => {
    try {
        const deletedUser = await User.findByIdAndDelete(req.params.id);
        if (!deletedUser) return res.status(404).json({ error: 'User not found' });
        res.json({ message: 'User deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
