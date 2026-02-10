const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    type: {
        type: String,
        enum: ['Technical', 'Cultural', 'Sports', 'Seminar'],
        required: true,
    },
    level: {
        type: String,
        enum: ['College', 'Inter-college', 'State', 'National'],
        required: true,
    },
    date: {
        type: Date,
        required: true,
    },
    description: {
        type: String,
        maxlength: 200,
    },
    proofUrl: {
        type: String,
        // required: true, // Optional for now
    },
    prize: {
        type: Number,
        default: 0,
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected', 'postponed'],
        default: 'pending',
    },
    points: {
        type: Number,
        default: 0,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    }
});

module.exports = mongoose.model('Achievement', achievementSchema);
