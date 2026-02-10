const mongoose = require('mongoose');
const dotenv = require('dotenv');
const argon2 = require('argon2');
const User = require('./models/User');
const Achievement = require('./models/Achievement');

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/credit-point';

const seedDatabase = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Connected to MongoDB');

        // Clear existing data
        await User.deleteMany({});
        await Achievement.deleteMany({});
        console.log('Cleared existing data');

        // Hash passwords
        const adminPassword = await argon2.hash('admin123');
        const teacherPassword = await argon2.hash('teacher123');
        const studentPassword = await argon2.hash('student123');

        // Create admin
        const admin = new User({
            name: 'System Admin',
            email: 'admin@college.edu',
            password: adminPassword,
            role: 'admin',
            department: 'Administration',
            year: 'N/A'
        });
        await admin.save();
        console.log('Created admin');

        // Create teacher
        const teacher = new User({
            name: 'Dr. Sarah Johnson',
            email: 'teacher@college.edu',
            password: teacherPassword,
            role: 'teacher',
            department: 'Computer Science',
            year: 'N/A'
        });
        await teacher.save();
        console.log('Created teacher');

        // Generate 64 students
        const departments = ['Computer Science', 'Electronics', 'Mechanical', 'Civil'];
        const years = ['1st Year', '2nd Year', '3rd Year', '4th Year'];
        const firstNames = ['John', 'Emma', 'Michael', 'Sophia', 'William', 'Olivia', 'James', 'Ava',
            'Robert', 'Isabella', 'David', 'Mia', 'Richard', 'Charlotte', 'Joseph', 'Amelia'];
        const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
            'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas'];

        const students = [];

        for (let i = 0; i < 64; i++) {
            const firstName = firstNames[i % firstNames.length];
            const lastName = lastNames[Math.floor(i / firstNames.length) % lastNames.length];
            const name = `${firstName} ${lastName}`;
            const dept = departments[i % departments.length];
            const year = years[Math.floor(i / 16)];

            const student = new User({
                name: name,
                email: `student${i + 1}@college.edu`,
                password: studentPassword,
                role: 'student',
                department: dept,
                year: year
            });

            const savedStudent = await student.save();
            students.push(savedStudent);
        }
        console.log('Created 64 students');

        // Create varied achievements for students
        const achievementTypes = ['Technical', 'Sports', 'Cultural', 'Seminar'];
        const achievementLevels = ['College', 'Inter-college', 'State', 'National'];
        const achievementTitles = {
            'Technical': ['Hackathon Winner', 'Coding Competition', 'Project Exhibition', 'Tech Fest', 'Paper Presentation'],
            'Sports': ['Cricket Tournament', 'Football Championship', 'Athletics Meet', 'Basketball League', 'Badminton Tournament'],
            'Cultural': ['Dance Competition', 'Music Fest', 'Drama Performance', 'Art Exhibition', 'Singing Competition'],
            'Seminar': ['Workshop Participation', 'Conference Attendance', 'Guest Lecture', 'Technical Seminar', 'Industry Visit']
        };

        // Create achievements for top 50 students (varied distribution)
        for (let i = 0; i < 50; i++) {
            const student = students[i];
            const numAchievements = Math.max(1, Math.floor(Math.random() * 5)); // 1-4 achievements per student

            for (let j = 0; j < numAchievements; j++) {
                const type = achievementTypes[Math.floor(Math.random() * achievementTypes.length)];
                const level = achievementLevels[Math.floor(Math.random() * achievementLevels.length)];
                const titles = achievementTitles[type];
                const title = titles[Math.floor(Math.random() * titles.length)];

                // Calculate points
                const basePoints = { 'College': 20, 'Inter-college': 40, 'State': 75, 'National': 150 };
                const typeMultiplier = { 'Technical': 1.5, 'Sports': 1.2, 'Cultural': 1.0, 'Seminar': 0.8 };
                const points = Math.round(basePoints[level] * typeMultiplier[type]);

                // Random date within last 6 months
                const daysAgo = Math.floor(Math.random() * 180);
                const date = new Date();
                date.setDate(date.getDate() - daysAgo);

                const achievement = new Achievement({
                    student: student._id,
                    title: `${title} - ${level}`,
                    type: type,
                    level: level,
                    date: date,
                    description: `Participated in ${title} at ${level} level`,
                    status: 'approved',
                    points: points,
                    proofUrl: null
                });

                await achievement.save();
            }
        }
        console.log('Created sample achievements for 50 students');

        // Create a few pending achievements
        const pendingAchievements = [
            {
                student: students[5]._id,
                title: 'Pending Hackathon Submission',
                type: 'Technical',
                level: 'State',
                date: new Date(),
                description: 'Won second prize in state-level hackathon',
                status: 'pending',
                points: 0,
                proofUrl: null
            },
            {
                student: students[10]._id,
                title: 'Pending Sports Achievement',
                type: 'Sports',
                level: 'Inter-college',
                date: new Date(),
                description: 'First place in inter-college cricket tournament',
                status: 'pending',
                points: 0,
                proofUrl: null
            }
        ];

        for (const achData of pendingAchievements) {
            const achievement = new Achievement(achData);
            await achievement.save();
        }
        console.log('Created pending achievements');

        console.log('\n✅ Database seeded successfully!\n');
        console.log('📊 Summary:');
        console.log('- 1 Admin account');
        console.log('- 1 Teacher account');
        console.log('- 64 Student accounts');
        console.log('- ~150+ Achievements (50 students with 1-4 achievements each)');
        console.log('- 2 Pending achievements for verification\n');
        console.log('🔑 Login Credentials:');
        console.log('Admin: admin@college.edu / admin123');
        console.log('Teacher: teacher@college.edu / teacher123');
        console.log('Students: student1@college.edu to student64@college.edu / student123\n');

    } catch (err) {
        console.error('Error seeding database:', err);
    } finally {
        mongoose.disconnect();
        process.exit();
    }
};

seedDatabase();
