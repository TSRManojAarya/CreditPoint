import React, { useEffect, useState } from 'react';
import {
    Trophy, Filter, Download, Search, TrendingUp, TrendingDown,
    Award, Users, BarChart3, Eye, History, Bell, Calendar
} from 'lucide-react';
import DashboardChart from '../../components/dashboard/DashboardChart';
import api from '../../api';
import './Admin.css'; // Add shared admin styles
import './AdminLeaderboard.css';

const AdminLeaderboard = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({
        department: 'all',
        year: 'all'
    });
    const [sortBy, setSortBy] = useState('credits');
    const [sortOrder, setSortOrder] = useState('desc');

    useEffect(() => {
        fetchLeaderboard();
    }, []);

    const fetchLeaderboard = async () => {
        try {
            const res = await api.get('/stats/leaderboard');
            const data = res.data;
            const formattedData = data.map((s, index) => ({
                id: s._id,
                rank: index + 1,
                name: s.name,
                department: s.department || 'N/A',
                year: s.year || 'N/A',
                credits: s.points || 0,
                achievements: s.achievementCount || 0,
                lastAchievement: s.lastAchievement ? new Date(s.lastAchievement).toLocaleDateString() : 'Never',
                growth: Math.floor(Math.random() * 50) - 10 // Mock growth for now
            }));
            setStudents(formattedData);
        } catch (err) {
            console.error('Failed to fetch leaderboard', err);
        } finally {
            setLoading(false);
        }
    };

    // Prepare chart data (Top 10)
    const topTenData = students.slice(0, 10).map(s => ({
        label: s.name.split(' ')[0],
        value: s.credits,
        color: '#6366f1'
    }));

    // Calculate distributions for pie chart
    const deptDistribution = students.reduce((acc, curr) => {
        const dept = curr.department;
        if (!acc[dept]) acc[dept] = 0;
        acc[dept]++;
        return acc;
    }, {});

    const pieData = Object.keys(deptDistribution).map((dept, idx) => ({
        label: dept,
        value: deptDistribution[dept],
        color: ['#6366f1', '#10b981', '#f59e0b', '#ef4444'][idx % 4]
    }));

    // Calculate summary metrics
    const topPerformer = students.length > 0 ? students[0] : null;
    const fastestRising = students.length > 0
        ? students.reduce((prev, curr) => prev.growth > curr.growth ? prev : curr)
        : null;

    // Dynamic Least Active Department (lowest total points)
    const deptStats = students.reduce((acc, curr) => {
        const dept = curr.department;
        if (dept && dept !== 'N/A') {
            if (!acc[dept]) acc[dept] = 0;
            acc[dept] += curr.credits;
        }
        return acc;
    }, {});

    const leastActiveDept = Object.keys(deptStats).length > 0
        ? Object.entries(deptStats).sort((a, b) => a[1] - b[1])[0][0]
        : 'N/A';

    // Filter and search
    const filteredStudents = students.filter(student => {
        const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesDept = filters.department === 'all' || student.department === filters.department;
        const matchesYear = filters.year === 'all' || student.year === filters.year;
        return matchesSearch && matchesDept && matchesYear;
    });

    // Sort
    const sortedStudents = [...filteredStudents].sort((a, b) => {
        let comparison = 0;
        if (sortBy === 'credits') comparison = b.credits - a.credits;
        else if (sortBy === 'achievements') comparison = b.achievements - a.achievements;
        else if (sortBy === 'recent') comparison = new Date(b.lastAchievement) - new Date(a.lastAchievement);

        return sortOrder === 'desc' ? comparison : -comparison;
    });

    const handleSort = (field) => {
        if (sortBy === field) {
            setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
        } else {
            setSortBy(field);
            setSortOrder('desc');
        }
    };

    const handleExport = () => {
        const csv = [
            ['Rank', 'Name', 'Department', 'Year', 'Credits', 'Achievements', 'Last Achievement'],
            ...sortedStudents.map(s => [s.rank, s.name, s.department, s.year, s.credits, s.achievements, s.lastAchievement])
        ].map(row => row.join(',')).join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'leaderboard.csv';
        a.click();
    };

    const getRankClass = (rank) => {
        if (rank === 1) return 'rank-gold';
        if (rank === 2) return 'rank-silver';
        if (rank === 3) return 'rank-bronze';
        return 'rank-default';
    };

    if (loading) return <div className="loading-state">Loading leaderboard...</div>;

    return (
        <div className="admin-leaderboard">
            {/* Header with Controls */}
            <div className="leaderboard-header">
                <div>
                    <h1 className="page-title">Admin Leaderboard</h1>
                    <p className="page-subtitle">Monitor student rankings and performance analytics</p>
                </div>
            </div>

            {/* Filter Controls */}
            <div className="control-bar">
                <div className="search-box">
                    <Search size={18} className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search student name..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                    />
                </div>

                <div className="filters">
                    <select
                        value={filters.department}
                        onChange={(e) => setFilters({ ...filters, department: e.target.value })}
                        className="filter-select"
                    >
                        <option value="all">All Departments</option>
                        {[...new Set(students.map(s => s.department))].filter(Boolean).filter(d => d !== 'N/A').sort().map(dept => (
                            <option key={dept} value={dept}>{dept}</option>
                        ))}
                    </select>

                    <select
                        value={filters.year}
                        onChange={(e) => setFilters({ ...filters, year: e.target.value })}
                        className="filter-select"
                    >
                        <option value="all">All Years</option>
                        {[...new Set(students.map(s => s.year))].filter(Boolean).filter(y => y !== 'N/A').sort().map(year => (
                            <option key={year} value={year}>{year}</option>
                        ))}
                    </select>
                </div>

                <button onClick={handleExport} className="export-btn">
                    <Download size={18} />
                    Export CSV
                </button>
            </div>

            {/* Summary Cards */}
            <div className="summary-cards">
                <div className="metric-card card-primary">
                    <div className="card-icon">
                        <Trophy size={24} />
                    </div>
                    <div className="card-content">
                        <p className="card-label">Top Performer</p>
                        <h3 className="card-value">{topPerformer?.name || 'N/A'}</h3>
                        <p className="card-detail">{topPerformer?.credits || 0} credits</p>
                    </div>
                </div>

                <div className="metric-card card-success">
                    <div className="card-icon">
                        <TrendingUp size={24} />
                    </div>
                    <div className="card-content">
                        <p className="card-label">Fastest Rising</p>
                        <h3 className="card-value">{fastestRising?.name || 'N/A'}</h3>
                        <p className="card-detail">+{fastestRising?.growth || 0} this month</p>
                    </div>
                </div>

                <div className="metric-card card-warning">
                    <div className="card-icon">
                        <Users size={24} />
                    </div>
                    <div className="card-content">
                        <p className="card-label">Least Active Dept</p>
                        <h3 className="card-value">{leastActiveDept}</h3>
                        <p className="card-detail">Needs attention</p>
                    </div>
                </div>
            </div>

            {/* Analytics Section */}
            <div className="analytics-section">
                <div className="chart-card">
                    <h3 className="chart-title">
                        <BarChart3 size={20} />
                        Top 10 Students by Credits
                    </h3>
                    <div className="chart-content-area">
                        <DashboardChart
                            type="bar"
                            data={topTenData}
                            title="Top Students"
                        />
                    </div>
                </div>

                <div className="chart-card">
                    <h3 className="chart-title">
                        <Award size={20} />
                        Student Distribution by Dept
                    </h3>
                    <div className="chart-content-area">
                        <DashboardChart
                            type="segments"
                            data={pieData}
                            title="Departments"
                        />
                    </div>
                </div>

                {/* Monthly growth hidden until backend trend data is ready for leaderboard page specifically */}
            </div>

            {/* Info Label */}
            <div className="info-label">
                <span className="info-icon">ℹ️</span>
                Latest approved achievement decides rank when points are equal
            </div>

            {/* Leaderboard Table */}
            <div className="table-container">
                <table className="leaderboard-table">
                    <thead>
                        <tr>
                            <th>Rank</th>
                            <th onClick={() => handleSort('name')} className="sortable">
                                Student Name
                            </th>
                            <th>Department</th>
                            <th>Year</th>
                            <th onClick={() => handleSort('credits')} className="sortable">
                                Total Credits {sortBy === 'credits' && (sortOrder === 'desc' ? '↓' : '↑')}
                            </th>
                            <th onClick={() => handleSort('achievements')} className="sortable">
                                Achievements {sortBy === 'achievements' && (sortOrder === 'desc' ? '↓' : '↑')}
                            </th>
                            <th>Last Achievement</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sortedStudents.map((student, index) => (
                            <tr key={student.id}>
                                <td>
                                    <div className={`rank-badge ${getRankClass(index + 1)}`}>
                                        {index < 3 ? <Trophy size={16} /> : index + 1}
                                    </div>
                                </td>
                                <td>
                                    <div className="student-cell">
                                        <div className="student-avatar">
                                            {student.name.charAt(0)}
                                        </div>
                                        <span className="student-name">{student.name}</span>
                                    </div>
                                </td>
                                <td className="dept-cell">{student.department}</td>
                                <td className="year-cell">{student.year}</td>
                                <td className="credits-cell">
                                    <span className="credits-badge">{student.credits}</span>
                                </td>
                                <td className="achievements-cell">{student.achievements}</td>
                                <td className="date-cell">{student.lastAchievement}</td>
                                <td>
                                    <div className="action-buttons">
                                        <button className="action-btn" title="View Profile">
                                            <Eye size={16} />
                                        </button>
                                        <button className="action-btn" title="View History">
                                            <History size={16} />
                                        </button>
                                        <button className="action-btn" title="Send Notification">
                                            <Bell size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminLeaderboard;
