const router = require('express').Router();
const Achievement = require('../models/Achievement');
const { verifyToken, verifyRole } = require('../middleware/authMiddleware');
const multer = require('multer');
const path = require('path');

// Configure Multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png|pdf/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error('Only images and PDFs are allowed!'));
    }
});

// GET ALL ACHIEVEMENTS (Admin/Teacher: All, Student: Own)
router.get('/', verifyToken, async (req, res) => {
    try {
        let query = {};
        if (req.user.role === 'student') {
            query = { student: req.user._id };
        }
        // Teachers usually only see their class, but for now let's show all or filter by query params later
        // For simplicity, teachers see pending by default in frontend

        const achievements = await Achievement.find(query).populate('student', 'name department year').sort({ date: -1 });
        res.json(achievements);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// SUBMIT ACHIEVEMENT
router.post('/', verifyToken, verifyRole(['student']), upload.single('proof'), async (req, res) => {
    try {
        const achievement = new Achievement({
            title: req.body.title,
            student: req.user._id,
            type: req.body.type,
            level: req.body.level,
            date: req.body.date,
            description: req.body.description,
            proofUrl: req.file ? req.file.path : null,
            prize: req.body.prize
        });

        const savedAchievement = await achievement.save();
        res.json(savedAchievement);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// VERIFY ACHIEVEMENT (Approve/Reject)
router.patch('/:id/verify', verifyToken, verifyRole(['teacher', 'admin']), async (req, res) => {
    try {
        const { status, points } = req.body; // points are optional override

        // Default points logic if not provided
        let creditPoints = points || 0;
        if (status === 'approved' && !points) {
            const ach = await Achievement.findById(req.params.id);
            if (!ach) return res.status(404).json({ error: 'Achievement not found' });

            const basePoints = { 'College': 20, 'Inter-college': 40, 'State': 75, 'National': 150 };
            const typeMultiplier = { 'Technical': 1.5, 'Sports': 1.2, 'Cultural': 1.0, 'Seminar': 0.8 };

            const base = basePoints[ach.level] || 20;
            const multiplier = typeMultiplier[ach.type] || 1.0;

            creditPoints = Math.round(base * multiplier);
        }

        const updatedAchievement = await Achievement.findByIdAndUpdate(
            req.params.id,
            {
                status: status,
                points: status === 'approved' ? creditPoints : 0
            },
            { new: true }
        );
        res.json(updatedAchievement);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// GET STATISTICS (For dashboards)
router.get('/stats', verifyToken, async (req, res) => {
    try {
        // Basic stats implementation
        res.json({ message: "Stats endpoint" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
