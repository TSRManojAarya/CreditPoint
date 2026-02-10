const router = require('express').Router();
const User = require('../models/User');
const Achievement = require('../models/Achievement');
const { verifyToken, verifyRole } = require('../middleware/authMiddleware');

// ADMIN DASHBOARD STATS
router.get('/admin', verifyToken, verifyRole(['admin']), async (req, res) => {
    try {
        const totalUsers = await User.countDocuments({ role: 'student' });
        const totalAchievements = await Achievement.countDocuments();
        const pendingReviews = await Achievement.countDocuments({ status: 'pending' });

        const approvedAchievements = await Achievement.find({ status: 'approved' });
        const totalPoints = approvedAchievements.reduce((acc, curr) => acc + (curr.points || 0), 0);
        const avgCredits = totalUsers > 0 ? Math.round(totalPoints / totalUsers) : 0;

        // Category Distribution
        const categoryDist = await Achievement.aggregate([
            { $match: { status: 'approved' } },
            { $group: { _id: '$type', value: { $sum: 1 } } }
        ]).then(res => res.map(item => ({ label: item._id, value: item.value })));

        // Department Distribution
        const deptDist = await Achievement.aggregate([
            { $match: { status: 'approved' } },
            {
                $lookup: {
                    from: 'users',
                    localField: 'student',
                    foreignField: '_id',
                    as: 'studentInfo'
                }
            },
            { $unwind: '$studentInfo' },
            { $group: { _id: '$studentInfo.department', value: { $sum: '$points' } } }
        ]).then(res => res.map(item => ({ label: item._id, value: item.value })));

        res.json({
            totalUsers,
            totalAchievements,
            pendingReviews,
            avgCredits,
            categoryDist,
            deptDist
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// LEADERBOARD (Public for auth users)
router.get('/leaderboard', verifyToken, async (req, res) => {
    try {
        // Aggregate achievements to calculate total points per student
        const leaderboard = await Achievement.aggregate([
            { $match: { status: 'approved' } },
            {
                $group: {
                    _id: '$student',
                    totalPoints: { $sum: '$points' },
                    achievementCount: { $sum: 1 },
                    lastAchievement: { $max: '$date' }
                }
            },
            { $sort: { totalPoints: -1, lastAchievement: -1 } },
            {
                $lookup: {
                    from: 'users',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'studentInfo'
                }
            },
            { $unwind: '$studentInfo' },
            {
                $project: {
                    _id: '$_id',
                    name: '$studentInfo.name',
                    department: '$studentInfo.department',
                    year: '$studentInfo.year',
                    points: '$totalPoints',
                    achievementCount: '$achievementCount',
                    lastAchievement: '$lastAchievement'
                }
            }
        ]);

        res.json(leaderboard);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// TEACHER DASHBOARD STATS
router.get('/teacher', verifyToken, verifyRole(['teacher', 'admin']), async (req, res) => {
    try {
        const totalStudents = await User.countDocuments({ role: 'student' });
        const allAchievements = await Achievement.find();

        const pendingCount = allAchievements.filter(a => a.status === 'pending').length;

        const now = new Date();
        const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const verifiedThisMonth = allAchievements.filter(a =>
            a.status === 'approved' && new Date(a.updatedAt || a.date) >= firstDayOfMonth
        ).length;

        // Aggregation for Category Distribution (for the "Class Performance" chart)
        const categoryData = await Achievement.aggregate([
            { $match: { status: 'approved' } },
            { $group: { _id: '$type', value: { $sum: '$points' } } }
        ]).then(res => res.map(item => ({ label: item._id, value: item.value })));

        res.json({
            totalStudents,
            pendingCount,
            verifiedThisMonth,
            totalAchievements: allAchievements.length,
            categoryData
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
