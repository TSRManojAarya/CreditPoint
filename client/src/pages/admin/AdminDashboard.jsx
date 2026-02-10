import React, { useEffect, useState } from 'react';
import { Users, Award, TrendingUp, AlertCircle } from 'lucide-react';
import StatsCard from '../../components/dashboard/StatsCard';
import DashboardChart from '../../components/dashboard/DashboardChart';
import api from '../../api';
import './Admin.css';

const AdminDashboard = () => {
    const [stats, setStats] = useState([
        { title: 'Total Users', value: '0', icon: Users, color: 'bg-indigo-500', trend: 0 },
        { title: 'Total Achievements', value: '0', icon: Award, color: 'bg-purple-500', trend: 0 },
        { title: 'Avg Credits/Student', value: '0', icon: TrendingUp, color: 'bg-green-500', trend: 0 },
        { title: 'Pending Actions', value: '0', icon: AlertCircle, color: 'bg-orange-500', trend: 0 },
    ]);
    const [categoryData, setCategoryData] = useState([]);
    const [deptData, setDeptData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('/stats/admin');
                const data = res.data;
                setStats([
                    { title: 'Total Users', value: data.totalUsers.toString(), icon: Users, color: 'bg-indigo-500', trend: 0 },
                    { title: 'Total Achievements', value: data.totalAchievements.toString(), icon: Award, color: 'bg-purple-500', trend: 0 },
                    { title: 'Avg Credits/Student', value: data.avgCredits.toString(), icon: TrendingUp, color: 'bg-green-500', trend: 0 },
                    { title: 'Pending Actions', value: data.pendingReviews.toString(), icon: AlertCircle, color: 'bg-orange-500', trend: 0 },
                ]);

                // Format category data
                const categoryColors = ['#6366f1', '#10b981', '#f59e0b', '#8b5cf6'];
                setCategoryData((data.categoryDist || []).map((item, idx) => ({
                    label: item.label,
                    value: item.value,
                    color: categoryColors[idx % categoryColors.length]
                })));

                // Format dept data
                setDeptData((data.deptDist || []).map(item => ({
                    label: item.label,
                    value: item.value,
                    color: '#6366f1'
                })));

            } catch (err) {
                console.error('Failed to fetch admin stats', err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return <div>Loading...</div>;

    return (
        <div className="admin-dashboard">
            <div className="admin-header">
                <h1 className="admin-title">Admin Overview</h1>
                <p className="admin-subtitle">System-wide statistics and management</p>
            </div>

            <div className="admin-stats-grid">
                {stats.map((stat, index) => (
                    <StatsCard key={index} {...stat} />
                ))}
            </div>

            <div className="charts-grid">
                <div className="chart-container">
                    <h3 className="chart-header-title">Achievement Types</h3>
                    <div className="chart-area">
                        <DashboardChart
                            type="segments"
                            data={categoryData}
                            title="Achievements"
                        />
                    </div>
                </div>

                <div className="chart-container">
                    <h3 className="chart-header-title">Department Credits</h3>
                    <div className="chart-area">
                        <DashboardChart
                            type="bar"
                            data={deptData}
                            title="Credits"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
