const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Import Routes
const authRoute = require('./routes/auth');
const achievementRoute = require('./routes/achievements');
const userRoute = require('./routes/users');
const statsRoute = require('./routes/stats');

dotenv.config();

const app = express();

// Middleware
app.use(express.json());
app.use(cors());
app.use('/uploads', express.static('uploads'));

// Route Middlewares
app.use('/api/auth', authRoute);
app.use('/api/achievements', achievementRoute);
app.use('/api/users', userRoute);
app.use('/api/stats', statsRoute);

// Specific routes (to be moved to separate files later if needed)
app.get('/', (req, res) => {
    res.send('Credit Point API is running');
});

// Connect to DB
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/credit-point';

mongoose.connect(MONGO_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('Could not connect to MongoDB', err));

app.listen(PORT, () => console.log(`Server up and running on port ${PORT}`));
