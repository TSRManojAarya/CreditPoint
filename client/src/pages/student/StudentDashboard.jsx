import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, TrendingUp, Star, Target } from 'lucide-react';
import StatsCard from '../../components/dashboard/StatsCard';
import RecentActivity from '../../components/dashboard/RecentActivity';
import api from '../../api';
import './Student.css';

const StudentDashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState([
        { title: 'Total Credits', value: '0', icon: Star, color: 'bg-yellow-500', trend: 0 },
        { title: 'Global Rank', value: '--', icon: TrendingUp, color: 'bg-blue-500', trend: 0 },
        { title: 'Achievements', value: '0', icon: Award, color: 'bg-purple-500', trend: 0 },
        { title: 'Next Goal', value: '100', icon: Target, color: 'bg-green-500', trend: 0 },
    ]);
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await api.get('/achievements');
                const data = res.data;

                const totalCredits = data.filter(a => a.status === 'approved').reduce((acc, curr) => acc + (curr.points || 0), 0);
                const totalAchievements = data.length;

                setStats(prev => [
                    { ...prev[0], value: totalCredits },
                    { ...prev[1], value: '#12' }, // Mock rank for now
                    { ...prev[2], value: totalAchievements },
                    { ...prev[3], value: '500' },
                ]);

                setActivities(data.map(item => ({
                    title: item.title,
                    description: item.description,
                    date: new Date(item.date).toLocaleDateString(),
                    status: item.status,
                    category: item.type
                })).slice(0, 5));
            } catch (err) {
                console.error('Failed to fetch data', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return <div>Loading...</div>;

    return (
        <div className="student-dashboard">
            <div className="dashboard-header">
                <div>
                    <h1 className="header-title">Student Dashboard</h1>
                    <p className="header-subtitle">Welcome back! Here's your progress overview.</p>
                </div>
                <button
                    className="action-btn"
                    onClick={() => navigate('/upload')}
                >
                    + Add Achievement
                </button>
            </div>

            {/* Stats Grid */}
            <div className="stats-grid">
                {stats.map((stat, index) => (
                    <StatsCard key={index} {...stat} />
                ))}
            </div>

            <div className="content-grid">
                {/* Main Chart Area (Placeholder) */}
                <div className="chart-card">
                    <div className="chart-header">
                        <h3 className="chart-title">Credit Growth</h3>
                        <select className="chart-select">
                            <option>This Sem</option>
                            <option>This Year</option>
                            <option>All Time</option>
                        </select>
                    </div>
                    <div className="chart-placeholder">
                        Chart Placeholder (Use Recharts or Chart.js)
                    </div>
                </div>

                {/* Right Sidebar */}
                <div>
                    <RecentActivity activities={activities} />
                </div>
            </div>
        </div>
    );
};

export default StudentDashboard;
