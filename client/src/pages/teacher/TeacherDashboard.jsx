import React, { useEffect, useState } from 'react';
import { Users, FileText, CheckCircle, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import StatsCard from '../../components/dashboard/StatsCard';
import DashboardChart from '../../components/dashboard/DashboardChart';
import api from '../../api';
import './Teacher.css';

const TeacherDashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState([
        { title: 'Total Students', value: '0', icon: Users, color: 'bg-blue-500', trend: 0 },
        { title: 'Pending Reviews', value: '0', icon: Clock, color: 'bg-yellow-500', trend: 0 },
        { title: 'Verified This Month', value: '0', icon: CheckCircle, color: 'bg-green-500', trend: 0 },
        { title: 'Total Achievements', value: '0', icon: FileText, color: 'bg-indigo-500', trend: 0 },
    ]);
    const [chartData, setChartData] = useState([]);
    const [topStudents, setTopStudents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            // Fetch stats from the new teacher endpoint
            const statsRes = await api.get('/stats/teacher');
            const data = statsRes.data;

            // Fetch leaderboard for top students
            const leaderboardRes = await api.get('/stats/leaderboard');
            const topThree = leaderboardRes.data.slice(0, 3).map((student, index) => ({
                name: student.name,
                credits: student.points || 0,
                rank: index + 1,
                department: student.department
            }));

            // Update stats cards
            setStats([
                { title: 'Total Students', value: data.totalStudents.toString(), icon: Users, color: 'bg-blue-500', trend: 0 },
                { title: 'Pending Reviews', value: data.pendingCount.toString(), icon: Clock, color: 'bg-yellow-500', trend: 0 },
                { title: 'Verified This Month', value: data.verifiedThisMonth.toString(), icon: CheckCircle, color: 'bg-green-500', trend: 0 },
                { title: 'Total Achievements', value: data.totalAchievements.toString(), icon: FileText, color: 'bg-indigo-500', trend: 0 },
            ]);

            // Add colors to chart data
            const colors = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
            const formattedChartData = (data.categoryData || []).map((item, index) => ({
                ...item,
                color: colors[index % colors.length]
            }));

            setChartData(formattedChartData);
            setTopStudents(topThree);
        } catch (err) {
            console.error('Failed to fetch dashboard data:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="loading-state">Loading dashboard...</div>;
    }

    return (
        <div className="teacher-dashboard">
            <div className="dashboard-header">
                <h1 className="dashboard-title">Teacher Dashboard</h1>
                <p className="dashboard-subtitle">Overview of all students and achievements</p>
            </div>

            <div className="stats-grid">
                {stats.map((stat, index) => (
                    <StatsCard key={index} {...stat} />
                ))}
            </div>

            <div className="content-grid">
                <div className="content-card">
                    <h3 className="card-title">Class Performance (Points by Category)</h3>
                    <div className="chart-wrapper">
                        <DashboardChart
                            type="bar"
                            data={chartData}
                            title="Class Points"
                        />
                    </div>
                </div>

                <div className="content-card">
                    <h3 className="card-title">Top Performers</h3>
                    {topStudents.length > 0 ? (
                        <>
                            <div className="top-performers-list">
                                {topStudents.map((student, index) => (
                                    <div key={index} className="performer-item">
                                        <div className={`rank-circle ${index === 0 ? 'rank-1-circle' : index === 1 ? 'rank-2-circle' : 'rank-3-circle'}`}>
                                            {student.rank}
                                        </div>
                                        <div className="performer-info">
                                            <h4 className="performer-name">{student.name}</h4>
                                            <p className="performer-dept">{student.department}</p>
                                        </div>
                                        <div className="performer-points">
                                            <span className="points-val">{student.credits}</span>
                                            <span className="points-label">points</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <button
                                className="view-all-btn"
                                onClick={() => navigate('/leaderboard')}
                            >
                                View Full Leaderboard
                            </button>
                        </>
                    ) : (
                        <div className="empty-state">
                            <p>No student data available</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TeacherDashboard;
