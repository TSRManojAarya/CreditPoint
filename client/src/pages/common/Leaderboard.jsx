import React, { useEffect, useState } from 'react';
import { Trophy, Filter, ArrowUp, ArrowDown, Plus, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api';
import './Leaderboard.css';

const Leaderboard = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({
        department: 'all',
        year: 'all'
    });
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user: currentUser } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const res = await api.get('/stats/leaderboard');
                setStudents(res.data.map((s, index) => ({
                    rank: index + 1,
                    name: s.name,
                    department: s.department,
                    year: s.year,
                    credits: s.points,
                    userId: s._id,
                    change: 'same'
                })));
            } catch (err) {
                console.error('Failed to fetch leaderboard', err);
            } finally {
                setLoading(false);
            }
        };
        fetchLeaderboard();
    }, []);

    const filteredStudents = students.filter(s => {
        const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesDept = filters.department === 'all' || s.department === filters.department;
        const matchesYear = filters.year === 'all' || s.year === filters.year;
        return matchesSearch && matchesDept && matchesYear;
    });

    if (loading) return <div className="loading-state">Loading leaderboard...</div>;

    const getRankClass = (rank) => {
        if (rank === 1) return 'rank-1';
        if (rank === 2) return 'rank-2';
        if (rank === 3) return 'rank-3';
        return 'rank-other';
    };

    const isCurrentUser = (studentUserId) => {
        return currentUser && studentUserId === currentUser._id;
    };

    // Dynamic filter options
    const departments = [...new Set(students.map(s => s.department))].filter(Boolean).filter(d => d !== 'N/A').sort();
    const years = [...new Set(students.map(s => s.year))].filter(Boolean).filter(y => y !== 'N/A').sort();

    return (
        <div className="leaderboard-page">
            <div className="leaderboard-header">
                <div>
                    <h1 className="header-title">Leaderboard</h1>
                    <p className="header-subtitle">Top performers across the college</p>
                </div>
            </div>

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
                    <div className="filter-item">
                        <Filter size={16} className="filter-icon" />
                        <select
                            className="filter-select"
                            value={filters.department}
                            onChange={(e) => setFilters({ ...filters, department: e.target.value })}
                        >
                            <option value="all">All Departments</option>
                            {departments.map(d => (
                                <option key={d} value={d}>{d}</option>
                            ))}
                        </select>
                    </div>

                    <div className="filter-item">
                        <Filter size={16} className="filter-icon" />
                        <select
                            className="filter-select"
                            value={filters.year}
                            onChange={(e) => setFilters({ ...filters, year: e.target.value })}
                        >
                            <option value="all">All Years</option>
                            {years.map(y => (
                                <option key={y} value={y}>{y}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            <div className="table-container">
                <div className="table-scroll">
                    <table className="leaderboard-table">
                        <thead>
                            <tr>
                                <th>Rank</th>
                                <th>Student</th>
                                <th>Department</th>
                                <th>Year</th>
                                <th className="points-cell">Credit Points</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredStudents.length > 0 ? filteredStudents.map((student) => (
                                <tr
                                    key={student.userId}
                                    className={isCurrentUser(student.userId) ? 'current-user-row' : ''}
                                >
                                    <td>
                                        <div className={`rank-badge ${getRankClass(student.rank)}`}>
                                            {student.rank <= 3 ? <Trophy size={14} /> : student.rank}
                                        </div>
                                    </td>
                                    <td>
                                        <div className="student-info">
                                            <div className="student-avatar">
                                                {student.name.charAt(0)}
                                            </div>
                                            <div className="student-name-container">
                                                <span className="student-name">{student.name}</span>
                                                {isCurrentUser(student.userId) && (
                                                    <span className="you-badge">You</span>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="text-cell">{student.department}</td>
                                    <td className="text-cell">{student.year}</td>
                                    <td className="points-cell">
                                        <span className="points-value">{student.credits}</span>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: '#6b7280' }}>
                                        No students found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Floating Add Achievement Button (Students Only) */}
            {currentUser?.role === 'student' && (
                <button
                    className="fab-button"
                    onClick={() => navigate('/upload')}
                    title="Add Achievement"
                >
                    <Plus size={24} />
                </button>
            )}
        </div>
    );
};
export default Leaderboard;
