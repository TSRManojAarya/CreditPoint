import React, { useEffect, useState } from 'react';
import { Award, Clock, CheckCircle, XCircle, Calendar, Trophy, TrendingUp } from 'lucide-react';
import api from '../../api';
import './Student.css';

const Achievements = () => {
    const [achievements, setAchievements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, pending, approved, rejected
    const [stats, setStats] = useState({
        total: 0,
        pending: 0,
        approved: 0,
        rejected: 0,
        totalPoints: 0
    });

    useEffect(() => {
        fetchAchievements();
    }, []);

    const fetchAchievements = async () => {
        try {
            const res = await api.get('/achievements');
            // Filter to show only current user's achievements
            const myAchievements = res.data;
            setAchievements(myAchievements);

            // Calculate stats
            const stats = {
                total: myAchievements.length,
                pending: myAchievements.filter(a => a.status === 'pending').length,
                approved: myAchievements.filter(a => a.status === 'approved').length,
                rejected: myAchievements.filter(a => a.status === 'rejected').length,
                totalPoints: myAchievements
                    .filter(a => a.status === 'approved')
                    .reduce((sum, a) => sum + (a.points || 0), 0)
            };
            setStats(stats);
        } catch (err) {
            console.error('Failed to fetch achievements', err);
        } finally {
            setLoading(false);
        }
    };

    const filteredAchievements = filter === 'all'
        ? achievements
        : achievements.filter(a => a.status === filter);

    const getStatusBadge = (status) => {
        const badges = {
            pending: { icon: Clock, color: 'status-pending', text: 'Pending Review' },
            approved: { icon: CheckCircle, color: 'status-approved', text: 'Approved' },
            rejected: { icon: XCircle, color: 'status-rejected', text: 'Rejected' }
        };
        const badge = badges[status] || badges.pending;
        const Icon = badge.icon;
        return (
            <span className={`status-badge ${badge.color}`}>
                <Icon size={14} />
                {badge.text}
            </span>
        );
    };

    if (loading) return <div className="loading-state">Loading your achievements...</div>;

    return (
        <div className="achievements-page">
            {/* Header */}
            <div className="achievements-header">
                <div>
                    <h1 className="header-title">My Achievements</h1>
                    <p className="header-subtitle">Track your submitted achievements and earned credits</p>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="stats-grid">
                <div className="stat-card card-primary">
                    <div className="stat-icon">
                        <Trophy size={24} />
                    </div>
                    <div className="stat-content">
                        <p className="stat-label">Total Points</p>
                        <h3 className="stat-value">{stats.totalPoints}</h3>
                    </div>
                </div>

                <div className="stat-card card-success">
                    <div className="stat-icon">
                        <CheckCircle size={24} />
                    </div>
                    <div className="stat-content">
                        <p className="stat-label">Approved</p>
                        <h3 className="stat-value">{stats.approved}</h3>
                    </div>
                </div>

                <div className="stat-card card-warning">
                    <div className="stat-icon">
                        <Clock size={24} />
                    </div>
                    <div className="stat-content">
                        <p className="stat-label">Pending</p>
                        <h3 className="stat-value">{stats.pending}</h3>
                    </div>
                </div>

                <div className="stat-card card-info">
                    <div className="stat-icon">
                        <Award size={24} />
                    </div>
                    <div className="stat-content">
                        <p className="stat-label">Total Submitted</p>
                        <h3 className="stat-value">{stats.total}</h3>
                    </div>
                </div>
            </div>

            {/* Filter Tabs */}
            <div className="filter-tabs">
                <button
                    className={`tab ${filter === 'all' ? 'active' : ''}`}
                    onClick={() => setFilter('all')}
                >
                    All ({stats.total})
                </button>
                <button
                    className={`tab ${filter === 'pending' ? 'active' : ''}`}
                    onClick={() => setFilter('pending')}
                >
                    Pending ({stats.pending})
                </button>
                <button
                    className={`tab ${filter === 'approved' ? 'active' : ''}`}
                    onClick={() => setFilter('approved')}
                >
                    Approved ({stats.approved})
                </button>
                <button
                    className={`tab ${filter === 'rejected' ? 'active' : ''}`}
                    onClick={() => setFilter('rejected')}
                >
                    Rejected ({stats.rejected})
                </button>
            </div>

            {/* Achievements List */}
            {filteredAchievements.length === 0 ? (
                <div className="empty-state">
                    <Award size={48} className="empty-icon" />
                    <h3 className="empty-title">No Achievements Yet</h3>
                    <p className="empty-subtitle">
                        {filter === 'all'
                            ? "Start by uploading your first achievement!"
                            : `No ${filter} achievements found.`}
                    </p>
                </div>
            ) : (
                <div className="achievements-grid">
                    {filteredAchievements.map((achievement) => (
                        <div key={achievement._id} className="achievement-card">
                            <div className="achievement-header">
                                <h3 className="achievement-title">{achievement.title}</h3>
                                {getStatusBadge(achievement.status)}
                            </div>

                            <div className="achievement-meta">
                                <span className="meta-item">
                                    <Calendar size={14} />
                                    {new Date(achievement.date).toLocaleDateString()}
                                </span>
                                <span className="meta-item type-badge">{achievement.type}</span>
                                <span className="meta-item level-badge">{achievement.level}</span>
                            </div>

                            {achievement.description && (
                                <p className="achievement-description">{achievement.description}</p>
                            )}

                            {achievement.status === 'approved' && (
                                <div className="achievement-points">
                                    <TrendingUp size={16} />
                                    <span className="points-earned">+{achievement.points} points</span>
                                </div>
                            )}

                            {achievement.prize && (
                                <div className="achievement-prize">
                                    💰 Cash Prize: ₹{achievement.prize}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Achievements;
