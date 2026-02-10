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

        // Define sample users
        const users = [
            {
                name: 'System Admin',
                email: 'admin@college.edu',
                password: 'admin123',
                role: 'admin'
            },
            {
                name: 'Dr. Sarah Johnson',
                email: 'teacher@college.edu',
                password: 'teacher123',
                role: 'teacher',
                department: 'Computer Science'
            },
            {
                name: 'John Smith',
                email: 'student@college.edu',
                password: 'student123',
                role: 'student',
                department: 'Computer Science',
                year: '3rd Year'
            },
            {
                name: 'Alice Johnson',
                email: 'alice@college.edu',
                password: 'student123',
                role: 'student',
                department: 'Computer Science',
                year: '2nd Year'
            },
            {
                name: 'Bob Williams',
                email: 'bob@college.edu',
                password: 'student123',
                role: 'student',
                department: 'Electronics',
                year: '3rd Year'
            },
            {
                name: 'Carol Davis',
                email: 'carol@college.edu',
                password: 'student123',
                role: 'student',
                department: 'Mechanical',
                year: '4th Year'
            },
            {
                name: 'David Brown',
                email: 'david@college.edu',
                password: 'student123',
                role: 'student',
                department: 'Computer Science',
                year: '1st Year'
            }
        ];

        // Process each user
        const createdUsers = {};
        for (const userData of users) {
            let user = await User.findOne({ email: userData.email });
            const hashedPassword = await argon2.hash(userData.password);

            if (user) {
                console.log(`Updating existing ${userData.role}: ${userData.email}`);
                user.password = hashedPassword;
                user.name = userData.name;
                user.role = userData.role;
                if (userData.department) user.department = userData.department;
                if (userData.year) user.year = userData.year;
                await user.save();
            } else {
                console.log(`Creating new ${userData.role}: ${userData.email}`);
                user = new User({
                    name: userData.name,
                    email: userData.email,
                    password: hashedPassword,
                    role: userData.role,
                    department: userData.department,
                    year: userData.year
                });
                await user.save();
            }

            if (userData.role === 'student') {
                createdUsers[userData.name] = user._id;
            }
        }

        // Create sample achievements
        console.log('\nCreating sample achievements...');

        const sampleAchievements = [
            {
                student: createdUsers['John Smith'],
                title: 'First Prize in Hackathon',
                type: 'Technical',
                level: 'National',
                date: new Date('2024-01-15'),
                description: 'Won first prize in national level hackathon',
                status: 'approved',
                points: 225
            },
            {
                student: createdUsers['John Smith'],
                title: 'Paper Presentation',
                type: 'Technical',
                level: 'State',
                date: new Date('2024-02-01'),
                description: 'Presented research paper at state conference',
                status: 'approved',
                points: 112
            },
            {
                student: createdUsers['Alice Johnson'],
                title: 'Cricket Tournament Winner',
                type: 'Sports',
                level: 'Inter-college',
                date: new Date('2024-01-20'),
                description: 'Won inter-college cricket tournament',
                status: 'approved',
                points: 48
            },
            {
                student: createdUsers['Alice Johnson'],
                title: 'Coding Competition',
                type: 'Technical',
                level: 'College',
                date: new Date('2024-02-05'),
                description: 'Second prize in college coding competition',
                status: 'approved',
                points: 30
            },
            {
                student: createdUsers['Bob Williams'],
                title: 'Cultural Fest Performance',
                type: 'Cultural',
                level: 'State',
                date: new Date('2024-01-25'),
                description: 'Outstanding performance in state cultural fest',
                status: 'approved',
                points: 75
            },
            {
                student: createdUsers['Carol Davis'],
                title: 'Design Competition',
                type: 'Technical',
                level: 'National',
                date: new Date('2024-01-10'),
                description: 'Won national design competition',
                status: 'approved',
                points: 225
            },
            {
                student: createdUsers['David Brown'],
                title: 'Seminar Participation',
                type: 'Seminar',
                level: 'College',
                date: new Date('2024-02-08'),
                description: 'Participated in technical seminar',
                status: 'approved',
                points: 16
            }
        ];

        for (const achData of sampleAchievements) {
            const existing = await Achievement.findOne({
                student: achData.student,
                title: achData.title
            });

            if (!existing) {
                const achievement = new Achievement(achData);
                await achievement.save();
                console.log(`Created achievement: ${achData.title}`);
            }
        }

        console.log('\n✅ Database seeding completed successfully!\n');
        console.log('Test Credentials:');
        console.log('─────────────────────────────────────');
        console.log('Admin:   admin@college.edu   / admin123');
        console.log('Teacher: teacher@college.edu / teacher123');
        console.log('Student: student@college.edu / student123');
        console.log('─────────────────────────────────────\n');

    } catch (err) {
        console.error('Error seeding database:', err);
    } finally {
        mongoose.disconnect();
        process.exit();
    }
};

seedDatabase();
